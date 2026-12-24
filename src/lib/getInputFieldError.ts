export function getInputFieldError(
  fieldName: string,
  state: { errors?: Array<{ field: string; message: string }> } | null | undefined,
): string | null {
  if (!state?.errors?.length) return null;
  const match = state.errors.find((err) => err.field === fieldName);
  return match ? match.message : null;
}
