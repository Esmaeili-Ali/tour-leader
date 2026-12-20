import { z } from "zod";

/** Result returned by server actions used with useActionState. */
export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** Submitted values, so fields keep their text after a failed submit. */
  values?: Record<string, string>;
} | null;

export function invalid(err: z.ZodError, formData?: FormData): FormState {
  return {
    error: "لطفاً موارد مشخص‌شده را اصلاح کنید.",
    fieldErrors: z.flattenError(err).fieldErrors as Record<string, string[] | undefined>,
    values: formData ? valuesOf(formData) : undefined,
  };
}

export function valuesOf(formData: FormData) {
  const out: Record<string, string> = {};
  for (const [k, v] of formData) if (typeof v === "string" && k !== "password") out[k] = v;
  return out;
}

/** Converts Persian/Arabic digits to ASCII so numeric inputs typed on a Persian keyboard parse. */
export function asciiDigits(s: string) {
  return s.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}
