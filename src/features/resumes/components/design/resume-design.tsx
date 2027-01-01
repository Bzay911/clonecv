import Ionicons from "@expo/vector-icons/Ionicons";
import { useCallback } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  useColorScheme,
  View,
} from "react-native";
import Sortable, { type SortableGridRenderItem } from "react-native-sortables";

import { Text, TextInput } from "@/components/ui/text";
import EdgeFade from "../edge-fade";
import SaveIndicator from "../save-indicator";
import type { SaveStatus } from "../../hooks/use-autosave";
import type { ResumeLayout } from "../../types/types";
import { defaultSectionLabel } from "../../lib/clean-layout";
import { FONT_SIZES, SPACING } from "./design-constants";
import FontPicker from "./font-picker";
import OptionRow from "./option-row";
import { TEMPLATES, TEMPLATE_THUMNAILS } from "./template-thumbnails";

type Section = ResumeLayout["resumeSections"][number];

/** Small grey text under a box. */
function Note({ children }: { children: string }) {
  return (
    <Text className="px-5 text-xs text-[#6D6D72] dark:text-[#98989F]">
      {children}
    </Text>
  );
}

function Divider() {
  return <View className="ml-5 mr-4 h-px bg-[#E5E5EA] dark:bg-[#38383A]" />;
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={`h-9 justify-center rounded-full px-3 ${
        selected ? "bg-sky dark:bg-sky-dark" : "bg-[#F2F2F7] dark:bg-[#2C2C2E]"
      }`}
    >
      <Text
        className={`text-xs ${
          selected
            ? "font-semibold text-on-sky dark:text-on-sky-dark"
            : "text-black dark:text-white"
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

type Props = {
  designLayout: ResumeLayout;
  onChange: (next: ResumeLayout) => void;
  saveStatus: SaveStatus;
  onRetry: () => void;
};

export default function ResumeDesignLayout({
  designLayout,
  onChange,
  saveStatus,
  onRetry,
}: Props) {
  const dark = useColorScheme() === "dark";

  const {
    template,
    fontFamily,
    fontSize,
    spacing,
    skillsLayout,
    resumeSections,
  } = designLayout;

  // Always send the whole layout: the server replaces it as one object
  const set = <K extends keyof ResumeLayout>(key: K, value: ResumeLayout[K]) =>
    onChange({ ...designLayout, [key]: value });

  // Update by key, not index: rows change position when dragged
  const updateSection = (key: string, patch: Partial<Section>) =>
    set(
      "resumeSections",
      resumeSections.map((s) => (s.key === key ? { ...s, ...patch } : s)),
    );

  // How one draggable row looks. It has its own background so it covers the rows it's dragged over.
  const renderSection: SortableGridRenderItem<Section> = useCallback(
    ({ item: section, index }) => (
      <View className="bg-white dark:bg-[#1C1C1E]">
        <View className="min-h-[52px] flex-row items-center gap-3.5 px-1">
          <Ionicons
            name="reorder-three"
            size={22}
            color={dark ? "#98989F" : "#6D6D72"}
          />

          <TextInput
            value={section.label}
            onChangeText={(t) => updateSection(section.key, { label: t })}
            onBlur={() => {
              const cleaned =
                section.label.trim() || defaultSectionLabel(section.key);
              if (cleaned !== section.label)
                updateSection(section.key, { label: cleaned });
            }}
            accessibilityLabel="Section title"
            placeholder="Section title"
            placeholderTextColor="#8E8E93"
            style={{
              flex: 1,
              fontSize: 15,
              paddingVertical: 6,
              color: dark ? "#FFFFFF" : "#000000",
              opacity: section.visible ? 1 : 0.5,
            }}
          />

          <Pressable
            onPress={() =>
              updateSection(section.key, { visible: !section.visible })
            }
            hitSlop={4}
            accessibilityRole="switch"
            accessibilityState={{ checked: section.visible }}
            accessibilityLabel={`Show ${section.label}`}
            className="h-11 justify-center"
          >
            <Text
              className={`text-xs ${
                section.visible
                  ? "font-semibold text-mint-ink dark:text-mint-ink-dark"
                  : "text-[#6D6D72] dark:text-[#98989F]"
              }`}
            >
              {section.visible ? "Visible" : "Hidden"}
            </Text>
          </Pressable>
        </View>
        {index < resumeSections.length - 1 && (
          <View className="mx-1 h-px bg-[#E5E5EA] dark:bg-[#38383A]" />
        )}
      </View>
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [designLayout, dark],
  );

  return (
    <View className="flex-1">
      <ScrollView
        automaticallyAdjustKeyboardInsets // iOS: scrolls the field you tap above the keyboard
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-6 px-4 pb-10 pt-2"
      >
        <View className="gap-2.5 rounded-xl bg-white p-4 dark:bg-[#1C1C1E]">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-black dark:text-white">Template</Text>
            <SaveIndicator status={saveStatus} onRetry={onRetry} />
          </View>
          <View className="flex-row gap-2.5">
            {TEMPLATES.map((t) => {
              const selected = template === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => set("template", t)}
                  accessibilityRole="button"
                  accessibilityLabel={`${t} template`}
                  accessibilityState={{ selected }}
                  className={`flex-1 overflow-hidden rounded-md border-2 bg-[#F2F2F7] dark:bg-[#2C2C2E] ${
                    selected
                      ? "border-sky dark:border-sky-dark"
                      : "border-transparent"
                  }`}
                >
                  <View
                    className="w-full bg-white"
                    style={{ aspectRatio: 4 / 5 }}
                  >
                    <Image
                      source={TEMPLATE_THUMNAILS[t]}
                      style={{ width: "100%", height: "100%" }}
                      resizeMode="cover"
                    />
                  </View>
                  <Text
                    className={`py-1.5 text-center text-xs ${
                      selected
                        ? "font-semibold text-sky dark:text-sky-dark"
                        : "text-black dark:text-white"
                    }`}
                  >
                    {t}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="gap-2">
          <View className="overflow-hidden rounded-xl bg-white dark:bg-[#1C1C1E]">
            <FontPicker
              value={fontFamily}
              onChange={(f) => set("fontFamily", f)}
            />
            <Divider />
            <OptionRow label="Size">
              <View className="flex-row gap-1.5">
                {FONT_SIZES.map((o) => (
                  <Chip
                    key={o}
                    label={o}
                    selected={fontSize === o}
                    onPress={() => set("fontSize", o)}
                  />
                ))}
              </View>
            </OptionRow>
            <Divider />
            <OptionRow label="Spacing">
              <View className="flex-row gap-1.5">
                {SPACING.map((o) => (
                  <Chip
                    key={o}
                    label={o}
                    selected={spacing === o}
                    onPress={() => set("spacing", o)}
                  />
                ))}
              </View>
            </OptionRow>
            <Divider />
            <OptionRow label="Skills">
              <View className="flex-row gap-1.5">
                <Chip
                  label="Grouped"
                  selected={skillsLayout === "categorized"}
                  onPress={() => set("skillsLayout", "categorized")}
                />
                <Chip
                  label="List"
                  selected={skillsLayout === "list"}
                  onPress={() => set("skillsLayout", "list")}
                />
              </View>
            </OptionRow>
          </View>
          <Note>
            Template, font, size and spacing show in the PDF and on the website. The resume in the app doesn&apos;t change for them.
          </Note>
        </View>

        <View className="gap-2">
          <View className="rounded-xl bg-white px-4 py-2 dark:bg-[#1C1C1E]">
            <Sortable.Grid
              columns={1}
              rowGap={0}
              data={resumeSections}
              keyExtractor={(s) => s.key}
              renderItem={renderSection}
              onDragEnd={({ data }) => set("resumeSections", data)}
            />
          </View>
          <Note>
            Drag a section to reorder it. Tap Visible or Hidden to show or hide it.
          </Note>
        </View>
      </ScrollView>
      <EdgeFade />
    </View>
  );
}
