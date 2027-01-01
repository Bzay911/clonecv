import { findCustomSection, syncCustomSectionLayout } from "../lib/custom-section-layout";
import type { ResumeLayout } from "../types/types";

const awards = { id: "a1", title: "Awards", highlights: [] };
const talks = { id: "t1", title: "Talks", highlights: [] };

const layoutWith = (...resumeSections: ResumeLayout["resumeSections"]): ResumeLayout => ({
  template: "Classic",
  fontFamily: "Inter",
  fontSize: "Medium",
  spacing: "Normal",
  skillsLayout: "list",
  resumeSections,
});
const skills = { key: "skills", label: "Skills", visible: true };
const awardsEntry = { key: "a1", label: "Awards", visible: false };

test("a new section goes at the end of the page", () => {
  const layout = syncCustomSectionLayout(layoutWith(skills), [], [awards]);

  expect(layout.resumeSections).toEqual([skills, { key: "a1", label: "Awards", visible: true }]);
});

test("renaming a section keeps its place and whether it's hidden", () => {
  const layout = syncCustomSectionLayout(
    layoutWith(awardsEntry, skills),
    [awards],
    [{ ...awards, title: "Prizes" }],
  );

  expect(layout.resumeSections).toEqual([{ ...awardsEntry, label: "Prizes" }, skills]);
});

test("deleting a section only removes that one", () => {
  const before = layoutWith(awardsEntry, skills, { key: "t1", label: "Talks", visible: true });
  const layout = syncCustomSectionLayout(before, [awards, talks], [talks]);

  expect(layout.resumeSections.map(({ key }) => key)).toEqual(["skills", "t1"]);
});

test("nothing is saved when nothing changed", () => {
  const layout = layoutWith(awardsEntry, skills);

  expect(syncCustomSectionLayout(layout, [awards], [awards])).toBe(layout);
});

test("older resumes that number their sections still work", () => {
  expect(findCustomSection([awards, talks], "custom-1")).toBe(talks);

  const layout = syncCustomSectionLayout(
    layoutWith({ key: "custom-0", label: "Awards", visible: true }),
    [awards],
    [awards],
  );
  expect(layout.resumeSections).toEqual([{ key: "a1", label: "Awards", visible: true }]);
});
