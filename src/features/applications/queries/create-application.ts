import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { applicationKeys } from "./keys";

// POST /api/v1/applications → { id } of the new application
export function createApplication(jobAd: string) {
  return api<{ id: string }>("/applications", "POST", { jobAd });
}

export function useCreateApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createApplication,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
  });
}
