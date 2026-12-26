import { Image } from "expo-image";
import { useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors } from "@/constants/theme";
import { useApplications } from "@/features/applications/queries/get-all-applications";

import HowItWorks from "../components/how-it-works";
import JobAdComposer from "../components/job-ad-composer";
import NextStepCard from "../components/next-step-card";
import RecentApplications from "../components/recent-applications";
import { useJobAdDraft } from "../hooks/use-job-ad-draft";

const RECENT_COUNT = 3;

export default function HomeScreen() {
  const colors = Colors[useColorScheme() === "dark" ? "dark" : "light"];
  const { data: applications, error, refetch } = useApplications({ live: true });
  const draft = useJobAdDraft();

  // Not isRefetching: that would also show the spinner on every background refresh.
  const [refreshing, setRefreshing] = useState(false);

  const newestFirst = [...(applications ?? [])].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
  const nextStep = newestFirst.find(
    ({ status }) => status === "awaiting_response",
  );
  const recent = newestFirst
    .filter(({ id }) => id !== nextStep?.id)
    .slice(0, RECENT_COUNT);

  async function onRefresh() {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-surface dark:bg-surface-dark"
    >
      <ScrollView
        contentContainerClassName="gap-7 px-5 pb-28 pt-3"
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View className="gap-4">
          <View className="h-8 flex-row items-center gap-2.5">
            <Image
              source={require("@/assets/images/clonecv-logo.webp")}
              style={{ width: 26, height: 28 }}
              contentFit="contain"
              accessibilityLabel="CloneCV logo"
            />
            <Text className="text-lg font-semibold text-ink dark:text-ink-dark">
              CloneCV
            </Text>
          </View>

          <Text
            accessibilityRole="header"
            className="text-2xl font-semibold tracking-[-0.6px] text-ink dark:text-ink-dark"
          >
            {nextStep ? "Your next step" : "Where are you applying today?"}
          </Text>

          {nextStep && <NextStepCard application={nextStep} />}

          {/* An open draft stays put if the next step card appears while the user is typing. */}
          {!nextStep || draft.isOpen ? (
            <JobAdComposer draft={draft} />
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={draft.paste}
              className="h-[52px] flex-row items-center justify-center gap-2 rounded-md border border-line-strong bg-surface-raised active:bg-surface-sunken dark:border-line-strong-dark dark:bg-surface-raised-dark dark:active:bg-surface-sunken-dark"
            >
              <Ionicons
                name="clipboard-outline"
                size={18}
                color={colors.sky}
                accessible={false}
              />
              <Text className="text-sm font-semibold text-sky dark:text-sky-dark">
                Paste a new job ad
              </Text>
            </Pressable>
          )}
        </View>

        {/* Only call someone a new user once the server confirms they have no applications. */}
        {applications ? (
          applications.length === 0 ? (
            <HowItWorks />
          ) : (
            recent.length > 0 && <RecentApplications applications={recent} />
          )
        ) : error ? (
          <View className="items-center gap-1">
            <Text
              accessibilityRole="alert"
              className="text-center text-sm text-ink-muted dark:text-ink-muted-dark"
            >
              {error.message}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onRefresh}
              className="px-4 py-3 active:opacity-70"
            >
              <Text className="text-sm font-semibold text-sky dark:text-sky-dark">
                Try again
              </Text>
            </Pressable>
          </View>
        ) : (
          <ActivityIndicator className="mt-4" />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
