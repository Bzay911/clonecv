import { GlassView, isGlassEffectAPIAvailable } from "expo-glass-effect";
import type { ReactNode } from "react";
import { View } from "react-native";

// Real glass needs iOS 26. Everything else gets a see-through circle.
const HAS_GLASS = isGlassEffectAPIAvailable();

/** Round glass behind an icon button that floats over other content. */
export default function GlassCircle({ children }: { children: ReactNode }) {
  if (HAS_GLASS)
    return (
      <GlassView
        isInteractive
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </GlassView>
    );

  return (
    <View
      style={{ boxShadow: "0 2px 12px rgba(0, 0, 0, 0.12)" }}
      className="h-11 w-11 items-center justify-center rounded-full bg-white/80 dark:bg-[#3A3A3C]/80"
    >
      {children}
    </View>
  );
}
