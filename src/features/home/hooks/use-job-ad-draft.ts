import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useState } from "react";

import { useCreateApplication } from "@/features/applications/queries/create-application";

/** The job ad being written on Home: its text, plus pasting, clearing and submitting it. */
export function useJobAdDraft() {
  const [text, setText] = useState("");
  // Keeps the composer open under the "next step" card, even before there's any text.
  const [isOpen, setIsOpen] = useState(false);
  const [pasteFailed, setPasteFailed] = useState(false);
  const createApplication = useCreateApplication();
  const jobAd = text.trim();

  function changeText(value: string) {
    setText(value);
    setPasteFailed(false);
    if (createApplication.error) createApplication.reset();
  }

  async function paste() {
    setIsOpen(true);
    // An empty clipboard and a declined iOS paste prompt both give us "".
    const pasted = await Clipboard.getStringAsync().catch(() => "");
    if (pasted.trim()) changeText(pasted);
    else setPasteFailed(true);
  }

  function clear() {
    changeText("");
    setIsOpen(false);
  }

  function submit() {
    if (!jobAd || createApplication.isPending) return;

    createApplication.mutate(jobAd, {
      onSuccess: ({ id }) => {
        clear();
        router.push(`/application/${id}`);
      },
    });
  }

  return {
    text,
    hasText: !!jobAd,
    isOpen: isOpen || !!text,
    isPending: createApplication.isPending,
    error: pasteFailed
      ? "Nothing to paste. Copy a job ad first, then try again."
      : createApplication.error?.message,
    changeText,
    paste,
    clear,
    submit,
  };
}

export type JobAdDraft = ReturnType<typeof useJobAdDraft>;
