import { View } from "react-native";

import { Text } from "@/components/ui/text";

const STEPS = [
  {
    title: "Paste a job ad",
    description: "Copy it from anywhere, title and requirements included.",
  },
  {
    title: "Answer a few quick questions",
    description: "Only about what your profile doesn't cover.",
  },
  {
    title: "Get your documents",
    description: "A tailored resume and cover letter, ready to edit.",
  },
];

/** Shown on Home until the user has an application of their own. */
export default function HowItWorks() {
  return (
    <View className="gap-4">
      <Text className="text-lg font-semibold text-ink dark:text-ink-dark">
        How it works
      </Text>
      <View>
        {STEPS.map((step, index) => {
          const isLast = index === STEPS.length - 1;

          return (
            <View key={step.title} className="flex-row gap-3.5">
              <View className="items-center">
                <View className="h-[30px] w-[30px] items-center justify-center rounded-full bg-sky-soft dark:bg-sky-soft-dark">
                  <Text className="text-sm font-semibold text-sky dark:text-sky-dark">
                    {index + 1}
                  </Text>
                </View>
                {!isLast && (
                  <View className="my-1 w-0.5 flex-1 bg-line dark:bg-line-dark" />
                )}
              </View>
              <View className={`flex-1 gap-0.5 pt-1 ${isLast ? "" : "pb-8"}`}>
                <Text className="text-sm font-semibold text-ink dark:text-ink-dark">
                  {step.title}
                </Text>
                <Text className="text-xs text-gray-500 dark:text-[#8E8E93]">
                  {step.description}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
