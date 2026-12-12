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
    onSuccess: (_data, { id }) =>
      queryClient.invalidateQueries({
        queryKey: applicationKeys.detail(id),
        exact: true,
      }),
  });
}