import type { Application } from "../types/types";
import { getFitLabel } from "./get-fit-label";

export type StatusBadge = {
  label: string;
  tone: "sky" | "mint" | "amber" | "rose";
};

/** What an application's badge says in a list. Finished applications show their fit score. */
export function getStatusBadge({
  status,
  fitInsights,
}: Pick<Application, "status" | "fitInsights">): StatusBadge {
  switch (status) {
    case "awaiting_response":
      return { label: "Needs answers", tone: "amber" };
    case "processing":
      return { label: "Reading job ad", tone: "sky" };
    case "generating_resume":
      return { label: "Writing resume", tone: "sky" };
    case "generating_cover_letter":
      return { label: "Writing cover letter", tone: "sky" };
    case "scoring":
      return { label: "Scoring fit", tone: "sky" };
    case "failed":
      return { label: "Failed", tone: "rose" };
    default: {
      const score = fitInsights?.fitScore;
      if (score === undefined) return { label: "Ready", tone: "mint" };
      return {
        label: `${score} · ${getFitLabel(score)}`,
        tone: score >= 80 ? "mint" : "sky",
      };
    }
  }
}
