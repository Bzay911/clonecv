import Ionicons from "@expo/vector-icons/Ionicons";
import {
  Pressable,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TABS = [
  { key: "chat", label: "Chat", icon: "chatbubbles" },
  { key: "edit", label: "Edit", icon: "create" },
  { key: "design", label: "Design", icon: "color-palette" },
] as const;

export type ResumeTab = (typeof TABS)[number]["key"];

// Match px-9 on the bar and w-[72px] on each tab.
const BAR_PADDING = 36;
const TAB_WIDTH = 72;

type ResumeTabBarProps = {
  active: ResumeTab;
  onChange: (tab: ResumeTab) => void;
};

/** Icon-only tabs at the bottom of a resume. The open one is filled in, and a grey pill slides to it. */
export default function ResumeTabBar({ active, onChange }: ResumeTabBarProps) {
  const dark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const step = (width - 2 * BAR_PADDING - TAB_WIDTH) / (TABS.length - 1);
  const pillX = TABS.findIndex(({ key }) => key === active) * step;
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(pillX, { duration: 220 }) }],
  }));

  return (
    <View
      accessibilityRole="tablist"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      className="flex-row justify-between bg-[#F2F2F7] px-9 pt-1.5 dark:bg-black"
    >
      <Animated.View
        pointerEvents="none"
        style={[{ position: "absolute", top: 6, left: BAR_PADDING }, slide]}
      >
        <View className="h-11 w-[72px] rounded-full bg-[#E3E3E8] dark:bg-[#2C2C2E]" />
      </Animated.View>

      {TABS.map(({ key, label, icon }) => {
        const selected = key === active;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            className="h-11 w-[72px] items-center justify-center"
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
