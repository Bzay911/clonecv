import { screen, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";

import { fakeServer, serverError } from "@/test/fake-server";
import { renderScreen } from "@/test/render-screen";
import ApplicationsScreen from "../screens/applications-screen";

const application = {
  id: "a1",
  title: "",
  jobTitle: "Product Designer",
  company: "Acme",
  location: "",
  status: "ready",
  fitInsights: null,
  createdAt: "2026-12-20T00:00:00Z",
};

test("with no applications, shows how to start", async () => {
  fakeServer({ "GET /applications": [] });
  await renderScreen(<ApplicationsScreen />);

  expect(await screen.findByText("Start your first application")).toBeOnTheScreen();
});

test("lists applications, leaving out a missing location", async () => {
  fakeServer({ "GET /applications": [application] });
  await renderScreen(<ApplicationsScreen />);

  expect(await screen.findByText("Product Designer")).toBeOnTheScreen();
  expect(screen.getByText("Acme")).toBeOnTheScreen();
});

test("a new application opens once the server has made it", async () => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  fakeServer({ "GET /applications": [application], "POST /applications": { id: "a2" } });
  const { user } = await renderScreen(<ApplicationsScreen />);
  await user.press(await screen.findByText("Application"));
  await user.type(screen.getByLabelText("Job description"), "Barista at Acme");
  await user.press(screen.getByRole("button", { name: "Generate" }));

  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/application/a2"));
});

test("keeps the job ad when the server says no", async () => {
  fakeServer({
    "GET /applications": [application],
    "POST /applications": serverError("That doesn't look like a job ad."),
  });
  const { user } = await renderScreen(<ApplicationsScreen />);
  await user.press(await screen.findByText("Application"));
  await user.type(screen.getByLabelText("Job description"), "hello");
  await user.press(screen.getByRole("button", { name: "Generate" }));

  expect(await screen.findByText("That doesn't look like a job ad.")).toBeOnTheScreen();
  expect(screen.getByLabelText("Job description")).toHaveDisplayValue("hello");
});
