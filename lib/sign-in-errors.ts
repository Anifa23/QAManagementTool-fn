/** Why a sign-in didn't work, and what to tell the person. */
export const SIGN_IN_PROBLEMS = {
  wrong: "That email and password don't match. Check them and try again.",
  too_many: "Too many tries for this account. Wait 15 minutes, then try again.",
  unavailable: "We couldn't check your account just now. Please try again in a minute.",
} as const;
export type SignInProblem = keyof typeof SIGN_IN_PROBLEMS;

export function signInMessage(code: string | undefined): string {
  return code && Object.hasOwn(SIGN_IN_PROBLEMS, code)
    ? SIGN_IN_PROBLEMS[code as SignInProblem]
    : SIGN_IN_PROBLEMS.unavailable;
}
