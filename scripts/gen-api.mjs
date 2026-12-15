import { execSync } from "node:child_process";

// The template's example spec is gone: the app is typed from the real backend.
// Set OPENAPI_URL in .env to the backend's OpenAPI document (URL or file path).
// Without it this script stops, so api/schema.d.ts is never overwritten by accident.
const source = process.env.OPENAPI_URL;
if (!source) {
  console.error("[gen:api] OPENAPI_URL is not set in .env. Nothing was changed.");
  process.exit(1);
}
console.log(`[gen:api] ${source} -> api/schema.d.ts`);
execSync(
  `npx -y -p typescript@5 -p openapi-typescript@7 openapi-typescript "${source}" -o api/schema.d.ts`,
  { stdio: "inherit" },
);
