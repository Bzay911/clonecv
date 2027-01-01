import Ionicons from "@expo/vector-icons/Ionicons";
import { Stack } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { isToolUIPart } from "ai";
import { useState, useRef } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  useColorScheme,
} from "react-native";
import { useQueryClient } from "@tanstack/react-query";

import { Text } from "@/components/ui/text";
import { AppFont } from "@/constants/theme";
import ResumeChat from "@/features/resumes/components/chat/resume-chat";
import ResumeDesignLayout from "@/features/resumes/components/design/resume-design";
import EditPanel from "@/features/resumes/components/edit/edit-panel";
import ResumePreview from "@/features/resumes/components/resume-preview";
import ResumeTabBar, {
  type ResumeTab,
} from "@/features/resumes/components/resume-tab-bar";
import TabPane from "@/features/resumes/components/tab-pane";
import { useResume } from "@/features/resumes/queries/get-resume";
import {
  saveDesignLayout,
  useSaveDesignLayout,
  applyLayoutToCache,
} from "@/features/resumes/queries/save-design-layout";
import {
  saveResumeContent,
  useSaveResumeContent,
} from "@/features/resumes/queries/save-resume-content";
import type {
  ChatMessage,
  ResumeContent,
  ResumeLayout,
} from "@/features/resumes/types/types";
import { findCustomSection, syncCustomSectionLayout } from "@/features/resumes/lib/custom-section-layout";
import { useResumeChat } from "@/features/resumes/hooks/use-resume-chat";
import { useAutosave } from "@/features/resumes/hooks/use-autosave";
import { useKeyboardOpen } from "@/features/resumes/hooks/use-keyboard-open";
import { useDownloadResumePdf } from "@/features/resumes/queries/download-resume-pdf";

// iPhone shows PDFs in its own viewer. Android would leave the app for that, so it gets our pop-up.
const HAS_PDF_VIEWER = Platform.OS === "ios";

const AI_EDIT_SECTIONS = {
  basics: "Personal information",
  experiences: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  references: "References",
  customSections: "Custom sections",
} satisfies Record<keyof ResumeContent, string>;

function isResumeSection(value: unknown): value is keyof ResumeContent {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(AI_EDIT_SECTIONS, value)
  );
}

export default function ResumeDetailScreen({ id }: { id: string }) {
  const { data: resume, error, isLoading } = useResume(id);
  const queryClient = useQueryClient();
  const downloadResumePdf = useDownloadResumePdf();
  const [tab, setTab] = useState<ResumeTab>("chat");
  // Tabs opened so far. They stay alive while hidden, so going back to one is quick.
  const [opened, setOpened] = useState<ResumeTab[]>(["chat"]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const dark = useColorScheme() === "dark";
  const headerHeight = useHeaderHeight();
  const keyboardOpen = useKeyboardOpen();
  // Shrink the screen when the keyboard opens. On iOS, Edit and Design scroll themselves instead.
  const liftForKeyboard = Platform.OS !== "ios" || tab === "chat";

  // Content edits. null = nothing edited yet, so the draft is just the server's content
  const [edits, setEdits] = useState<ResumeContent | null>(null);
  const draft = edits ?? resume?.content ?? null;
  const draftAtSend = useRef<ResumeContent | null>(null);
  const [aiEditNotice, setAiEditNotice] = useState<string | null>(null);

  const saveContent = useSaveResumeContent();
  const autosave = useAutosave<ResumeContent>({
    value: draft,
    flush: (content) => saveResumeContent({ id, content }),
    mutate: (content) => saveContent.mutate({ id, content }),
    state: saveContent,
  });

  const [layoutEdits, setLayoutEdits] = useState<ResumeLayout | null>(null);
  const layoutDraft = layoutEdits ?? resume?.designLayout ?? null;

  const saveLayout = useSaveDesignLayout();
  const layoutAutosave = useAutosave<ResumeLayout>({
    value: layoutDraft,
    flush: (designLayout) =>
      saveDesignLayout({ id, designLayout }).then(() =>
        applyLayoutToCache(queryClient, id, designLayout),
      ),
    mutate: (designLayout) => saveLayout.mutate({ id, designLayout }),
    state: saveLayout, 
  });

  const updateContent = (content: ResumeContent) => {
    setEdits(content);
    if (!layoutDraft || content.customSections === draft?.customSections) return;

    const layout = syncCustomSectionLayout(
      layoutDraft,
      draft?.customSections ?? [],
      content.customSections ?? [],
    );
    if (layout !== layoutDraft) setLayoutEdits(layout);
  };

  const applyAiEdits = (message: ChatMessage) => {
    const sentDraft = draftAtSend.current;
    draftAtSend.current = null;
    if (!sentDraft || !draft) return;

    let updatedDraft = draft;
    const skippedSections = new Set<string>();

    for (const part of message.parts) {
      if (!isToolUIPart(part) || part.state !== "output-available") continue;

      const output = part.output;
      if (!output || typeof output !== "object") continue;
      if (!("section" in output) || !("data" in output)) continue;

      const { section, data } = output;
      if (!isResumeSection(section)) continue;

      // The server validates the fields. Check the expected container here.
      const validShape = section === "basics"
        ? data !== null && typeof data === "object" && !Array.isArray(data)
        : Array.isArray(data);
        
      if (!validShape) continue;

      if (JSON.stringify(draft[section]) !== JSON.stringify(sentDraft[section])) {
        skippedSections.add(AI_EDIT_SECTIONS[section]);
        continue;
      }

      updatedDraft = { ...updatedDraft, [section]: data };
    }

    if (updatedDraft !== draft) updateContent(updatedDraft);

    if (skippedSections.size) {
      setAiEditNotice(
        `Kept your changes to ${[...skippedSections].join(", ")} because you edited those sections while the assistant was replying.`,
      );
    }
  };

  const chat = useResumeChat(resume, applyAiEdits);

  const updateLayout = (layout: ResumeLayout) => {
    setLayoutEdits(layout);
    if (!draft?.customSections?.length || !layoutDraft) return;

    const titles = new Map<string, string>();
    for (const entry of layout.resumeSections) {
      const previous = layoutDraft.resumeSections.find((section) => section.key === entry.key);
      if (entry.label === previous?.label) continue;
      const section = findCustomSection(draft.customSections, entry.key);
      if (section) titles.set(section.id, entry.label);
    }
    if (!titles.size) return;

    setEdits({
      ...draft,
      customSections: draft.customSections.map((section) => {
        const title = titles.get(section.id);
        return title === undefined ? section : { ...section, title };
      }),
    });
  };

  const onDownload = () =>
    downloadResumePdf.mutate({
      id,
      name: resume?.resumeName ?? "Resume",
      // The server renders the saved copy, so push any pending edits first
      beforeDownload: async () => {
        try {
          await Promise.all([autosave.flushNow(), layoutAutosave.flushNow()]);
        } catch {
          throw new Error("Couldn't save your latest changes. Try again.");
        }
      },
    });

  if (isLoading) return <ActivityIndicator className="flex-1" />;
  if (error || !resume)
    return (
      <Text className="flex-1 p-6 text-center text-[#8E8E93]">
        {error?.message}
      </Text>
    );

  const text = dark ? "#FFFFFF" : "#000000";
  const content = draft ?? resume.content;
  const layout = layoutDraft ?? resume.designLayout;
  const openingPdf = downloadResumePdf.isPending;
  const openResume = () => {
    if (!HAS_PDF_VIEWER) setPreviewOpen(true);
    else if (!openingPdf) onDownload();
  };
  const openTab = (next: ResumeTab) => {
    if (!opened.includes(next)) setOpened([...opened, next]);
    setTab(next);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: resume.resumeName,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: dark ? "#000000" : "#F2F2F7" },
          headerTintColor: text,
          headerTitleStyle: { color: text, fontFamily: AppFont, fontWeight: "600" },
          headerRight: () => (
            <Pressable
              onPress={openResume}
              disabled={openingPdf}
              accessibilityRole="button"
              accessibilityLabel="View or download resume"
              accessibilityState={{ busy: openingPdf, disabled: openingPdf }}
              hitSlop={4}
              className="h-10 w-20 flex-row items-center justify-center gap-1.5"
            >
              {openingPdf ? (
                <ActivityIndicator size="small" color={text} />
              ) : (
                <>
                  <Ionicons name="eye-outline" size={24} color={text} />
                  <Text className="text-lg text-[#6D6D72] dark:text-[#98989F]">/</Text>
                  <Ionicons name="download-outline" size={22} color={text} />
                </>
              )}
            </Pressable>
          ),
        }}
      />

      <KeyboardAvoidingView
        behavior="padding"
        enabled={liftForKeyboard}
        keyboardVerticalOffset={headerHeight}
        className="flex-1 bg-[#F2F2F7] dark:bg-black"
      >
        <TabPane active={tab === "chat"}>
          <ResumeChat
            content={content}
            layout={layout}
            onOpenResume={openResume}
            messages={chat.messages}
            busy={chat.status === "submitted" || chat.status === "streaming"}
            failed={chat.status === "error"}
            editNotice={aiEditNotice}
            onSend={(message) => {
              draftAtSend.current = draft;
              setAiEditNotice(null);
              return chat.sendMessage(
                {
                  text: message,
                  metadata: { createdAt: new Date().toISOString() },
                },
                { body: { resumeId: id, content, designLayout: layout } },
              );
            }}
          />
        </TabPane>
        {opened.includes("edit") && (
          <TabPane active={tab === "edit"}>
            <EditPanel
              content={content}
              onChange={updateContent}
              saveStatus={autosave.status}
              onRetry={autosave.retry}
            />
          </TabPane>
        )}
        {opened.includes("design") && (
          <TabPane active={tab === "design"}>
            <ResumeDesignLayout
              designLayout={layout}
              onChange={updateLayout}
              saveStatus={layoutAutosave.status}
              onRetry={layoutAutosave.retry}
            />
          </TabPane>
        )}

        {/* Out of the way while typing */}
        {!(keyboardOpen && liftForKeyboard) && (
          <ResumeTabBar active={tab} onChange={openTab} />
        )}
      </KeyboardAvoidingView>

      {!HAS_PDF_VIEWER && (
        <ResumePreview
          visible={previewOpen}
          onClose={() => setPreviewOpen(false)}
          content={content}
          layout={layout}
          downloading={openingPdf}
          onDownload={onDownload}
        />
      )}
    </>
  );
}
