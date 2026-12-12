export function getFitLabel(score: number | undefined): string | null {
  if (score === undefined) return null;
  if (score >= 80) return "Strong match";
  if (score >= 60) return "Good match";
  if (score >= 40) return "Partial match";
  return "Some overlap";
}
