import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/text";
import { Colors } from "@/constants/theme";
import type { Application } from "@/features/applications/types/types";

// Job ad read → your answers → documents → ready. This card only shows on the second step.
const STEPS = [1, 2, 3, 4];
const CURRENT_STEP = 2;

/** Takes over the top of Home while an application is waiting for the user's answers. */
export default function NextStepCard({
  application,
}: {
  application: Application;
}) {
  const { id, title, jobTitle, company, location } = application;
  const place = [company, location].filter(Boolean).join(" · ");

  return (
    <View className="gap-4 rounded-lg bg-navy p-5 dark:bg-sky-soft-dark">
      <View className="gap-1">
        <Text className="text-lg font-semibold text-on-navy" numberOfLines={2}>
          {jobTitle || title || "Untitled application"}
        </Text>
        {place ? (
          <Text className="text-xs text-ink-muted-dark" numberOfLines={1}>
            {place}
          </Text>
        ) : null}
      </View>

      <View className="gap-2.5">
        <Text className="text-xs font-semibold text-sky-dark">
          Step {CURRENT_STEP} of {STEPS.length}
        </Text>
        <View className="flex-row gap-1">
          {STEPS.map((step) => (
            <View
              key={step}
              className={`h-[5px] flex-1 rounded-full ${
                step <= CURRENT_STEP ? "bg-sky-dark" : "bg-white/20"
              }`}
            />
          ))}
        </View>
        <Text className="text-sm text-ink-dark">
          Answer a few quick questions and we&apos;ll write your resume and
          cover letter.
        </Text>
      </View>

      <Link href={`/application/${id}`} asChild>
        <Pressable
          accessibilityRole="button"
          className="h-[52px] flex-row items-center justify-center gap-2 rounded-md bg-white active:opacity-80"
        >
          <Ionicons
            name="chatbox-outline"
            size={18}
            color={Colors.light.navy}
            accessible={false}
          />
          <Text className="text-sm font-semibold text-navy">
            Answer questions
          </Text>
        </Pressable>
      </Link>
    </View>
  );
}
