import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, useColorScheme, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TABS = [
  { key: "chat", label: "Chat", icon: "chatbubbles" },
  { key: "edit", label: "Edit", icon: "create" },
  { key: "design", label: "Design", icon: "color-palette" },
] as const;

export type ResumeTab = (typeof TABS)[number]["key"];

type ResumeTabBarProps = {
  active: ResumeTab;
  onChange: (tab: ResumeTab) => void;
};

/** Icon-only tabs at the bottom of a resume. The open one is filled in, on a grey pill. */
export default function ResumeTabBar({ active, onChange }: ResumeTabBarProps) {
  const dark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      className="flex-row justify-between bg-[#F2F2F7] px-9 pt-1.5 dark:bg-black"
    >
      {TABS.map(({ key, label, icon }) => {
        const selected = key === active;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            className={`h-11 w-[72px] items-center justify-center rounded-full ${
              selected ? "bg-[#E3E3E8] dark:bg-[#2C2C2E]" : ""
            }`}
          >
            <Ionicons
              name={selected ? icon : `${icon}-outline`}
              size={26}
              color={selected ? (dark ? "#FFFFFF" : "#000000") : dark ? "#98989F" : "#6D6D72"}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
