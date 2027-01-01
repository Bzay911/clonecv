import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack } from 'expo-router';
import { Alert, Pressable, ScrollView, useColorScheme } from 'react-native';

import { AppFont } from '@/constants/theme';
import { useCareerProfile, useDeleteAccount, useMe } from '@/features/account/queries';
import { authClient } from '@/lib/auth-client';

import Card from '../components/card';
import Row from '../components/row';

const monthFormat = new Intl.DateTimeFormat('en-AU', { month: 'long', year: 'numeric' });

/** Slides up from the profile card on the Account screen. */
export default function ProfileScreen() {
  const dark = useColorScheme() === 'dark';
  const text = dark ? '#FFFFFF' : '#000000';
  const { data: session } = authClient.useSession();
  const { data: me } = useMe();
  const user = me?.user ?? session?.user;
  const { data: careerProfile, isPending: nameLoading } = useCareerProfile();
  // The name from their resume is the most complete one, so use it first.
  const fullName =
    careerProfile?.content.basics?.fullName?.trim() || user?.name || user?.email?.split('@')[0];
  const deleteAccount = useDeleteAccount();

  const confirmDelete = () =>
    Alert.alert(
      'Delete your account?',
      "This permanently deletes your profile, resumes, applications and cover letters. This can't be undone.",
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete account',
          style: 'destructive',
          onPress: () =>
            deleteAccount.mutate(undefined, {
              onError: (e) => Alert.alert("Couldn't delete your account", e.message),
            }),
        },
      ],
    );

  return (
    <>
      <Stack.Screen
        options={{
          headerStyle: { backgroundColor: dark ? '#000000' : '#F2F2F7' },
          headerTitleStyle: { color: text, fontFamily: AppFont, fontWeight: '600' },
          headerLeft: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={() => router.back()}
              hitSlop={8}
              className="h-9 w-9 items-center justify-center">
              <Ionicons name="close" size={24} color={text} />
            </Pressable>
          ),
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1 bg-[#F2F2F7] dark:bg-black"
        contentContainerClassName="gap-6 px-4 pb-10 pt-3">
        <Card>
          <Row icon="person-outline" title="Full name" value={nameLoading ? '–' : fullName} />
          <Row icon="mail-outline" title="Email" value={user?.email} />
          <Row
            icon="calendar-outline"
            title="Member since"
            value={user ? monthFormat.format(new Date(user.createdAt)) : '–'}
          />
        </Card>

        <Card>
          <Row
            icon="trash-outline"
            title="Delete account"
            destructive
            value={deleteAccount.isPending ? 'Deleting…' : undefined}
            onPress={deleteAccount.isPending ? undefined : confirmDelete}
          />
        </Card>
      </ScrollView>
    </>
  );
}
