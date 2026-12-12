import { useQuery } from "@tanstack/react-query";
import { useIsFocused } from "expo-router";

import { api } from "@/lib/api";
import type { ApplicationDetail } from "../types/types";
import { applicationKeys } from "./keys";

export function getApplication(id: string) {
  return api<ApplicationDetail>(`/applications/${id}`);
}

export function useApplication(id: string) {
  const isFocused = useIsFocused();

  return useQuery({
    queryKey: applicationKeys.detail(id),
    queryFn: () => getApplication(id),
    enabled: isFocused && !!id,
    refetchInterval: (query) => {
      const status = query.state.data?.status;

      if (status === "processing" || status === "generating_resume") {
        return 2000;
      }

      return false;
    },
  });
}
