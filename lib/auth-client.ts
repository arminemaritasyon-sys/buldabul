"use client";

import { createAuthClient } from "@neon/auth";
import { BetterAuthReactAdapter } from "@neon/auth/react/adapters";

const authUrl = process.env.NEXT_PUBLIC_NEON_AUTH_URL ||
  "https://ep-late-frog-bbyur7s2.neonauth.c-15.us-east-1.aws.neon.tech/neondb/auth";

export const authClient = createAuthClient(authUrl, {
  adapter: BetterAuthReactAdapter(),
});
