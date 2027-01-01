import { Alert } from "react-native";

import { requests } from "./fake-server";

// Runs before every test file. Replaces the things that only exist on a real phone.

jest.mock("@/global.css", () => ({}));
jest.mock("react-native-worklets", () => jest.requireActual("react-native-worklets/src/mock"));

jest.mock("@/lib/auth-client", () => {
  const user = {
    id: "u1",
    name: "Maya Lee",
    email: "maya@example.com",
    image: null,
    createdAt: "2026-03-10T00:00:00Z",
  };
  return {
    authClient: {
      useSession: () => ({ data: { user }, isPending: false }),
      getCookie: async () => "",
      signOut: jest.fn(async () => {}),
      deleteUser: jest.fn(async () => ({ error: null })),
      emailOtp: { sendVerificationOtp: jest.fn(async () => ({ error: null })) },
      signIn: { emailOtp: jest.fn(async () => ({ error: null })) },
    },
  };
});

jest.mock("expo-router", () => {
  const { useEffect } = jest.requireActual("react");
  return {
    router: { push: jest.fn(), back: jest.fn(), navigate: jest.fn() },
    Link: ({ children }: { children: React.ReactNode }) => children,
    useIsFocused: () => true,
    useFocusEffect: (effect: () => void) => useEffect(effect, [effect]),
    // Draws the header buttons, so tests can press them.
    Stack: {
      Screen: ({ options }: { options?: Record<string, any> }) => (
        <>
          {options?.headerLeft?.({})}
          {options?.headerRight?.({})}
        </>
      ),
    },
  };
});

jest.mock("expo-router/react-navigation", () => ({ useHeaderHeight: () => 100 }));

beforeEach(() => {
  jest.clearAllMocks();
  requests.length = 0;
  jest.spyOn(Alert, "alert").mockImplementation(() => {});
  // No test may use the real server. Call fakeServer() to give answers.
  globalThis.fetch = jest.fn(async () => {
    throw new Error("Tests can't use the internet");
  });
});
