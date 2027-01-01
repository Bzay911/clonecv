import { cleanContent } from "../lib/clean-content";
import { cleanLayout } from "../lib/clean-layout";

test("removes blank lines and extra spaces before saving", () => {
  const cleaned = cleanContent({
    experiences: [{ role: "Designer", highlights: [" Led a team ", "", "   "] }],
    skills: [{ name: " Figma " }, { name: "  " }],
    customSections: [{ id: "c1", title: "  ", highlights: ["Won an award ", ""] }],
  });

  expect(cleaned).toEqual({
    experiences: [{ role: "Designer", highlights: ["Led a team"] }],
    skills: [{ name: "Figma" }],
    customSections: [{ id: "c1", title: "Untitled section", highlights: ["Won an award"] }],
  });
});

test("doesn't change what's on screen", () => {
  const draft = { skills: [{ name: " Figma " }, { name: "" }] };
  cleanContent(draft);

  expect(draft).toEqual({ skills: [{ name: " Figma " }, { name: "" }] });
});

test("leaves out sections the resume doesn't have", () => {
  expect(cleanContent({ basics: { fullName: "Maya" } })).toEqual({ basics: { fullName: "Maya" } });
});

test("gives a section its usual name back when its title is cleared", () => {
  const layout = {
    template: "Classic",
    fontFamily: "Inter",
    fontSize: "Medium",
    spacing: "Normal",
    skillsLayout: "list",
    resumeSections: [
      { key: "basics", label: "  ", visible: true },
      { key: "c1", label: "", visible: false },
      { key: "skills", label: " Tools ", visible: true },
    ],
  };

  expect(cleanLayout(layout).resumeSections).toEqual([
    { key: "basics", label: "Summary", visible: true },
    { key: "c1", label: "Untitled section", visible: false },
    { key: "skills", label: "Tools", visible: true },
  ]);
});
