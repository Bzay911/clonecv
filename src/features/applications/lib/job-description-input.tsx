import { TextInput, type TextInputProps } from "react-native";

export function JobDescriptionInput({
  className = "",
  ...props
}: TextInputProps) {
  return (
    <TextInput
      accessibilityLabel="Job description"
      multiline
      textAlignVertical="top"
      placeholder="Paste the full job description, including the title, company and requirements"
      {...props}
      className={`min-h-28 rounded-md border border-line-strong px-3.5 py-3 text-sm dark:border-line-strong-dark ${className}`}
    />
  );
}
