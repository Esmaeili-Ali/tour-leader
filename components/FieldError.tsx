export function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <span className="error-text">{errors[0]}</span>;
}
