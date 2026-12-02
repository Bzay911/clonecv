import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View, useColorScheme } from "react-native";

import { useDownloadResumePdf } from "@/features/resumes/queries/download-resume-pdf";
import { useApplication } from "../queries/get-application";

const tabs = ["Overview", "Job description"] as const;
const dateFormat = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short" });
const heading = "text-lg font-semibold text-ink dark:text-ink-dark";
const body = "text-sm text-ink-muted dark:text-ink-muted-dark";
const card = "rounded-md border border-line bg-surface-raised p-4 dark:border-line-dark dark:bg-surface-raised-dark";

export default function ApplicationDetailScreen({ id }: { id: string }) {
  const iconColor = useColorScheme() === "dark" ? "#6AAEFF" : "#2563C9";
  const { data: application, isLoading, error } = useApplication(id);
  const downloadPdf = useDownloadResumePdf();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview");
  const [showFitDetails, setShowFitDetails] = useState(false);
  const [showCoverLetter, setShowCoverLetter] = useState(false);

  const fit = application?.fitInsights;
  const score = fit?.fitScore;
  const fitLabel = score === undefined ? null
    : score >= 80 ? "Strong match"
    : score >= 60 ? "Good match"
    : score >= 40 ? "Partial match"
    : "Some overlap";
  const hasFitDetails = Boolean(fit?.strengths?.length || fit?.gaps?.length);
  const resume = application?.resume;
  const coverLetter = application?.coverLetter;

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      className="flex-1 bg-white dark:bg-black"
      contentContainerClassName="gap-6 px-4 pb-8 pt-4"
    >
      {isLoading && <ActivityIndicator className="mt-6" />}
      {!isLoading && !application && (
        <Text className={body}>{error?.message ?? "Application not found."}</Text>
      )}

      {application && (
        <>
          <View className="gap-2">
            <Text className="text-2xl font-semibold text-ink dark:text-ink-dark">
              {application.jobTitle || application.title || "Untitled application"}
            </Text>
            {Boolean(application.company || application.location) && (
              <Text className={body}>
                {[application.company, application.location].filter(Boolean).join(" · ")}
              </Text>
            )}
          </View>

          <View className="flex-row rounded-md bg-surface-sunken p-1 dark:bg-surface-sunken-dark">
            {tabs.map((name) => (
              <Pressable
                key={name}
                onPress={() => setTab(name)}
                accessibilityRole="tab"
                accessibilityState={{ selected: tab === name }}
                className={`flex-1 items-center justify-center rounded-sm px-2 py-2.5 ${
                  tab === name ? "bg-surface-raised dark:bg-surface-raised-dark" : ""
                }`}
              >
                <Text className={tab === name ? "text-sm font-semibold text-ink dark:text-ink-dark" : body}>
                  {name}
                </Text>
              </Pressable>
            ))}
          </View>

          {tab === "Overview" ? (
            <>
              <View className={`${card} gap-3`}>
                <View className="flex-row items-center gap-3">
                  {score !== undefined && (
                    <Text
                      accessibilityLabel={`Fit score ${score} out of 100`}
                      className="rounded-sm bg-sky-soft px-3 py-2 text-lg font-semibold tabular-nums text-sky dark:bg-sky-soft-dark dark:text-sky-dark"
                    >
                      {score}
                    </Text>
                  )}
                  <View className="flex-1">
                    <Text className={heading}>How you fit</Text>
                    {fitLabel && <Text className="text-sm text-sky dark:text-sky-dark">{fitLabel}</Text>}
                  </View>
                </View>
                {fit?.summary ? <Text className={body}>{fit.summary}</Text> : null}
                {!fit && (
                  <Text className={body}>
                    {application.errorMessage || "Fit assessment isn’t available yet."}
                  </Text>
                )}
                {hasFitDetails && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: showFitDetails }}
                    onPress={() => setShowFitDetails(!showFitDetails)}
                    className="flex-row items-center gap-2 self-start py-2"
                  >
                    <Text className="text-sm font-semibold text-sky dark:text-sky-dark">
                      {showFitDetails ? "Hide details" : "See details"}
                    </Text>
                    <Ionicons name={showFitDetails ? "chevron-up" : "chevron-down"} size={16} color={iconColor} />
                  </Pressable>
                )}
                {showFitDetails && fit && (
                  <View className="gap-3 border-t border-line pt-3 dark:border-line-dark">
                    {[
                      { title: "What stands out", items: fit.strengths },
                      { title: "Worth preparing for", items: fit.gaps },
                    ].map(({ title, items }) => items?.length ? (
                      <View key={title} className="gap-1">
                        <Text className="text-sm font-semibold text-ink dark:text-ink-dark">{title}</Text>
                        {items.map((item, index) => (
                          <Text key={index} className={body}>{"• "}{item}</Text>
                        ))}
                      </View>
                    ) : null)}
                  </View>
                )}
              </View>

              <View className="gap-3">
                <View className="gap-1">
                  <Text className={heading}>Your documents</Text>
                  {application.company ? <Text className={body}>Tailored for {application.company}</Text> : null}
                </View>

                <View className={`${card} flex-row items-center gap-3`}>
                  <Ionicons name="document-text-outline" size={22} color={iconColor} accessible={false} />
                  {resume ? (
                    <>
                      <Link href={`/resume/${resume.id}`} asChild>
                        <Pressable className="flex-1">
                          <Text className="text-sm font-semibold text-ink dark:text-ink-dark">Resume</Text>
                          <Text className={body}>Updated {dateFormat.format(new Date(resume.updatedAt))}</Text>
                        </Pressable>
                      </Link>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Download resume"
                        disabled={downloadPdf.isPending}
                        onPress={() => downloadPdf.mutate({ id: resume.id, name: resume.name })}
                        className="min-h-11 min-w-11 items-center justify-center"
                      >
                        {downloadPdf.isPending ? <ActivityIndicator /> : (
                          <Ionicons name="download-outline" size={20} color={iconColor} />
                        )}
                      </Pressable>
                    </>
                  ) : (
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-ink dark:text-ink-dark">Resume</Text>
                      <Text className={body}>Not available yet</Text>
                    </View>
                  )}
                </View>

                <View className={card}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: showCoverLetter, disabled: !coverLetter }}
                    disabled={!coverLetter}
                    onPress={() => setShowCoverLetter(!showCoverLetter)}
                    className="flex-row items-center gap-3"
                  >
                    <Ionicons name="mail-outline" size={22} color={iconColor} accessible={false} />
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-ink dark:text-ink-dark">Cover letter</Text>
                      <Text className={body}>
                        {coverLetter ? `Updated ${dateFormat.format(new Date(coverLetter.updatedAt))}` : "Not available yet"}
                      </Text>
                    </View>
                    {coverLetter && (
                      <Ionicons name={showCoverLetter ? "chevron-up" : "chevron-down"} size={18} color={iconColor} />
                    )}
                  </Pressable>
                  {showCoverLetter && coverLetter && (
                    <Text selectable className={`${body} mt-3 border-t border-line pt-3 dark:border-line-dark`}>
                      {coverLetter.body}
                    </Text>
                  )}
                </View>
              </View>
            </>
          ) : (
            <Text selectable className={body}>
              {application.jobDescription.trim() || "No job description saved for this application."}
            </Text>
          )}
        </>
      )}
    </ScrollView>
  );
}
