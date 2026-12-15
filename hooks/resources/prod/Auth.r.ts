/**
 * hooks/resources/prod/Auth.r.ts
 * Auth resource for the real backend: login (with its two-factor step),
 * register, password reset, email verification and logout.
 *
 * Hooks own the endpoint call and the side effects that must always happen
 * (starting or ending the session). Screen-specific effects (navigation,
 * toasts, form errors) belong at the call site:
 *   login(values, { onSuccess, onError })
 *
 * Two styles live here on purpose:
 *  - hooks that only pass their variables through use $api.useMutation
 *    (forgot password, reset password, resend verification, logout). Call
 *    them as mutate({ body: {...} }).
 *  - hooks that shape the request or branch on the response stay
 *    hand-written (useMutation + client + unwrap): login adds `device_name`
 *    and can answer "two-factor required", register adds `device_name`.
 *
 * Starting a session never navigates. The root layout swaps the public
 * routes for the signed-in ones as soon as the auth store says "authed".
 *
 * Error handling: forms set `skipGlobalError` and show 4xx inline.
 * 5xx and network failures always toast.
 *
 * Spec gaps handled here (the generated types are loose):
 *  - register answers 201; unwrap reads the success body whatever its code
 *  - login's `data` may or may not carry a token (two-factor), so the hook
 *    returns a discriminated result instead of assuming one
 *  - the two-factor body type has no `recovery_code`, though the backend
 *    documents it, so it is added by a cast below
 */
import { client, unwrap } from "@/api/client";
import { $api } from "@/api/query";
import type { JsonBody } from "@/api/types";
import { useAuthStore } from "@/stores/prod/auth.store";
import { useMutation } from "@tanstack/react-query";
import Constants from "expo-constants";
import { Platform } from "react-native";

/** Identifies this device to the backend, e.g. "Salina Tax Consultancy ios". */
const DEVICE_NAME = `${Constants.expoConfig?.name ?? "app"} ${Platform.OS}`;

type WithoutDevice<T> = Omit<T, "device_name">;

// ─── Login ────────────────────────────────────────────────────

export type LoginInput = WithoutDevice<JsonBody<"/auth/login", "post">> & {
  /** Keep the session after the app is closed. Default true. */
  remember?: boolean;
};

export type LoginResult =
  | { kind: "signed_in" }
  | { kind: "two_factor"; challengeToken: string; remember: boolean };

/**
 * Signs in. If the account has two-factor enabled the result is
 * `two_factor` and no session exists yet: send the user to the challenge
 * screen with the challenge token.
 */
export function useLogin() {
  return useMutation({
    mutationFn: async ({
      remember = true,
      ...body
    }: LoginInput): Promise<LoginResult> => {
      const data = await unwrap(
        client.POST("/auth/login", {
          body: { device_name: DEVICE_NAME, ...body },
        }),
      );
      if (data.two_factor_required || !data.token) {
        const challengeToken = (data as { challenge_token?: string })
          .challenge_token;
        if (!challengeToken) throw new Error("Missing two-factor challenge");
        return { kind: "two_factor", challengeToken, remember };
      }
      await useAuthStore.getState().setSession(data.token, { remember });
      return { kind: "signed_in" };
    },
    meta: { skipGlobalError: true },
  });
}

export type TwoFactorInput = {
  challengeToken: string;
  /** The 6-digit code from the authenticator app, or a recovery code. */
  code: string;
  isRecoveryCode?: boolean;
  remember?: boolean;
};

/** Completes a two-factor login and starts the session. */
export function useTwoFactorChallenge() {
  return useMutation({
    mutationFn: async ({
      challengeToken,
      code,
      isRecoveryCode,
      remember = true,
    }: TwoFactorInput) => {
      const body = {
        challenge_token: challengeToken,
        device_name: DEVICE_NAME,
        ...(isRecoveryCode ? { recovery_code: code } : { code }),
      } as JsonBody<"/auth/two-factor-challenge", "post">;
      const data = await unwrap(
        client.POST("/auth/two-factor-challenge", { body }),
      );
      await useAuthStore.getState().setSession(data.token, { remember });
    },
    meta: { skipGlobalError: true },
  });
}

// ─── Register ─────────────────────────────────────────────────

export type RegisterInput = WithoutDevice<JsonBody<"/auth/register", "post">>;

/** Creates the account and signs in with the returned token. */
export function useRegister() {
  return useMutation({
    mutationFn: async (body: RegisterInput) => {
      const data = await unwrap(
        client.POST("/auth/register", {
          body: { device_name: DEVICE_NAME, ...body },
        }),
      );
      await useAuthStore.getState().setSession(data.token);
    },
    meta: { skipGlobalError: true },
  });
}

// ─── Password reset ───────────────────────────────────────────

/** Emails a reset link. mutate({ body: { email } }). */
export function useForgotPassword() {
  return $api.useMutation("post", "/auth/forgot-password", {
    meta: { skipGlobalError: true },
  });
}

/** Sets a new password. mutate({ body: { token, email, password, password_confirmation } }). */
export function useResetPassword() {
  return $api.useMutation("post", "/auth/reset-password", {
    meta: { skipGlobalError: true },
  });
}

// ─── Email verification ───────────────────────────────────────

/**
 * Re-sends the verification email. Verifying happens by opening the link in
 * the email; the app then sees `email_verified` flip on the next /me fetch.
 * Rate limits answer 429, which toasts by default.
 */
export function useResendVerification() {
  return $api.useMutation("post", "/auth/email/verification-notification");
}

// ─── Logout ───────────────────────────────────────────────────

/** Revokes the token server-side. The local session is cleared even if the request fails. */
export function useLogout() {
  return $api.useMutation("post", "/auth/logout", {
    onSettled: () => useAuthStore.getState().clearSession(),
  });
}
