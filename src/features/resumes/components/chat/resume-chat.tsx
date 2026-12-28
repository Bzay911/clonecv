import Ionicons from "@expo/vector-icons/Ionicons";
import { isToolUIPart } from "ai";
import { useRef, useState, type ComponentRef } from "react";
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import type { ChatMessage, ResumeContent, ResumeLayout } from "../../types/types";
import EdgeFade from "../edge-fade";
import ResumePage from "../resume-page";

// "tool-updateExperience" → "Experience updated"
function toolLabel(type: string, state?: string) {
  const name = type
    .replace(/^tool-(update)?/, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .trim();
  if (state === "output-error") return `Couldn't update ${name.toLowerCase()}`;
  return `${name} updated`;
}

// Turns a stored message into what a bubble shows: its text, plus a chip per AI edit.
function toBubble(message: ChatMessage) {
  const text = message.parts
    .flatMap((part) =>
      part.type === "text" && part.text.trim() ? [part.text] : [],
    )
    .join("\n\n");
  const tools = message.parts
    .filter(isToolUIPart)
    .filter(
      (part) =>
        part.state === "output-available" || part.state === "output-error",
    )
    .map((p) => ({
      label: toolLabel(p.type, p.state),
      failed: p.state === "output-error",
    }));
  return { text, tools };
}

// Room for the hint under the resume in a new chat.
const HINT_HEIGHT = 56;

type ResumeChatProps = {
  content: ResumeContent;
  layout: ResumeLayout;
  onOpenResume: () => void;
  messages: ChatMessage[];
  busy: boolean;
  failed: boolean;
  editNotice: string | null;
  onSend: (text: string) => Promise<void>;
};

export default function ResumeChat({
  content,
  layout,
  onOpenResume,
  messages,
  busy,
  failed,
  editNotice,
  onSend,
}: ResumeChatProps) {
  const dark = useColorScheme() === "dark";
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  // Follow new messages, unless the user has scrolled up to read older ones.
  const followEnd = useRef(true);

  const [input, setInput] = useState("");
  const [space, setSpace] = useState<number>(); // height above the message box
  const canSend = input.trim().length > 0 && !busy;

  const send = () => {
    if (!canSend) return;
    followEnd.current = true;
    void onSend(input.trim());
    setInput("");
  };

  const bubbles = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({ id: m.id, role: m.role, ...toBubble(m) }))
    .filter((b) => b.text || b.tools.length > 0);
  const isEmpty = bubbles.length === 0;

  // Open on the newest message
  const scrollToNewest = () => {
    if (followEnd.current) scrollRef.current?.scrollToEnd({ animated: false });
  };

  const onUserScroll = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
    followEnd.current =
      contentOffset.y + layoutMeasurement.height >= contentSize.height - 40;
  };

  return (
    <View className="flex-1">
      <View
        className="flex-1"
        onLayout={(e) => setSpace(e.nativeEvent.layout.height)}
      >
        {/* The resume never scrolls, and all of it always shows. It takes the space in a
            new chat, then shares it with the messages. */}
        {space !== undefined && (
          <Pressable
            onPress={onOpenResume}
            accessibilityRole="button"
            accessibilityLabel="View resume"
            className="mt-2 self-center"
          >
            <ResumePage
              content={content}
              layout={layout}
              maxHeight={isEmpty ? Math.max(space - HINT_HEIGHT, 0) : space * 0.6}
            />
          </Pressable>
        )}

        {isEmpty ? (
          <Text className="mt-auto px-4 pb-3 text-center text-xs text-[#6D6D72] dark:text-[#98989F]">
            Ask for feedback on your resume.
          </Text>
        ) : (
          <View className="flex-1">
            <ScrollView
              ref={scrollRef}
              onContentSizeChange={scrollToNewest}
              onLayout={scrollToNewest} // the keyboard opening makes this shorter
              onScrollEndDrag={onUserScroll}
              onMomentumScrollEnd={onUserScroll}
              keyboardDismissMode="on-drag"
              contentContainerClassName="gap-4 px-4 pb-8 pt-7"
            >
              {bubbles.map((bubble) => {
                const isUser = bubble.role === "user";
                return (
                  <View
                    key={bubble.id}
                    className={`max-w-[85%] gap-1.5 ${isUser ? "self-end" : "self-start"}`}
                  >
                    {!!bubble.text && (
                      <View
                        className={`rounded-lg px-3.5 py-2.5 ${
                          isUser
                            ? "bg-sky dark:bg-sky-dark"
                            : "bg-white dark:bg-[#1C1C1E]"
                        }`}
                      >
                        <Text
                          className={`text-sm ${
                            isUser
                              ? "text-on-sky dark:text-on-sky-dark"
                              : "text-black dark:text-white"
                          }`}
                        >
                          {bubble.text}
                        </Text>
                      </View>
                    )}
                    {bubble.tools.map((tool, i) => (
                      <View
                        key={i}
                        className={`flex-row items-center gap-1.5 self-start rounded-sm px-2.5 py-1 ${
                          tool.failed
                            ? "bg-rose-soft dark:bg-rose-soft-dark"
                            : "bg-mint-soft dark:bg-mint-soft-dark"
                        }`}
                      >
                        <Ionicons
                          name={tool.failed ? "close" : "checkmark"}
                          size={14}
                          color={tool.failed ? "#B3263E" : "#0A7154"}
                        />
                        <Text
                          className={`text-xs font-semibold ${
                            tool.failed
                              ? "text-rose-ink dark:text-rose-ink-dark"
                              : "text-mint-ink dark:text-mint-ink-dark"
                          }`}
                        >
                          {tool.label}
                        </Text>
                      </View>
                    ))}
                  </View>
                );
              })}
              {busy && (
                <Text className="text-xs text-[#8E8E93]">Replying…</Text>
              )}
              {failed && (
                <Text
                  accessibilityRole="alert"
                  className="text-sm text-rose-ink dark:text-rose-ink-dark"
                >
                  The reply couldn’t be loaded. Try sending your message again.
                </Text>
              )}
              {editNotice && (
                <Text accessibilityRole="alert" className="text-sm text-[#8E8E93]">
                  {editNotice}
                </Text>
              )}
            </ScrollView>
            <EdgeFade edge="top" />
            <EdgeFade />
          </View>
        )}
      </View>

      <View
        style={{ boxShadow: dark ? undefined : "0 2px 18px rgba(0, 0, 0, 0.1)" }}
        className="mx-4 mb-2.5 flex-row items-end gap-2 rounded-[26px] bg-white p-1.5 pl-5 dark:bg-[#1C1C1E]"
      >
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Message the resume assistant"
          placeholderTextColor={dark ? "#98989F" : "#6D6D72"}
          multiline
          style={{
            flex: 1,
            maxHeight: 120,
            paddingVertical: 10,
            fontSize: 15,
            color: dark ? "#FFFFFF" : "#000000",
          }}
        />
        <Pressable
          disabled={!canSend}
          onPress={send}
          accessibilityRole="button"
          accessibilityLabel="Send"
          accessibilityState={{ disabled: !canSend }}
          className={`h-10 w-10 items-center justify-center rounded-full bg-sky dark:bg-sky-dark ${
            canSend ? "" : "opacity-40"
          }`}
        >
          <Ionicons name="arrow-up" size={20} color={dark ? "#0B1426" : "#FFFFFF"} />
        </Pressable>
      </View>
    </View>
  );
}
