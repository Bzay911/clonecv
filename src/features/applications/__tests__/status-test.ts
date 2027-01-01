import { getFitLabel } from "../lib/get-fit-label";
import { getStatusBadge } from "../lib/get-status-badge";
import { isGenerating } from "../lib/is-generating";
import { selectOption } from "../lib/select-option";
import type { ApplicationStatus } from "../types/types";

test.each([
  [100, "Strong match"],
  [80, "Strong match"],
  [79, "Good match"],
  [60, "Good match"],
  [59, "Partial match"],
  [40, "Partial match"],
  [39, "Some overlap"],
  [0, "Some overlap"],
])("a fit score of %i says %s", (score, label) => {
  expect(getFitLabel(score)).toBe(label);
});

test("there's no fit label before the score arrives", () => {
  expect(getFitLabel(undefined)).toBeNull();
});

test.each<[ApplicationStatus, string, boolean]>([
  ["processing", "Reading job ad", true],
  ["generating_resume", "Writing resume", true],
  ["generating_cover_letter", "Writing cover letter", true],
  ["scoring", "Scoring fit", true],
  ["awaiting_response", "Needs answers", false],
  ["failed", "Failed", false],
  ["ready", "Ready", false],
])("%s shows as %s", (status, label, working) => {
  expect(getStatusBadge({ status, fitInsights: null }).label).toBe(label);
  expect(isGenerating(status)).toBe(working);
});

test("a finished application shows its score, even when it's 0", () => {
  const badge = (fitScore: number) =>
    getStatusBadge({ status: "ready", fitInsights: { fitScore } });

  expect(badge(82)).toEqual({ label: "82 · Strong match", tone: "mint" });
  expect(badge(0)).toEqual({ label: "0 · Some overlap", tone: "sky" });
});

test("single-choice answers replace the last one", () => {
  expect(selectOption({ q1: ["Yes"] }, "q1", "No", false)).toEqual({ q1: ["No"] });
});

test("multiple-choice answers switch on and off, leaving other questions alone", () => {
  const first = selectOption({ q2: ["Kept"] }, "q1", "React", true);
  const both = selectOption(first, "q1", "Swift", true);

  expect(both).toEqual({ q1: ["React", "Swift"], q2: ["Kept"] });
  expect(selectOption(both, "q1", "React", true)).toEqual({ q1: ["Swift"], q2: ["Kept"] });
});
