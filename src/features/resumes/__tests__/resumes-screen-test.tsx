import { screen, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";
import { ActionSheetIOS, Alert } from "react-native";

import { fakeServer, requests, serverError } from "@/test/fake-server";
import { renderScreen } from "@/test/render-screen";
import ResumesScreen from "../screens/resumes-screen";

const resume = { id: "r1", resumeName: "My resume", updatedAt: "2026-12-20T00:00:00Z" };

/** Opens the "..." menu on the resume and picks an option. */
async function pick(user: { press: (e: any) => Promise<void> }, option: "Rename" | "Delete") {
  const menu = jest
    .spyOn(ActionSheetIOS, "showActionSheetWithOptions")
    .mockImplementation(({ options }, choose) => choose(options.indexOf(option)));
  await user.press(await screen.findByLabelText("Options for My resume"));
  menu.mockRestore();
}

test("with no resumes, shows how to start", async () => {
  fakeServer({ "GET /resumes": [] });
  await renderScreen(<ResumesScreen />);

  expect(await screen.findByText("Build your first resume")).toBeOnTheScreen();
});

test("an error isn't mistaken for having no resumes", async () => {
  fakeServer({ "GET /resumes": serverError("Something broke.", 500) });
  await renderScreen(<ResumesScreen />);

  expect(await screen.findByText("Something broke.")).toBeOnTheScreen();
  expect(screen.queryByText("Build your first resume")).toBeNull();
});

test("creating a resume opens it", async () => {
  fakeServer({ "GET /resumes": [resume], "POST /resumes": { id: "r2" } });
  const { user } = await renderScreen(<ResumesScreen />);
  await user.press(await screen.findByText("Resume"));
  await user.type(screen.getByPlaceholderText("Resume name"), "  Design jobs ");
  await user.press(screen.getByText("Create"));

  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/resume/r2"));
  expect(JSON.stringify(requests.find(({ route }) => route === "POST /resumes")?.body)).toContain(
    '"Design jobs"',
  );
});

test("a resume needs a name", async () => {
  fakeServer({ "GET /resumes": [resume] });
  const { user } = await renderScreen(<ResumesScreen />);
  await user.press(await screen.findByText("Resume"));
  await user.type(screen.getByPlaceholderText("Resume name"), "   ");
  await user.press(screen.getByText("Create"));

  expect(requests.map(({ route }) => route)).toEqual(["GET /resumes"]);
});

test("renaming starts from the current name", async () => {
  fakeServer({ "GET /resumes": [resume] });
  const { user } = await renderScreen(<ResumesScreen />);
  await pick(user, "Rename");

  expect(await screen.findByText("Rename resume")).toBeOnTheScreen();
  expect(screen.getByPlaceholderText("Resume name")).toHaveDisplayValue("My resume");
});

test("deleting asks first, and only deletes after Delete is tapped", async () => {
  fakeServer({ "GET /resumes": [resume], "DELETE /resumes/r1": null });
  const { user } = await renderScreen(<ResumesScreen />);
  await pick(user, "Delete");

  const [title, , buttons] = jest.mocked(Alert.alert).mock.calls[0];
  expect(title).toBe('Delete "My resume"?');
  expect(requests.map(({ route }) => route)).not.toContain("DELETE /resumes/r1");

  buttons?.find(({ text }) => text === "Delete")?.onPress?.();
  await waitFor(() => expect(requests.map(({ route }) => route)).toContain("DELETE /resumes/r1"));
});
