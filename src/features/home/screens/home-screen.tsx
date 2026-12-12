import { Image } from "expo-image";
import { Link, router } from "expo-router";
import { useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors } from "@/constants/theme";
import { JobDescriptionInput } from "@/features/applications/lib/job-description-input";
import { useCreateApplication } from "@/features/applications/queries/create-application";

export default function HomeScreen() {
  const colors = Colors[useColorScheme() === "dark" ? "dark" : "light"];
  const [jobInput, setJobInput] = useState("");
  const createApplication = useCreateApplication();
  const jobAd = jobInput.trim();
  const canSubmit = !!jobAd && !createApplication.isPending;

  const today = new Date().toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  function onSubmit() {
    if (!canSubmit) return;

    createApplication.mutate(jobAd, {
      onSuccess: ({ id }) => {
        setJobInput("");
        router.push(`/application/${id}`);
      },
    });
  }

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-white dark:bg-black"
    >
      <ScrollView
        contentContainerClassName="gap-6 px-4 pb-8 pt-3"
        keyboardShouldPersistTaps="handled"
      >
        <View className="h-11 flex-row items-center gap-2.5">
          <Image
            source={require("@/assets/images/clonecv-logo.webp")}
            style={{ width: 30, height: 32 }}
            contentFit="contain"
            accessibilityLabel="CloneCV logo"
          />
          <Text className="grow text-lg font-semibold text-ink dark:text-ink-dark">
            CloneCV
          </Text>
          <View className="h-8 justify-center rounded-full bg-surface-sunken px-3 dark:bg-surface-sunken-dark">
            <Text className="text-xs font-semibold text-ink-muted dark:text-ink-muted-dark">
              Free plan
            </Text>
          </View>
          <Link href="/account" asChild>
            <Pressable
              accessibilityLabel="Account"
              className="h-11 w-11 items-center justify-center"
            >
              <View className="h-9 w-9 items-center justify-center rounded-full bg-navy">
                <Ionicons name="person" size={18} color={colors.onNavy} />
              </View>
            </Pressable>
          </Link>
        </View>

        <View className="gap-1">
          <Text className="text-xs text-ink-muted dark:text-ink-muted-dark">
            {today}
          </Text>
          <Text className="text-2xl font-semibold text-ink dark:text-ink-dark">
            Where are you applying today?
          </Text>
        </View>

        <View className="gap-2">
          <Text className="text-sm text-ink-muted dark:text-ink-muted-dark">
            Paste a job ad and we&apos;ll tailor your resume and cover letter
            for you.
          </Text>
          <JobDescriptionInput
            value={jobInput}
            onChangeText={setJobInput}
            editable={!createApplication.isPending}
            numberOfLines={4}
            placeholderClassName="text-ink-muted dark:text-ink-muted-dark"
            className="bg-surface-raised text-ink dark:bg-surface-raised-dark dark:text-ink-dark"
          />
          {createApplication.error && (
            <Text
              accessibilityRole="alert"
              className="text-xs text-rose-ink dark:text-rose-ink-dark"
            >
              {createApplication.error.message}
            </Text>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{
            disabled: !canSubmit,
            busy: createApplication.isPending,
          }}
          disabled={!canSubmit}
          onPress={onSubmit}
          className={`h-[52px] flex-row items-center justify-center gap-2 rounded-md bg-sky active:bg-sky-pressed dark:bg-sky-dark dark:active:bg-sky-pressed-dark ${
            canSubmit ? "" : "opacity-50"
          }`}
        >
          <Text className="text-sm font-semibold text-on-sky dark:text-on-sky-dark">
            {createApplication.isPending ? "Generating…" : "Generate"}
          </Text>
          <Ionicons name="arrow-forward" size={18} color={colors.onSky} />
        </Pressable>

        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-semibold text-ink dark:text-ink-dark">
              Recent applications
            </Text>
            <Link href="/resumes" asChild>
              <Pressable className="py-3">
                <Text className="text-sm font-semibold text-sky dark:text-sky-dark">
                  See all
                </Text>
              </Pressable>
            </Link>
          </View>

          {/* Placeholder until saved resumes are wired up. */}
          <View className="items-center gap-1.5 rounded-md border border-dashed border-line bg-surface-raised px-4 py-7 dark:border-line-dark dark:bg-surface-raised-dark">
            <View className="mb-1.5 h-9 w-9 items-center justify-center rounded-sm bg-sky-soft dark:bg-sky-soft-dark">
              <Ionicons
                name="document-text-outline"
                size={18}
                color={colors.sky}
              />
            </View>
            <Text className="text-sm font-semibold text-ink dark:text-ink-dark">
              No resumes yet
            </Text>
            <Text className="text-center text-xs text-ink-muted dark:text-ink-muted-dark">
              Resumes you tailor will show up here.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
