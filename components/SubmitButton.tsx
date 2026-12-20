"use client";

import { useFormStatus } from "react-dom";

/** Submit button that shows a spinner and blocks double submits while its form's action runs. */
export function SubmitButton({
  children,
  pendingText,
  className = "btn btn-primary",
  disabled,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button {...rest} type="submit" className={className} disabled={pending || disabled} aria-busy={pending}>
      {pending ? (
        <>
          <span className="spinner" aria-hidden="true" />
          {pendingText ?? children}
        </>
      ) : (
        children
      )}
    </button>
  );
}
