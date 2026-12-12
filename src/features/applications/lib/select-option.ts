export function selectOption(
  previous: Record<string, string[]>,
  questionId: string,
  option: string,
  multiple: boolean,
): Record<string, string[]> {
  let selected = [option];

  if (multiple) {
    const current = previous[questionId] ?? [];
    selected = current.includes(option)
      ? current.filter((value) => value !== option)
      : [...current, option];
  }

  return { ...previous, [questionId]: selected };
}
