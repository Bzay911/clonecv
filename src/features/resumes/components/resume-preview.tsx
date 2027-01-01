import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import {
  Modal,
  Pressable,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ResumableZoom } from "react-native-zoom-toolkit";

import { Text } from "@/components/ui/text";
import type { ResumeContent, ResumeLayout } from "../types/types";
import DownloadButton from "./download-button";
import ResumePage, { PAGE_WIDTH } from "./resume-page";

// The page starts clear of the floating buttons, with the same gap below so it stays centred.
const BUTTONS_HEIGHT = 68;

// See-through circle behind each floating button
const CIRCLE =
  "h-11 w-11 items-center justify-center rounded-full bg-white/80 dark:bg-[#3A3A3C]/80";
const CIRCLE_SHADOW = { boxShadow: "0 2px 12px rgba(0, 0, 0, 0.12)" };

type ResumePreviewProps = {
  visible: boolean;
  onClose: () => void;
  content: ResumeContent;
  layout: ResumeLayout;
  downloading: boolean;
  onDownload: () => void;
};

/** The whole resume in a pop-up, with pinch to zoom. Android only: iPhone opens the PDF instead. */
export default function ResumePreview({
  visible,
  onClose,
  content,
  layout,
  downloading,
  onDownload,
}: ResumePreviewProps) {
  const dark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [space, setSpace] = useState<number>(); // height left for the page

  return (
    <Modal
      visible={visible}
      onRequestClose={onClose}
      animationType="slide"
      // Let it reach the edges like the rest of the app.
      statusBarTranslucent
      navigationBarTranslucent
    >
      {/* Gestures need their own root inside a Modal. */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View
          className="flex-1 bg-[#F2F2F7] dark:bg-[#1C1C1E]"
          style={{
            paddingTop: insets.top,
            paddingBottom: Math.max(insets.bottom, 12),
          }}
        >
          <View
            className="flex-1 overflow-hidden"
            onLayout={(e) => setSpace(e.nativeEvent.layout.height)}
          >
            {/* Long resumes start out smaller, so let people zoom past full size. */}
            <ResumableZoom
              maxScale={(1.5 * PAGE_WIDTH) / (width - 32)}
              style={{ flex: 1 }}
            >
              <ResumePage
                content={content}
                layout={layout}
                maxHeight={space && space - 2 * BUTTONS_HEIGHT}
              />
            </ResumableZoom>

            {/* Float over the page, so it can use the whole screen when you zoom in. */}
            <View
              pointerEvents="box-none"
              className="absolute inset-x-0 top-0 flex-row justify-between p-4"
            >
              <View style={CIRCLE_SHADOW} className={CIRCLE}>
                <Pressable
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  hitSlop={4}
                  className="h-10 w-10 items-center justify-center"
                >
                  <Ionicons
                    name="close"
                    size={24}
                    color={dark ? "#FFFFFF" : "#000000"}
                  />
                </Pressable>
              </View>
              <View style={CIRCLE_SHADOW} className={CIRCLE}>
                <DownloadButton busy={downloading} onPress={onDownload} />
              </View>
            </View>
          </View>

          <Text className="pt-3 text-center text-xs text-[#6D6D72] dark:text-[#98989F]">
            Pinch to zoom in.
          </Text>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}
