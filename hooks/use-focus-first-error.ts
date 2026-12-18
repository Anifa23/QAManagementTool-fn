import { useEffect, type RefObject } from "react";

/**
 * After a submit that was refused, moves the cursor to the first field that is
 * wrong, in the order people see them, so nobody has to look for the problem.
 *
 * React Hook Form does this only for the fields it has been given one by one,
 * so turn its own version off with `shouldFocusError: false`.
 */
export function useFocusFirstError(form: RefObject<HTMLFormElement | null>, submitCount: number) {
  useEffect(() => {
    if (!submitCount) return;
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [form, submitCount]);
}
