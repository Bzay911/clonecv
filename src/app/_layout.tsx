import "@/global.css";

import { AlbertSans_400Regular } from "@expo-google-fonts/albert-sans/400Regular";
import { AlbertSans_500Medium } from "@expo-google-fonts/albert-sans/500Medium";
import { AlbertSans_600SemiBold } from "@expo-google-fonts/albert-sans/600SemiBold";
import { AlbertSans_700Bold } from "@expo-google-fonts/albert-sans/700Bold";
import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useEffect } from "react";
import { useColorScheme } from "react-native";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { AppFont } from "@/constants/theme";
import { authClient } from "@/lib/auth-client";
import { queryClient } from "@/lib/query-client";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { data: session, isPending } = authClient.useSession();
  const [fontLoaded, fontError] = useFonts([
    {
      fontFamily: AppFont,
      fontDefinitions: [
        { path: AlbertSans_400Regular, weight: 400 },
        { path: AlbertSans_500Medium, weight: 500 },
        { path: AlbertSans_600SemiBold, weight: 600 },
        { path: AlbertSans_700Bold, weight: 700 },
      ],
    },
  ]);

  // Forget the previous user's data on logout.
  useEffect(() => {
    if (!isPending && !session) queryClient.clear();
  }, [isPending, session]);

  // Keep the native splash up until we know whether a session exists (cached in SecureStore).
  if (isPending) return null;
  // Same for the font. If it can't load, carry on with the phone's own.
  if (!fontLoaded && !fontError) return null;

  const isLoggedIn = !!session;

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider
          value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
          <AnimatedSplashOverlay />
          {/* Screens draw their own headers; the account tab has its own Stack for its large title. */}
          <Stack
            screenOptions={{
              headerShown: false,
              headerTitleStyle: { fontFamily: AppFont, fontWeight: "600" },
            }}
          >
            <Stack.Protected guard={isLoggedIn}>
              <Stack.Screen name="(protected)" />
              {/* Outside the tabs so it covers the tab bar. */}
              <Stack.Screen
                name="resume/[id]"
                options={{
                  headerShown: true,
                        // headerTransparent: false,
                  title: "Resume",
                  headerBackButtonDisplayMode: "minimal",
                }}
              />
              <Stack.Screen
                name="application/[id]"
                options={{
                  headerShown: true,
                  // headerTransparent: false,
                  title: "Application",
                  headerBackButtonDisplayMode: "minimal",
                }}
              />
              <Stack.Screen
                name="profile"
                options={{
                  presentation: "modal",
                  headerShown: true,
                  headerShadowVisible: false,
                  title: "Profile",
                }}
              />
            </Stack.Protected>

            <Stack.Protected guard={!isLoggedIn}>
              <Stack.Screen name="login" />
              <Stack.Screen name="verify" />
            </Stack.Protected>
          </Stack>
        </ThemeProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
