/**
 * app/(dashboard)/index.tsx
 * The entry point of the signed-in area. Login, registration and email
 * verification all send the user to /(dashboard) and stop there: this route
 * only has to exist. It renders nothing because the layout next to it
 * (_layout.tsx) sees that no dashboard group is open yet and redirects to
 * the one the user's role allows.
 */
export default function DashboardIndex() {
  return null;
}
