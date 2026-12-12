import Ionicons from "@expo/vector-icons/Ionicons";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import { useCreateApplication } from "@/features/applications/queries/create-application";
import { useApplications } from "@/features/applications/queries/get-all-applications";
import type { Application } from "@/features/applications/types/types";
import { Link, router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState } from "react";

const dateFormat = new Intl.DateTimeFormat("en-AU", {
  day: "numeric",
  month: "short",
});

export default function ApplicationsScreen() {
  const dark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();
  const {
    data: applications = [],
    error,
    isLoading,
    refetch,
    isRefetching,
  } = useApplications();

  const [inputVisible, setInputVisible] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const createApplication = useCreateApplication();
  const jobAd = jobDescription.trim();
  const canSubmit = !!jobAd && !createApplication.isPending;

  function closeInput() {
    setInputVisible(false);
    setJobDescription("");
    createApplication.reset();
  }

  function onSubmit() {
    if (!canSubmit) return;

    createApplication.mutate(jobAd, {
      onSuccess: ({ id }) => {
        console.log("Created application with id", id);
        closeInput();
        router.push(`/application/${id}`);
      },
    });
  }

  return (
    <>
    <FlatList<Application>
      data={applications}
      onRefresh={refetch}
      refreshing={isRefetching}
      ListEmptyComponent={
        isLoading ? (
          <ActivityIndicator className="mt-10" />
        ) : (
          <Text className="mt-10 text-center text-sm text-ink-muted dark:text-ink-muted-dark">
            {error?.message ?? "No applications yet"}
          </Text>
        )
      }
      keyExtractor={(item) => item.id}
      contentInsetAdjustmentBehavior="automatic"
      className="flex-1 bg-white dark:bg-black"
      contentContainerClassName="px-4 pb-28 pt-3"
      ItemSeparatorComponent={() => (
        <View className="h-px bg-line dark:bg-line-dark" />
      )}
      renderItem={({ item }) => (
        <Link href={`/application/${item.id}`} asChild>
       <Pressable className="flex-row items-center gap-3 py-4 active:opacity-70">
          <View className="h-10 w-10 items-center justify-center rounded-sm bg-sky-soft dark:bg-sky-soft-dark">
            <Ionicons
              name="briefcase-outline"
              size={20}
              color={dark ? "#6AAEFF" : "#2563C9"}
              accessible={false}
            />
          </View>
          <View className="min-w-0 flex-1 gap-0.5">
            <Text
              className="text-sm font-semibold text-ink dark:text-ink-dark"
              numberOfLines={2}
            >
              {item.jobTitle || item.title || "Untitled application"}
            </Text>
            {(item.company || item.location) ? (
              <Text
                className="text-xs text-ink-muted dark:text-ink-muted-dark"
                numberOfLines={2}
              >
                {item.company ? (
                  <Text className="font-medium text-ink dark:text-ink-dark">
                    {item.company}
                  </Text>
                ) : null}
                {item.company && item.location ? "  " : ""}
                {item.location}
              </Text>
            ) : null}
          </View>
          <Text className="shrink-0 text-xs text-ink-muted dark:text-ink-muted-dark">
            {dateFormat.format(new Date(item.createdAt))}
          </Text>
        </Pressable>
        </Link>
      )}
    />

      <Pressable
        onPress={() => setInputVisible(true)}
        // Sit above the native tab bar, which covers the bottom of the screen and takes touches.
        style={{ bottom: insets.bottom + 34 }}
        className="absolute right-4 h-14 flex-row items-center gap-1.5 rounded-full bg-sky px-5 active:bg-sky-pressed dark:bg-sky-dark dark:active:bg-sky-pressed-dark"
      >
        <Ionicons name="add" size={22} color="#FFFFFF" />
        <Text className="text-sm font-semibold text-on-sky dark:text-on-sky-dark">
          Application
        </Text>
      </Pressable>

      <Modal
        visible={inputVisible}
        transparent
        animationType="none"
        onRequestClose={() => {
          if (!createApplication.isPending) closeInput();
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          className="flex-1 justify-end bg-black/40 px-6"
        >
          <View className="mb-4 gap-4 rounded-lg bg-white p-5 dark:bg-[#1C1C1E]">
            <Text className="text-lg font-bold text-black dark:text-white">
              New application
            </Text>
            <TextInput
              value={jobDescription}
              onChangeText={setJobDescription}
              editable={!createApplication.isPending}
              accessibilityLabel="Job description"
              autoFocus
              multiline
              textAlignVertical="top"
              placeholder="Paste the full job description, including the title, company and requirements"
              placeholderTextColor="#8E8E93"
              className="min-h-28 max-h-48 rounded-md border border-line-strong px-3.5 py-3 text-sm text-black dark:border-line-strong-dark dark:text-white"
            />
            {createApplication.error && (
              <Text
                accessibilityRole="alert"
                className="text-xs text-rose-ink dark:text-rose-ink-dark"
              >
                {createApplication.error.message}
              </Text>
            )}
            <View className="flex-row justify-end gap-2">
              <Pressable
                accessibilityRole="button"
                disabled={createApplication.isPending}
                onPress={closeInput}
                className="px-4 py-2.5"
              >
                <Text className="text-sm font-semibold text-[#8E8E93]">
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{
                  disabled: !canSubmit,
                  busy: createApplication.isPending,
                }}
                disabled={!canSubmit}
                onPress={onSubmit}
                className={`rounded-md bg-sky px-4 py-2.5 dark:bg-sky-dark ${canSubmit ? "" : "opacity-50"}`}
              >
                <Text className="text-sm font-semibold text-on-sky dark:text-on-sky-dark">
                  {createApplication.isPending ? "Generating…" : "Generate"}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
