import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  View,
  useColorScheme,
} from "react-native";

import { Text, TextInput } from "@/components/ui/text";
import { useDownloadResumePdf } from "@/features/resumes/queries/download-resume-pdf";
import { getFitLabel } from "../lib/get-fit-label";
import { selectOption } from "../lib/select-option";
import { useApplication } from "../queries/get-application";
import { useSubmitQuiz } from "../queries/submit-quiz";

const tabs = ["Overview", "Job description"] as const;
const dateFormat = new Intl.DateTimeFormat("en-AU", {
  day: "numeric",
  month: "short",
});
const heading = "text-lg font-semibold text-ink dark:text-ink-dark";
const body = "text-sm text-ink-muted dark:text-ink-muted-dark";
const card =
  "rounded-md border border-line bg-surface-raised p-4 dark:border-line-dark dark:bg-surface-raised-dark";

export default function ApplicationDetailScreen({ id }: { id: string }) {
  const iconColor = useColorScheme() === "dark" ? "#6AAEFF" : "#2563C9";
  const { data: application, isLoading, error } = useApplication(id);
  const downloadPdf = useDownloadResumePdf();
  const submitQuiz = useSubmitQuiz();

  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview");
  const [showFitDetails, setShowFitDetails] = useState(false);
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  // Store answers by question ID so they survive Back and Continue.
  const [textAnswer, setTextAnswer] = useState<Record<string, string>>({});
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, string[]>
  >({});
  const [questionIndex, setQuestionIndex] = useState(0);

  const fit = application?.fitInsights;
  const score = fit?.fitScore;
  const fitLabel = getFitLabel(score);

  const hasFitDetails = Boolean(fit?.strengths?.length || fit?.gaps?.length);
  const resume = application?.resume;
  const coverLetter = application?.coverLetter;
  const isAwaitingResponse = application?.status === "awaiting_response";

  const quizQuestions = application?.quizQuestions ?? [];
  const question = quizQuestions[questionIndex];
  const showQuiz = isAwaitingResponse && !!question;
  const isLastQuestion = questionIndex === quizQuestions.length - 1;

  const canContinue =
    showQuiz &&
    !submitQuiz.isPending &&
    (question.type === "text"
      ? !!textAnswer[question.id]?.trim()
      : !!selectedAnswers[question.id]?.length);

  function continueQuiz() {
    if (!canContinue) return;

    if (!isLastQuestion) {
      setQuestionIndex(questionIndex + 1);
      return;
    }

    // Send all the answers together after the final question.
    const answers = quizQuestions.map((item) => ({
      questionId: item.id,
      question: item.question,
      type: item.type,
      options: item.options ?? [],
      selected: item.type === "text" ? [] : (selectedAnswers[item.id] ?? []),
      custom: item.type === "text" ? textAnswer[item.id]?.trim() : undefined,
    }));

    submitQuiz.mutate({ id, answers });
  }

  // The quiz request finishes before the server finishes generating documents.
  let loadingMessage: string | undefined;

  if (isLoading) {
    loadingMessage = "Loading application…";
  } else if (application?.status === "processing") {
    loadingMessage = "Checking against your profile…";
  } else if (application?.status === "generating_resume") {
    loadingMessage = "Preparing your documents…";
  } else if (application?.status === "generating_cover_letter") {
    loadingMessage = "Writing your cover letter…";
  } else if (application?.status === "scoring") {
    loadingMessage = "Scoring your fit…";
  } else if (submitQuiz.isPending) {
    loadingMessage = "Submitting your answers…";
  }

  if (loadingMessage) {
    return (
      <View className="flex-1 items-center justify-center gap-3 bg-white px-6 dark:bg-black">
        <ActivityIndicator size="large" color={iconColor} />
        <Text
          accessibilityLiveRegion="polite"
          className={`${heading} text-center`}
        >
          {loadingMessage}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1 bg-white dark:bg-black"
        contentContainerClassName="gap-6 px-4 pb-8 pt-4"
      >
        {!application && (
          <Text className={body}>
            {error?.message ?? "Application not found."}
          </Text>
        )}

        {application && (
          <>
            <View className="gap-2">
              <Text className="text-2xl font-semibold text-ink dark:text-ink-dark">
                {application.jobTitle ||
                  application.title ||
                  "Untitled application"}
              </Text>
              {Boolean(application.company || application.location) && (
                <Text className={body}>
                  {[application.company, application.location]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              )}
              {/* Keep the waiting banner visible across both tabs. */}
              {isAwaitingResponse && (
                <View className="mt-2 flex-row flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-sm border border-sky/20 bg-sky-soft px-3 py-2.5 dark:border-sky-dark/30 dark:bg-sky-soft-dark">
                  <View className="max-w-full flex-row items-center gap-2">
                    <Ionicons
                      name="help-circle-outline"
                      size={18}
                      color={iconColor}
                      accessible={false}
                    />
                    <Text className="shrink text-sm font-medium text-ink dark:text-ink-dark">
                      Waiting for your answers
                    </Text>
                  </View>
                  {quizQuestions.length > 0 && (
                    <Text className="text-xs text-ink-muted dark:text-ink-muted-dark">
                      {quizQuestions.length} quick{" "}
                      {quizQuestions.length === 1 ? "question" : "questions"}
                    </Text>
                  )}
                </View>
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
                    tab === name
                      ? "bg-surface-raised dark:bg-surface-raised-dark"
                      : ""
                  }`}
                >
                  <Text
                    className={
                      tab === name
                        ? "text-sm font-semibold text-ink dark:text-ink-dark"
                        : body
                    }
                  >
                    {name}
                  </Text>
                </Pressable>
              ))}
            </View>

            {tab === "Overview" && showQuiz && (
              <View key={question.id} className={`${card} gap-2`}>
                <Text className={body}>
                  Question {questionIndex + 1} of {quizQuestions.length}
                </Text>

                <Text className={heading}>{question.question}</Text>

                {question.hint ? (
                  <Text className={body}>{question.hint}</Text>
                ) : null}

                {question.type === "text" ? (
                  <TextInput
                    accessibilityLabel={question.question}
                    value={textAnswer[question.id] ?? ""}
                    onChangeText={(text) =>
                      setTextAnswer((previous) => ({
                        ...previous,
                        [question.id]: text,
                      }))
                    }
                    placeholder={question.placeholder || "Type your answer"}
                    multiline
                    textAlignVertical="top"
                    className="min-h-24 rounded-md border border-line p-3 text-sm text-ink dark:border-line-dark dark:text-ink-dark"
                  />
                ) : (
                  (question.options ?? []).map((option) => {
                    const multiple = question.type === "multi";
                    const checked =
                      selectedAnswers[question.id]?.includes(option) ?? false;

                    const iconName = multiple
                      ? checked
                        ? "checkbox"
                        : "square-outline"
                      : checked
                        ? "radio-button-on"
                        : "radio-button-off";

                    return (
                      <Pressable
                        key={option}
                        accessibilityRole={multiple ? "checkbox" : "radio"}
                        accessibilityState={{ checked }}
                        onPress={() =>
                          setSelectedAnswers((previous) =>
                            selectOption(
                              previous,
                              question.id,
                              option,
                              multiple,
                            ),
                          )
                        }
                        className={`flex-row items-center gap-3 rounded-md border p-3 ${
                          checked
                            ? "border-sky bg-sky-soft dark:border-sky-dark dark:bg-sky-soft-dark"
                            : "border-line dark:border-line-dark"
                        }`}
                      >
                        <Ionicons
                          name={iconName}
                          size={20}
                          color={checked ? iconColor : "#8E8E93"}
                          accessible={false}
                        />
                        <Text className="flex-1 text-sm text-ink dark:text-ink-dark">
                          {option}
                        </Text>
                      </Pressable>
                    );
                  })
                )}

                {submitQuiz.error && (
                  <Text
                    accessibilityRole="alert"
                    className="text-sm text-rose-ink dark:text-rose-ink-dark"
                  >
                    {submitQuiz.error.message}
                  </Text>
                )}

                <View className="flex-row justify-between gap-3 pt-2">
                  {questionIndex > 0 && (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setQuestionIndex(questionIndex - 1)}
                      className="px-3 py-2"
                    >
                      <Text className={body}>Back</Text>
                    </Pressable>
                  )}

                  <Pressable
                    accessibilityRole="button"
                    onPress={continueQuiz}
                    disabled={!canContinue}
                    className={`ml-auto rounded-md bg-sky px-4 py-2 dark:bg-sky-dark ${
                      canContinue ? "" : "opacity-50"
                    }`}
                  >
                    <Text className="text-sm font-semibold text-on-sky dark:text-on-sky-dark">
                      {isLastQuestion ? "Submit" : "Continue"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* The quiz takes the place of fit and documents while answers are required. */}
            {tab === "Overview" && !isAwaitingResponse && (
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
                      {fitLabel && (
                        <Text className="text-sm text-sky dark:text-sky-dark">
                          {fitLabel}
                        </Text>
                      )}
                    </View>
                  </View>
                  {fit?.summary ? (
                    <Text className={body}>{fit.summary}</Text>
                  ) : null}
                  {!fit && (
                    <Text className={body}>
                      {application.errorMessage ||
                        "Fit assessment isn’t available yet."}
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
                      <Ionicons
                        name={showFitDetails ? "chevron-up" : "chevron-down"}
                        size={16}
                        color={iconColor}
                      />
                    </Pressable>
                  )}
                  {showFitDetails && fit && (
                    <View className="gap-3 border-t border-line pt-3 dark:border-line-dark">
                      {[
                        { title: "What stands out", items: fit.strengths },
                        { title: "Worth preparing for", items: fit.gaps },
                      ].map(({ title, items }) =>
                        items?.length ? (
                          <View key={title} className="gap-1">
                            <Text className="text-sm font-semibold text-ink dark:text-ink-dark">
                              {title}
                            </Text>
                            {items.map((item, index) => (
                              <Text key={index} className={body}>
                                {"• "}
                                {item}
                              </Text>
                            ))}
                          </View>
                        ) : null,
                      )}
                    </View>
                  )}
                </View>

                <View className="gap-3">
                  <View className="gap-1">
                    <Text className={heading}>Your documents</Text>
                    {application.company ? (
                      <Text className={body}>
                        Tailored for {application.company}
                      </Text>
                    ) : null}
                  </View>

                  <View className={`${card} flex-row items-center gap-3`}>
                    <Ionicons
                      name="document-text-outline"
                      size={22}
                      color={iconColor}
                      accessible={false}
                    />
                    {resume ? (
                      <>
                        <Link href={`/resume/${resume.id}`} asChild>
                          <Pressable className="flex-1">
                            <Text className="text-sm font-semibold text-ink dark:text-ink-dark">
                              Resume
                            </Text>
                            <Text className={body}>
                              Updated{" "}
                              {dateFormat.format(new Date(resume.updatedAt))}
                            </Text>
                          </Pressable>
                        </Link>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Download resume"
                          disabled={downloadPdf.isPending}
                          onPress={() =>
                            downloadPdf.mutate({
                              id: resume.id,
                              name: resume.name,
                            })
                          }
                          className="min-h-11 min-w-11 items-center justify-center"
                        >
                          {downloadPdf.isPending ? (
                            <ActivityIndicator />
                          ) : (
                            <Ionicons
                              name="download-outline"
                              size={20}
                              color={iconColor}
                            />
                          )}
                        </Pressable>
                      </>
                    ) : (
                      <View className="flex-1">
                        <Text className="text-sm font-semibold text-ink dark:text-ink-dark">
                          Resume
                        </Text>
                        <Text className={body}>Not available yet</Text>
                      </View>
                    )}
                  </View>

                  <View className={card}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{
                        expanded: showCoverLetter,
                        disabled: !coverLetter,
                      }}
                      disabled={!coverLetter}
                      onPress={() => setShowCoverLetter(!showCoverLetter)}
                      className="flex-row items-center gap-3"
                    >
                      <Ionicons
                        name="mail-outline"
                        size={22}
                        color={iconColor}
                        accessible={false}
                      />
                      <View className="flex-1">
                        <Text className="text-sm font-semibold text-ink dark:text-ink-dark">
                          Cover letter
                        </Text>
                        <Text className={body}>
                          {coverLetter
                            ? `Updated ${dateFormat.format(new Date(coverLetter.updatedAt))}`
                            : "Not available yet"}
                        </Text>
                      </View>
                      {coverLetter && (
                        <Ionicons
                          name={showCoverLetter ? "chevron-up" : "chevron-down"}
                          size={18}
                          color={iconColor}
                        />
                      )}
                    </Pressable>
                    {showCoverLetter && coverLetter && (
                      <Text
                        selectable
                        className={`${body} mt-3 border-t border-line pt-3 dark:border-line-dark`}
                      >
                        {coverLetter.body}
                      </Text>
                    )}
                  </View>
                </View>
              </>
            )}

            {tab === "Job description" && (
              <Text selectable className={body}>
                {application.jobDescription.trim() ||
                  "No job description saved for this application."}
              </Text>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
