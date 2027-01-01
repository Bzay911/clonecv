import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, useColorScheme, View } from 'react-native';

import { Text } from '@/components/ui/text';

type RowProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  /** Grey text on the right. */
  value?: string | number;
  chevron?: boolean;
  /** Red, for actions that can't be undone. */
  destructive?: boolean;
  onPress?: () => void;
};

/** One line in a Card: icon, title, and optionally a value and an arrow. */
export default function Row({ icon, title, value, chevron, destructive, onPress }: RowProps) {
  const dark = useColorScheme() === 'dark';
  const plain = dark ? '#FFFFFF' : '#000000';
  const red = dark ? '#FF95A6' : '#B3263E';

  const content = (
    <>
      <Ionicons name={icon} size={22} color={destructive ? red : plain} accessible={false} />
      <Text
        className={`text-sm ${destructive ? 'text-rose-ink dark:text-rose-ink-dark' : 'text-black dark:text-white'}`}>
        {title}
      </Text>
      <Text className="min-w-0 flex-1 text-right text-sm text-[#8E8E93]">{value}</Text>
      {chevron && (
        <Ionicons name="chevron-forward" size={18} color="#8E8E93" accessible={false} />
      )}
    </>
  );

  const layout = 'min-h-[52px] flex-row items-center gap-3.5 px-5 py-3';

  // Only rows that do something react to a press.
  if (!onPress) return <View className={layout}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={`${layout} active:bg-[#E5E5EA] dark:active:bg-[#2C2C2E]`}>
      {content}
    </Pressable>
  );
}
