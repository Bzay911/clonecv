import { useEffect, useState } from "react";
import { Keyboard, Platform } from "react-native";

// iOS tells us before the keyboard moves, Android only after.
const SHOW = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
const HIDE = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

export function useKeyboardOpen() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener(SHOW, () => setOpen(true));
    const hide = Keyboard.addListener(HIDE, () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return open;
}
