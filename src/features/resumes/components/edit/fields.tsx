import type { ReactNode } from "react";
import { Alert, Pressable, useColorScheme, View } from "react-native";

import { Text, TextInput } from "@/components/ui/text";
import type { ResumeContent } from "../../types/types";

/** Every section form receives the whole content and sends back a new whole content. */
export type FormProps = {
  content: ResumeContent;
  onChange: (content: ResumeContent) => void;
};

/** For "one per line" boxes (highlights, skills): list → text, and text → list. */
export const toLines = (list?: string[]) => (list ?? []).join("\n");
export const fromLines = (text: string) => text.split("\n");

/** Asks before removing, because there's no undo. */
export function confirmRemove(what: string, onConfirm: () => void) {
  Alert.alert(`Remove this ${what}?`, undefined, [
    { text: "Cancel", style: "cancel" },
    { text: "Remove", style: "destructive", onPress: onConfirm },
  ]);
}

export function Section({
  title,
  status,
  children,
}: {
  title: string;
  /** Shown on the right of the title, e.g. "Saved". */
  status?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View className="gap-2.5">
      <View className="flex-row items-center justify-between px-1">
        <Text
          accessibilityRole="header"
          className="text-lg font-semibold text-black dark:text-white"
        >
          {title}
        </Text>
        {status}
      </View>
      {children}
    </View>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return (
    <View className="gap-3 rounded-xl bg-white p-4 dark:bg-[#1C1C1E]">
      {children}
    </View>
  );
}

/** Top row of a card: what the entry is, plus a Remove button. */
export function CardHeader({
  title,
  onRemove,
}: {
  title: string;
  onRemove: () => void;
}) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text
        className="flex-1 text-sm text-black dark:text-white"
        numberOfLines={1}
      >
        {title}
      </Text>
      <Pressable onPress={onRemove} hitSlop={8}>
        <Text className="text-sm text-rose-ink dark:text-rose-ink-dark">
          Remove
        </Text>
      </Pressable>
    </View>
  );
}

/** Button at the end of a section, e.g. "Add a role". */
export function AddButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="min-h-[52px] items-center justify-center rounded-xl bg-white px-4 py-3 active:bg-[#E5E5EA] dark:bg-[#1C1C1E] dark:active:bg-[#2C2C2E]"
    >
      <Text className="text-sm font-semibold text-sky dark:text-sky-dark">
        {label}
      </Text>
    </Pressable>
  );
}

// Controlled input: shows `value` and reports changes. Without onChangeText it's read-only and dimmed.
export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
}: {
  label: string;
  value: string;
  onChangeText?: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  const dark = useColorScheme() === "dark";
  const editable = !!onChangeText;

  return (
    <View className="gap-1.5">
      <Text className="text-xs text-[#6D6D72] dark:text-[#98989F]">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        placeholder={placeholder}
        placeholderTextColor="#8E8E93"
        multiline={multiline}
        style={{
          minHeight: multiline ? 110 : undefined,
          textAlignVertical: multiline ? "top" : "center",
          borderRadius: 10,
          paddingHorizontal: 14,
          paddingVertical: 10,
          fontSize: 15,
          backgroundColor: dark ? "#2C2C2E" : "#F2F2F7",
          color: dark ? "#FFFFFF" : "#000000",
          opacity: editable ? 1 : 0.6,
        }}
      />
    </View>
  );
}
