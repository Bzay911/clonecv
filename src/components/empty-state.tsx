import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";

import { Text } from "@/components/ui/text";

type Picture = "resume" | "application";

/** Sits in the middle of a list screen that has nothing in it yet: a small picture and a short message. */
export default function EmptyState({
  picture,
  title,
  message,
}: {
  picture: Picture;
  title: string;
  message: string;
}) {
  return (
    // Lies over the empty list and lets touches through, so pull to refresh still works.
    <View
      pointerEvents="none"
      className="absolute inset-0 items-center justify-center gap-4 px-8"
    >
      <TwoPages picture={picture} />

      <View className="max-w-[240px] gap-1">
        <Text
          accessibilityRole="header"
          className="text-center text-sm font-medium text-[#6D6D72] dark:text-[#8E8E93]"
        >
          {title}
        </Text>
        <Text className="text-center text-xs text-[#6D6D72] dark:text-[#8E8E93]">
          {message}
        </Text>
      </View>
    </View>
  );
}

/** The app icon's two pages, with a small resume or a briefcase on the front one. */
function TwoPages({ picture }: { picture: Picture }) {
  return (
    <View aria-hidden className="h-[72px] w-[72px]">
      <View className="absolute right-1 top-0 h-[58px] w-12 rounded-sm bg-sky-dark dark:bg-[#2F6FD0]" />
      {/* The ring matches the screen background, so it looks like a gap between the pages. */}
      <View className="absolute bottom-0 left-0 h-[66px] w-14 rounded-md bg-[#F2F2F7] p-1 dark:bg-black">
        <View className="flex-1 justify-center rounded-sm bg-white dark:bg-[#DCE9FB]">
          {picture === "resume" ? (
            <View className="gap-[5px] px-2">
              <View className="mb-0.5 h-1.5 w-[21px] rounded-full bg-navy" />
              <View className="h-1 rounded-full bg-[#D3DCE8] dark:bg-[#A9BEDC]" />
              <View className="h-1 rounded-full bg-[#D3DCE8] dark:bg-[#A9BEDC]" />
              <View className="h-1 w-5 rounded-full bg-[#D3DCE8] dark:bg-[#A9BEDC]" />
            </View>
          ) : (
            <View className="items-center">
              <Ionicons name="briefcase-outline" size={28} color="#2563C9" />
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
