import type { ApplicationStatus } from "../types/types";

/** True while the server is still working, so the status will change without the user doing anything. */
export function isGenerating(status: ApplicationStatus): boolean {
  return (
    status === "processing" ||
    status === "generating_resume" ||
    status === "generating_cover_letter" ||
    status === "scoring"
  );
}
