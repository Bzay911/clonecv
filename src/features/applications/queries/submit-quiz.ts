import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { ApplicationQuizAnswer } from "../types/types";
import { applicationKeys } from "./keys";

type SubmitQuizInput = {
  id: string;
  answers: ApplicationQuizAnswer[];
};

export function submitQuiz({ id, answers }: SubmitQuizInput) {
  return api<null>(`/applications/${id}/quiz`, "POST", { answers });
}

export function useSubmitQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitQuiz,
    // Refresh the list as well as this application, so Home stops asking for answers
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
  });
}