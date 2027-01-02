import type { Ref } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "../theme";
import { RadioMark } from "./radio-mark";
import { WholeWords } from "./text";

const INSET = 92; // screen, box, and circle

export function RadioGroup<T extends string>({
  legend,
  legendRef,
  options,
  value,
  onChange,
}: {
  legend: string;
  legendRef?: Ref<View>;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { ink, card, line, link } = useTheme();

  return (
    <View role="radiogroup" aria-label={legend} style={styles.group}>
      <WholeWords
        ref={legendRef}
        inset={32}
        role="heading"
        style={[styles.legend, { color: ink }]}
      >
        {legend}
      </WholeWords>
      {options.map((option) => {
        const isChecked = option.value === value;
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={isChecked}
            onPress={() => onChange(option.value)}
            style={[styles.option, { backgroundColor: card, borderColor: isChecked ? link : line }]}
          >
            <RadioMark checked={isChecked} />
            <WholeWords
              inset={INSET}
              style={[styles.label, isChecked && styles.checked, { color: ink }]}
            >
              {option.label}
            </WholeWords>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  legend: { marginBottom: 4, fontSize: 18, lineHeight: 26, fontWeight: "700" },
  option: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 2,
    borderRadius: 12,
  },
  label: { flex: 1, fontSize: 16, lineHeight: 24 },
  checked: { fontWeight: "700" },
});
