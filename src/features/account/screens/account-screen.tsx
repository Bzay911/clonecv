import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { useCounts, useMe } from '@/features/account/queries';
import { authClient } from '@/lib/auth-client';

import Card from '../components/card';
import Row from '../components/row';

export default function AccountScreen() {
  const { data: session } = authClient.useSession();
  const { data: me } = useMe();
  const counts = useCounts();

  // Use the server's copy, fall back to the session so the name shows instantly
  const user = me?.user ?? session?.user;
  const displayName = user?.name || user?.email?.split('@')[0] || 'Your account';
  const planLabel = me?.subscription?.plan === 'pro' ? 'Pro plan' : 'Free plan';

  const confirmLogout = () =>
    Alert.alert('Log out?', 'You will need to sign in again to access your account.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => authClient.signOut() },
    ]);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      className="flex-1 bg-[#F2F2F7] dark:bg-black"
      contentContainerClassName="gap-6 px-4 pb-10 pt-3">
      <Card>
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Opens your profile"
          onPress={() => router.push('/profile')}
          className="flex-row items-center gap-3.5 px-5 py-3.5 active:bg-[#E5E5EA] dark:active:bg-[#2C2C2E]">
          {user?.image ? (
            <Image
              source={user.image}
              style={{ width: 40, height: 40, borderRadius: 20 }}
              accessible={false}
            />
          ) : (
            <View className="h-10 w-10 items-center justify-center rounded-full bg-[#E5E5EA] dark:bg-[#2C2C2E]">
              <Text className="text-xs font-semibold text-black dark:text-white">
                {displayName[0].toUpperCase()}
              </Text>
            </View>
          )}
          <View className="min-w-0 flex-1">
            <Text className="text-sm text-black dark:text-white" numberOfLines={1}>
              {displayName}
            </Text>
            <Text className="text-xs text-[#8E8E93]" numberOfLines={1}>
              {user?.email}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#8E8E93" accessible={false} />
        </Pressable>
      </Card>

      <View className="gap-2">
        <Card>
          <Row
            icon="briefcase-outline"
            title="Applications"
            value={counts.applications ?? '–'}
            chevron
            onPress={() => router.navigate('/applications')}
          />
          <Row
            icon="document-text-outline"
            title="Resumes"
            value={counts.resumes ?? '–'}
            chevron
            onPress={() => router.navigate('/resumes')}
          />
          <Row icon="mail-outline" title="Cover letters" value={counts.coverLetters ?? '–'} />
        </Card>
        <Text className="px-5 text-xs text-[#6D6D72] dark:text-[#8E8E93]">
          All cover letters live inside their application.
        </Text>
      </View>

      <Card>
        <Row icon="diamond-outline" title="Plan" value={planLabel} />
      </Card>

      <Card>
        <Row icon="shield-checkmark-outline" title="Privacy Policy" chevron />
        <Row icon="reader-outline" title="Terms of Service" chevron />
      </Card>

      <Card>
        <Row icon="log-out-outline" title="Log out" onPress={confirmLogout} />
      </Card>
    </ScrollView>
  );
}
