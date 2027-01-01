import { screen } from "@testing-library/react-native";
import { router } from "expo-router";

import { authClient } from "@/lib/auth-client";
import { renderScreen } from "@/test/render-screen";
import LoginScreen from "../screens/login-screen";

const sendCode = jest.mocked(authClient.emailOtp.sendVerificationOtp);

async function login(email: string) {
  const { user } = await renderScreen(<LoginScreen />);
  await user.type(screen.getByPlaceholderText("you@email.com"), email);
  await user.press(screen.getByRole("button", { name: "Continue" }));
}

test("an email that isn't valid never reaches the server", async () => {
  await login("maya@example");

  expect(screen.getByText("Enter a valid email address.")).toBeOnTheScreen();
  expect(sendCode).not.toHaveBeenCalled();
});

test("sends a code to a tidied-up email, then asks for the code", async () => {
  await login("  Maya@Example.com ");

  expect(sendCode).toHaveBeenCalledWith({ email: "maya@example.com", type: "sign-in" });
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/verify",
    params: { email: "maya@example.com" },
  });
});

test("stays here and says why when the code can't be sent", async () => {
  sendCode.mockResolvedValueOnce({ data: null, error: { message: "Too many requests." } } as any);
  await login("maya@example.com");

  expect(screen.getByText("Too many requests.")).toBeOnTheScreen();
  expect(router.push).not.toHaveBeenCalled();
});
