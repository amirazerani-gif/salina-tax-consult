/**
 * hooks/resources/prod/Settings.r.ts
 * The signed-in user's own account settings, the same for every role: the
 * profile, the password, deleting the account and two-factor authentication.
 *
 *   useUpdateProfile()          mutate({ body: { name, email, phone_country, phone } })
 *   useUpdatePassword()         mutate({ body: { current_password, password, password_confirmation } })
 *   useDeleteAccount()          mutate({ body: { password } }) → signs out
 *   useTwoFactor()              { enabled, required, pending, recovery_codes_remaining }
 *   useStartTwoFactor()         mutate({ body: { password } }) → { setup_key, otpauth_url, qr_code_svg }
 *   useConfirmTwoFactor()       mutate({ body: { code } }) → { recovery_codes }
 *   useRegenerateRecoveryCodes()  mutate({ body: { password } }) → { recovery_codes }
 *   useDisableTwoFactor()       mutate({ body: { password } })
 *
 * Every form here shows a rejected request (wrong password, invalid code,
 * a taken email) inline, so these mutations do not toast 4xx errors.
 *
 * A saved profile refreshes /me (the drawer and the gate read it; changing
 * the email makes the backend ask for verification again, and the gate then
 * sends the user to /verify-email). Two-factor changes refresh both the
 * two-factor status and /me (`two_factor_enabled`).
 */
import { $api } from "@/api/query";
import { useAuthStore } from "@/stores/prod/auth.store";
import { useQueryClient } from "@tanstack/react-query";

const inline = { skipGlobalError: true } as const;

const meKey = () => $api.queryOptions("get", "/me").queryKey;
const twoFactorKey = () => $api.queryOptions("get", "/settings/two-factor").queryKey;

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return $api.useMutation("patch", "/settings/profile", {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: meKey() }),
    meta: inline,
  });
}

export const useUpdatePassword = () =>
  $api.useMutation("put", "/settings/password", { meta: inline });

/** Deleting the account ends the session: the router returns to the public page. */
export function useDeleteAccount() {
  return $api.useMutation("delete", "/settings/profile", {
    onSuccess: () => useAuthStore.getState().clearSession(),
    meta: inline,
  });
}

export const useTwoFactor = () =>
  $api.useQuery("get", "/settings/two-factor", undefined, {
    select: (res) => res.data,
    meta: { reportErrors: true },
  });

function useRefreshTwoFactor() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: twoFactorKey() }),
      queryClient.invalidateQueries({ queryKey: meKey() }),
    ]);
}

/** Starts setup: the backend answers with the secret and a QR code. Nothing is on until confirmed. */
export const useStartTwoFactor = () =>
  $api.useMutation("post", "/settings/two-factor", { meta: inline });

export function useConfirmTwoFactor() {
  const refresh = useRefreshTwoFactor();
  return $api.useMutation("post", "/settings/two-factor/confirm", {
    onSuccess: () => refresh(),
    meta: inline,
  });
}

export function useRegenerateRecoveryCodes() {
  const refresh = useRefreshTwoFactor();
  return $api.useMutation("post", "/settings/two-factor/recovery-codes", {
    onSuccess: () => refresh(),
    meta: inline,
  });
}

export function useDisableTwoFactor() {
  const refresh = useRefreshTwoFactor();
  return $api.useMutation("delete", "/settings/two-factor", {
    onSuccess: () => refresh(),
    meta: inline,
  });
}
