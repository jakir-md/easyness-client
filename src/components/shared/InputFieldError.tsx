import { getInputFieldError } from "@/lib/getInputFieldError";

interface InputFieldErrorProps {
  field: string;
  state: any;
}

export default function InputFieldError({ field, state }: InputFieldErrorProps) {
  const error = getInputFieldError(field, state);
  if (!error) return null;
  return <p className="mt-1 text-xs font-medium text-destructive">{error}</p>;
}
