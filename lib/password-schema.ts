import { z } from "zod";

/** A password someone chooses. The API applies the same limits. */
export const newPasswordSchema = z
  .string()
  .min(10, "Use at least 10 characters.")
  .max(200, "Use 200 characters or fewer.");
export const NEW_PASSWORD_HINT =
  "At least 10 characters. A few words together are easy to remember.";

/** The change-password form. */
export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: newPasswordSchema,
    repeated: z.string(),
  })
  .refine((form) => form.newPassword === form.repeated, {
    path: ["repeated"],
    message: "The two new passwords don't match.",
  })
  .refine((form) => form.newPassword !== form.currentPassword, {
    path: ["newPassword"],
    message: "Choose a password that is different from your current one.",
  });
export type PasswordForm = z.infer<typeof passwordSchema>;
