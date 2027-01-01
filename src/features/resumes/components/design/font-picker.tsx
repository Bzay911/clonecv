import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable, useColorScheme, View } from "react-native";

import { Text } from "@/components/ui/text";
import { FONT_FAMILIES } from "./design-constants";
import OptionRow from "./option-row";

export type Font = (typeof FONT_FAMILIES)[number];

export type FontPickerProps = {
  value: string;
  onChange: (font: Font) => void;
};

export default function FontPicker({ value, onChange }: FontPickerProps) {
  const [open, setOpen] = useState(false);
  const grey = useColorScheme() === "dark" ? "#98989F" : "#6D6D72";

  return (
    <View>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <OptionRow label="Font">
          <View className="flex-row items-center gap-1">
            <Text className="text-sm" style={{ color: grey }}>
              {value}
            </Text>
            <Ionicons
              name={open ? "chevron-up" : "chevron-expand"}
              size={16}
              color={grey}
            />
          </View>
        </OptionRow>
      </Pressable>

      {open &&
        FONT_FAMILIES.map((f) => (
          <Pressable
            key={f}
            onPress={() => {
              onChange(f);
              setOpen(false);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: value === f }}
            className="min-h-11 flex-row items-center justify-between py-2 pl-9 pr-5 active:bg-[#E5E5EA] dark:active:bg-[#2C2C2E]"
          >
            <Text className="text-sm text-black dark:text-white">{f}</Text>
            {value === f && <Ionicons name="checkmark" size={18} color={grey} />}
          </Pressable>
        ))}
    </View>
  );
}
