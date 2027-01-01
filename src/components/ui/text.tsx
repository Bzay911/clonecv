import {
  Text as NativeText,
  TextInput as NativeTextInput,
  type TextInputProps,
  type TextProps,
} from "react-native";

// React Native has no app-wide font setting, so use these instead of its own Text and TextInput.
// `font-sans` is the app's font. Weights work as usual: font-medium, font-semibold, font-bold.

export function Text({ className = "", ...props }: TextProps) {
  return <NativeText {...props} className={`font-sans ${className}`} />;
}

export function TextInput({ className = "", ...props }: TextInputProps) {
  return <NativeTextInput {...props} className={`font-sans ${className}`} />;
}
