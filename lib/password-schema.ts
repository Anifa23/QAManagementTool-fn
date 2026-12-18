import { z } from "zod";

/** The change-password form. The API applies the same limits. */
export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: z
      .string()
      .min(10, "Use at least 10 characters.")
      .max(200, "Use 200 characters or fewer."),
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
