import { Host, Picker, Text } from "@expo/ui/swift-ui";
import { pickerStyle, tag, tint } from "@expo/ui/swift-ui/modifiers";

import { FONT_FAMILIES } from "./design-constants";
import type { Font, FontPickerProps } from "./font-picker";
import OptionRow from "./option-row";

export default function FontPicker({ value, onChange }: FontPickerProps) {
  return (
    <OptionRow label="Font">
      <Host matchContents>
        <Picker
          modifiers={[pickerStyle("menu"), tint("#8E8E93")]}
          label="Font"
          selection={value}
          onSelectionChange={(selection) => onChange(selection as Font)}
        >
          {FONT_FAMILIES.map((f) => (
            <Text key={f} modifiers={[tag(f)]}>
              {f}
            </Text>
          ))}
        </Picker>
      </Host>
    </OptionRow>
  );
}
