import { screen, waitFor } from "@testing-library/react-native";
import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";

import { fakeServer, goOffline, requests, serverError } from "@/test/fake-server";
import { renderScreen } from "@/test/render-screen";
import HomeScreen from "../screens/home-screen";

jest.mock("expo-clipboard", () => ({ getStringAsync: jest.fn(async () => "") }));

const me = { user: { name: "Maya Lee", email: "maya@example.com" }, subscription: null };
const application = (id: string, status: string, createdAt: string) => ({
  id,
  title: "",
  jobTitle: `Job ${id}`,
  company: "Acme",
  location: "Sydney",
  status,
  fitInsights: null,
  createdAt,
});

test("a new user sees how it works", async () => {
  fakeServer({ "GET /me": me, "GET /applications": [] });
  await renderScreen(<HomeScreen />);

  expect(await screen.findByText("Answer a few quick questions")).toBeOnTheScreen();
  expect(screen.getByText("Hi Maya")).toBeOnTheScreen();
  expect(screen.getByRole("button", { name: /Paste job ad/ })).toBeOnTheScreen();
});

test("an application waiting for answers becomes the next step", async () => {
  fakeServer({
    "GET /me": me,
    "GET /applications": [
      application("old", "ready", "2026-12-01T00:00:00Z"),
      application("waiting", "awaiting_response", "2026-12-20T00:00:00Z"),
    ],
  });
  await renderScreen(<HomeScreen />);

  expect(await screen.findByText("Your next step")).toBeOnTheScreen();
  expect(screen.getAllByText("Job waiting")).toHaveLength(1); // not repeated in the recent list
  expect(screen.getByText("Job old")).toBeOnTheScreen();
  expect(screen.queryByText("Answer a few quick questions")).toBeNull();
});

test("shows only the 4 newest applications, newest first", async () => {
  fakeServer({
    "GET /me": me,
    "GET /applications": [3, 1, 5, 2, 4].map((day) =>
      application(`${day}`, "ready", `2026-12-0${day}T00:00:00Z`),
    ),
  });
  await renderScreen(<HomeScreen />);

  await screen.findByText("Job 5");
  const shown = screen.getAllByText(/^Job \d$/).map((job) => job.props.children);
  expect(shown).toEqual(["Job 5", "Job 4", "Job 3", "Job 2"]);
});

test("with no internet, says so and can try again", async () => {
  goOffline();
  const { user } = await renderScreen(<HomeScreen />);
  expect(await screen.findByText(/Check your connection/)).toBeOnTheScreen();
  expect(screen.queryByText("Answer a few quick questions")).toBeNull(); // not treated as a new user

  fakeServer({ "GET /me": me, "GET /applications": [] });
  await user.press(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("Answer a few quick questions")).toBeOnTheScreen();
});

test("pasting a job ad and tapping Generate opens the new application", async () => {
  jest.mocked(Clipboard.getStringAsync).mockResolvedValueOnce("  Product Designer at Acme  ");
  fakeServer({ "GET /me": me, "GET /applications": [], "POST /applications": { id: "a9" } });
  const { user } = await renderScreen(<HomeScreen />);

  await user.press(screen.getByRole("button", { name: /Paste job ad/ }));
  await user.press(await screen.findByRole("button", { name: "Generate" }));

  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/application/a9"));
  expect(requests).toContainEqual({
    route: "POST /applications",
    body: { jobAd: "Product Designer at Acme" },
  });
});

test("keeps the job ad when the server says no", async () => {
  fakeServer({
    "GET /me": me,
    "GET /applications": [],
    "POST /applications": serverError("You've used all your free applications."),
  });
  const { user } = await renderScreen(<HomeScreen />);
  await user.type(screen.getByLabelText("Job description"), "Product Designer");
  await user.press(screen.getByRole("button", { name: "Generate" }));

  expect(await screen.findByText("You've used all your free applications.")).toBeOnTheScreen();
  expect(screen.getByLabelText("Job description")).toHaveDisplayValue("Product Designer");
  expect(router.push).not.toHaveBeenCalled();
});

test("says what to do when there's nothing to paste", async () => {
  fakeServer({ "GET /me": me, "GET /applications": [] });
  const { user } = await renderScreen(<HomeScreen />);
  await user.press(screen.getByRole("button", { name: /Paste job ad/ }));

  expect(await screen.findByText(/Nothing to paste/)).toBeOnTheScreen();
});
