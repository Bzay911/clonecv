import { act, screen, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";

import { authClient } from "@/lib/auth-client";
import { fakeServer } from "@/test/fake-server";
import { renderScreen } from "@/test/render-screen";
import ProfileScreen from "../screens/profile-screen";

const deleteUser = jest.mocked(authClient.deleteUser);
const user = { name: "Maya", email: "maya@example.com", createdAt: "2026-03-10T00:00:00Z" };
const server = {
  "GET /me": { user, subscription: null },
  "GET /career-profile": { content: { basics: { fullName: "Maya Jane Lee" } } },
};

/** Taps Delete account, then the button with this name in the "are you sure" pop-up. */
async function deleteAccount(answer: "Cancel" | "Delete account") {
  const { user } = await renderScreen(<ProfileScreen />);
  await user.press(await screen.findByText("Delete account"));
  const buttons = jest.mocked(Alert.alert).mock.calls[0][2];
  await act(async () => buttons?.find(({ text }) => text === answer)?.onPress?.());
}

test("shows the full name from their resume", async () => {
  fakeServer(server);
  await renderScreen(<ProfileScreen />);

  expect(await screen.findByText("Maya Jane Lee")).toBeOnTheScreen();
  expect(screen.getByText("March 2026")).toBeOnTheScreen();
});

test("nothing is deleted without saying yes", async () => {
  fakeServer(server);
  await deleteAccount("Cancel");

  expect(deleteUser).not.toHaveBeenCalled();
});

test("deleting the account signs them out", async () => {
  fakeServer(server);
  await deleteAccount("Delete account");

  await waitFor(() => expect(authClient.signOut).toHaveBeenCalledTimes(1));
});

test.each([
  [{ status: 404 }, "Deleting accounts isn't available yet."],
  [{ status: 400, code: "SESSION_EXPIRED" }, /log in again, then delete it/],
])("if it can't be deleted, they stay signed in and see why", async (error, message) => {
  deleteUser.mockResolvedValueOnce({ data: null, error } as any);
  fakeServer(server);
  await deleteAccount("Delete account");

  await waitFor(() => expect(Alert.alert).toHaveBeenCalledTimes(2));
  expect(jest.mocked(Alert.alert).mock.calls[1][1]).toMatch(message);
  expect(authClient.signOut).not.toHaveBeenCalled();
});
