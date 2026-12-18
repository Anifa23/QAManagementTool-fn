/** Shared by playwright.config.ts and the tests. Nothing here is a real secret. */

export const API_REPO = process.env.API_REPO ?? "../QAManagementTool-bn";
export const DATABASE_URL =
  process.env.E2E_DATABASE_URL ??
  "postgresql://secondlook:secondlook@localhost:5432/secondlook_web_test";
/** The seed gives everyone on the team this password. */
export const TEAM_PASSWORD = "browser-tests-password";
