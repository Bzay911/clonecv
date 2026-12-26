import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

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

      <View className="overflow-hidden rounded-lg border border-line bg-surface-raised dark:border-line-dark dark:bg-surface-raised-dark">
        {applications.map((application, index) => (
          <ApplicationRow
            key={application.id}
            application={application}
            isFirst={index === 0}
          />
        ))}
      </View>
    </View>
  );
}

function ApplicationRow({
  application,
  isFirst,
}: {
  application: Application;
  isFirst: boolean;
}) {
  const { id, title, jobTitle, company, location } = application;
  const badge = getStatusBadge(application);
  const styles = BADGE_STYLES[badge.tone];
  const place = [company, location].filter(Boolean).join(" · ");

  return (
    <Link href={`/application/${id}`} asChild>
      <Pressable
        className={`min-h-[68px] flex-row items-center gap-3 px-4 py-3 active:bg-surface-sunken dark:active:bg-surface-sunken-dark ${
          isFirst ? "" : "border-t border-line dark:border-line-dark"
        }`}
      >
        <View className="min-w-0 flex-1 gap-0.5">
          <Text
            className="text-sm font-semibold text-ink dark:text-ink-dark"
            numberOfLines={1}
          >
            {jobTitle || title || "Untitled application"}
          </Text>
          {place ? (
            <Text
              className="text-xs text-ink-muted dark:text-ink-muted-dark"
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
