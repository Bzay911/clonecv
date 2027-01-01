import { Link } from "expo-router";
import { Fragment } from "react";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/text";
import {
  getStatusBadge,
  type StatusBadge,
} from "@/features/applications/lib/get-status-badge";
import type { Application } from "@/features/applications/types/types";

// Full class names, so Tailwind can find them.
const BADGE_STYLES: Record<StatusBadge["tone"], { box: string; text: string }> =
  {
    sky: {
      box: "bg-sky-soft dark:bg-sky-soft-dark",
      text: "text-sky dark:text-sky-dark",
    },
    mint: {
      box: "bg-mint-soft dark:bg-mint-soft-dark",
      text: "text-mint-ink dark:text-mint-ink-dark",
    },
    amber: {
      box: "bg-amber-soft dark:bg-amber-soft-dark",
      text: "text-amber-ink dark:text-amber-ink-dark",
    },
    rose: {
      box: "bg-rose-soft dark:bg-rose-soft-dark",
      text: "text-rose-ink dark:text-rose-ink-dark",
    },
  };

export default function RecentApplications({
  applications,
}: {
  applications: Application[];
}) {
  return (
    <View className="gap-1">
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-semibold text-ink dark:text-ink-dark">
          Recent applications
        </Text>
        <Link href="/applications" asChild>
          <Pressable
            accessibilityLabel="See all applications"
            className="py-3 active:opacity-70"
          >
            <Text className="text-sm font-semibold text-sky dark:text-sky-dark">
              See all
            </Text>
          </Pressable>
        </Link>
      </View>

      <View className="overflow-hidden rounded-xl bg-white dark:bg-[#1C1C1E]">
        {applications.map((application, index) => (
          <Fragment key={application.id}>
            {index > 0 && (
              <View className="ml-4 h-px bg-[#E5E5EA] dark:bg-[#38383A]" />
            )}
            <ApplicationRow application={application} />
          </Fragment>
        ))}
      </View>
    </View>
  );
}

function ApplicationRow({ application }: { application: Application }) {
  const { id, title, jobTitle, company, location } = application;
  const badge = getStatusBadge(application);
  const styles = BADGE_STYLES[badge.tone];
  const place = [company, location].filter(Boolean).join(" · ");

  return (
    <Link href={`/application/${id}`} asChild>
      <Pressable className="min-h-[68px] flex-row items-center gap-3 px-4 py-3 active:bg-[#E5E5EA] dark:active:bg-[#2C2C2E]">
        <View className="min-w-0 flex-1 gap-0.5">
          <Text
            className="text-sm text-ink dark:text-ink-dark"
            numberOfLines={1}
          >
            {jobTitle || title || "Untitled application"}
          </Text>
          {place ? (
            <Text
              className="text-xs text-gray-500 dark:text-[#8E8E93]"
              numberOfLines={1}
            >
              {place}
            </Text>
          ) : null}
        </View>
        <View className={`shrink-0 rounded-full px-2.5 py-1 ${styles.box}`}>
          <Text className={`text-xs font-semibold ${styles.text}`}>
            {badge.label}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}
