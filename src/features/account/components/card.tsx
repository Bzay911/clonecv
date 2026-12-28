import { Children, Fragment, type ReactNode } from 'react';
import { View } from 'react-native';

/** A rounded box of rows, with a thin line between each one. */
export default function Card({ children }: { children: ReactNode }) {
  return (
    <View className="overflow-hidden rounded-xl bg-white dark:bg-[#1C1C1E]">
      {Children.toArray(children).map((row, i) => (
        <Fragment key={i}>
          {/* Starts under the row's text, not under its icon. */}
          {i > 0 && <View className="ml-14 mr-5 h-px bg-[#E5E5EA] dark:bg-[#38383A]" />}
          {row}
        </Fragment>
      ))}
    </View>
  );
}
