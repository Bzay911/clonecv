import { useEffect, type ReactNode } from "react";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type TabPaneProps = {
  active: boolean;
  children: ReactNode;
};

/**
 * Holds one tab, and fades it in when it's opened. The others are hidden, not removed, so each
 * keeps its scroll position and unsent text.
 * Not <Activity>: it stops NativeWind's dark: and active: styles from updating.
 */
export default function TabPane({ active, children }: TabPaneProps) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.set(active ? withTiming(1, { duration: 180 }) : 0);
  }, [active, opacity]);

  const fade = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View
      collapsable={false}
      style={[{ flex: 1, display: active ? "flex" : "none" }, fade]}
    >
      {children}
    </Animated.View>
  );
}
