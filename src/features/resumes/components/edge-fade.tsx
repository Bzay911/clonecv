import { useColorScheme, View } from "react-native";

/** Softens the top or bottom edge of content that carries on past it. */
export default function EdgeFade({ edge = "bottom" }: { edge?: "top" | "bottom" }) {
  const rgb = useColorScheme() === "dark" ? "0, 0, 0" : "242, 242, 247";

  return (
    <View
      pointerEvents="none"
      className={`absolute inset-x-0 h-6 ${edge === "top" ? "top-0" : "bottom-0"}`}
      style={{
        experimental_backgroundImage: `linear-gradient(to ${edge}, rgba(${rgb}, 0), rgba(${rgb}, 1))`,
      }}
    />
  );
}
