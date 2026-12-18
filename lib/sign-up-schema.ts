import { z } from "zod";
import { DEPARTMENTS } from "./constants";
import { newPasswordSchema } from "./password-schema";
import { keysOf } from "./tracking";

/** The sign-up form. The API applies the same limits, and decides which emails may join. */
export const signUpSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your name.").max(120, "Use 120 characters or fewer."),
    email: z
      .string()
      .trim()
      .max(254, "Use 254 characters or fewer.")
      .pipe(z.email("Enter your full email address.")),
    department: z.enum(keysOf(DEPARTMENTS), "Choose your department."),
    jobTitle: z
      .string()
      .trim()
      .min(1, "Enter your job title.")
      .max(120, "Use 120 characters or fewer."),
    password: newPasswordSchema,
    repeated: z.string(),
  })
  .refine((form) => form.password === form.repeated, {
    path: ["repeated"],
    message: "The two passwords don't match.",
  });
export type SignUpValues = z.infer<typeof signUpSchema>;
