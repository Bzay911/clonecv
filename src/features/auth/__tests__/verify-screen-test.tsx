import { act, screen } from "@testing-library/react-native";

import { authClient } from "@/lib/auth-client";
import { renderScreen } from "@/test/render-screen";
import VerifyScreen from "../screens/verify-screen";

const signIn = jest.mocked(authClient.signIn.emailOtp);
const sendCode = jest.mocked(authClient.emailOtp.sendVerificationOtp);

const open = () => renderScreen(<VerifyScreen email="maya@example.com" />);
const codeBox = () => screen.getByPlaceholderText("••••••");

test("signs in by itself once all 6 digits are in", async () => {
  const { user } = await open();
  await user.type(codeBox(), "12345");
  expect(signIn).not.toHaveBeenCalled();

  await user.type(codeBox(), "6");
  expect(signIn.mock.calls).toEqual([[{ email: "maya@example.com", otp: "123456" }]]);
});

test("a wrong code shows an error and clears the box", async () => {
  signIn.mockResolvedValueOnce({ data: null, error: { message: "Invalid OTP" } } as any);
  const { user } = await open();
  await user.type(codeBox(), "000000");

  expect(screen.getByText("Invalid OTP")).toBeOnTheScreen();
  expect(codeBox()).toHaveDisplayValue("");
});

test("says to get a new code after too many wrong ones", async () => {
  signIn.mockResolvedValueOnce({ data: null, error: { code: "TOO_MANY_ATTEMPTS" } } as any);
  const { user } = await open();
  await user.type(codeBox(), "000000");

  expect(screen.getByText("Too many attempts. Request a new code.")).toBeOnTheScreen();
});

test("a new code can only be sent after 30 seconds", async () => {
  jest.useFakeTimers();
  try {
    const { user } = await open();
    await user.press(screen.getByText("Resend code in 30s"));
    expect(sendCode).not.toHaveBeenCalled();

    for (let second = 0; second < 30; second++)
      await act(async () => jest.advanceTimersByTime(1000));
    await user.press(screen.getByText("Resend code"));
    expect(sendCode).toHaveBeenCalledWith({ email: "maya@example.com", type: "sign-in" });
    expect(screen.getByText("Resend code in 30s")).toBeOnTheScreen();
  } finally {
    jest.useRealTimers();
  }
});
