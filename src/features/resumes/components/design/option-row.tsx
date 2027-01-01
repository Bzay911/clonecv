import type { ReactNode } from "react";
import { View } from "react-native";

import { Text } from "@/components/ui/text";

type OptionRowProps = {
  label: string;
  children: ReactNode;
};

/** One line in the options box: a name on the left, its control on the right. */
export default function OptionRow({ label, children }: OptionRowProps) {
  return (
    // Wraps, so big text sizes push the control onto its own line instead of off the screen.
    <View className="min-h-[52px] flex-row flex-wrap content-center items-center justify-between gap-x-3 gap-y-1 py-2 pl-5 pr-4">
      <Text className="text-sm text-black dark:text-white">{label}</Text>
      {children}
    </View>
  );
}
