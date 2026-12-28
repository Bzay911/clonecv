import Ionicons from "@expo/vector-icons/Ionicons";
import { ActivityIndicator, Pressable, useColorScheme } from "react-native";

type DownloadButtonProps = {
  busy: boolean;
  onPress: () => void;
};

export default function DownloadButton({ busy, onPress }: DownloadButtonProps) {
  const color = useColorScheme() === "dark" ? "#FFFFFF" : "#000000";

  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityLabel="Download PDF"
      accessibilityState={{ busy, disabled: busy }}
      hitSlop={4}
      className="h-10 w-10 items-center justify-center"
    >
      {busy ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        <Ionicons name="download-outline" size={22} color={color} />
      )}
    </Pressable>
  );
}
