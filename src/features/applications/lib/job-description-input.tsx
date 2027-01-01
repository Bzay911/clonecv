import { type TextInputProps } from "react-native";

import { TextInput } from "@/components/ui/text";

export function JobDescriptionInput({
  className = "",
  bordered = true,
  ...props
}: TextInputProps & {
  /** Turn off when the input already sits inside a card. */
  bordered?: boolean;
}) {
  return (
    <TextInput
      accessibilityLabel="Job description"
      multiline
      textAlignVertical="top"
      placeholder="Paste the full job description, including the title, company and requirements"
      {...props}
      className={`text-sm ${
        bordered
          ? "min-h-28 rounded-md border border-line-strong px-3.5 py-3 dark:border-line-strong-dark"
          : "min-h-24"
      } ${className}`}
    />
  );
}
