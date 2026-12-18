"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { FormFooter } from "@/components/ui/form-footer";
import { Notice } from "@/components/ui/notice";
import { errorMessage } from "@/lib/api";
import { leave } from "@/lib/leave";
import { passwordSchema, type PasswordForm } from "@/lib/password-schema";
import { userService } from "@/services/user-service";
import type { User } from "@/types";

interface AccountDialogProps {
  open: boolean;
  onClose: () => void;
  me: User;
}

/** The signed-in person's own account: who they are, and their password. */
export function AccountDialog({ open, onClose, me }: AccountDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title="Your account">
      <p className="mb-4 text-sm break-words text-gra-ink-2">
        {me.email} · {me.jobTitle}
      </p>
      <ChangePassword email={me.email} onClose={onClose} />
    </Dialog>
  );
}

function ChangePassword({ email, onClose }: { email: string; onClose: () => void }) {
  const change = useMutation({
    mutationFn: userService.changePassword,
    onSuccess: () => leave("passwordChanged"),
  });
  const { register, handleSubmit, formState } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", repeated: "" },
  });
  const { errors } = formState;

  return (
    <form
      onSubmit={handleSubmit(({ currentPassword, newPassword }) =>
        change.mutate({ currentPassword, newPassword }),
      )}
      noValidate
      className="space-y-4"
    >
      <h3 className="text-sm text-gra-deep">Change your password</h3>
      {change.isError && <Notice tone="error">{errorMessage(change.error)}</Notice>}
      {/* Tells password managers which account the new password belongs to. */}
      <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
      <Field label="Current password" error={errors.currentPassword?.message}>
        {(field) => (
          <input
            {...field}
            {...register("currentPassword")}
            type="password"
            className="input"
            autoComplete="current-password"
          />
        )}
      </Field>
      <Field
        label="New password"
        error={errors.newPassword?.message}
        hint="At least 10 characters. A few words together are easy to remember."
      >
        {(field) => (
          <input
            {...field}
            {...register("newPassword")}
            type="password"
            className="input"
            autoComplete="new-password"
          />
        )}
      </Field>
      <Field label="New password again" error={errors.repeated?.message}>
        {(field) => (
          <input
            {...field}
            {...register("repeated")}
            type="password"
            className="input"
            autoComplete="new-password"
          />
        )}
      </Field>
      <p className="text-xs text-gra-ink-2">
        You&apos;ll be signed out everywhere, and sign in again with the new password.
      </p>
      <FormFooter
        saving={change.isPending || change.isSuccess}
        submitLabel="Change password"
        onCancel={onClose}
      />
    </form>
  );
}
