import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, useColorScheme, View } from "react-native";

import { Text } from "@/components/ui/text";
import { Colors } from "@/constants/theme";
import { JobDescriptionInput } from "@/features/applications/lib/job-description-input";

import type { JobAdDraft } from "../hooks/use-job-ad-draft";

/** The paste box. Its one main button is "Paste job ad", then "Generate" once there's text. */
export default function JobAdComposer({ draft }: { draft: JobAdDraft }) {
  const colors = Colors[useColorScheme() === "dark" ? "dark" : "light"];

  return (
    <View className="gap-2.5">
      <View className="gap-3 rounded-xl bg-white p-4 dark:bg-[#1C1C1E]">
        <JobDescriptionInput
          bordered={false}
          value={draft.text}
          onChangeText={draft.changeText}
          editable={!draft.isPending}
          placeholderTextColor={colors.textSecondary}
          // Long ads scroll inside the box, so the button stays on screen.
          className="max-h-48 text-ink dark:text-ink-dark"
        />

        {draft.hasText ? (
          <View className="flex-row gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear job ad"
              disabled={draft.isPending}
              onPress={draft.clear}
              className={`h-[52px] items-center justify-center rounded-md bg-surface-sunken px-5 active:opacity-70 dark:bg-[#2C2C2E] ${
                draft.isPending ? "opacity-50" : ""
              }`}
            >
              <Text className="text-sm font-semibold text-ink dark:text-ink-dark">
                Clear
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                disabled: draft.isPending,
                busy: draft.isPending,
              }}
              disabled={draft.isPending}
              onPress={draft.submit}
              className={`h-[52px] flex-1 items-center justify-center rounded-md bg-sky active:bg-sky-pressed dark:bg-sky-dark dark:active:bg-sky-pressed-dark ${
                draft.isPending ? "opacity-50" : ""
              }`}
            >
              <Text className="text-sm font-semibold text-on-sky dark:text-on-sky-dark">
                {draft.isPending ? "Generating…" : "Generate"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={draft.paste}
            className="h-[52px] flex-row items-center justify-center gap-2 rounded-md bg-sky active:bg-sky-pressed dark:bg-sky-dark dark:active:bg-sky-pressed-dark"
          >
            <Ionicons
              name="clipboard-outline"
              size={18}
              color={colors.onSky}
              accessible={false}
            />
            <Text className="text-sm font-semibold text-on-sky dark:text-on-sky-dark">
              Paste job ad
            </Text>
          </Pressable>
        )}
      </View>

      {draft.error ? (
        <Text
          accessibilityRole="alert"
          className="text-center text-xs text-rose-ink dark:text-rose-ink-dark"
        >
          {draft.error}
        </Text>
      ) : (
        <Text className="text-center text-xs text-gray-500 dark:text-[#8E8E93]">
          You&apos;ll get a resume, cover letter and fit score.
        </Text>
      )}
    </View>
  );
}
