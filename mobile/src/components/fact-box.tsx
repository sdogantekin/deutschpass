import { StyleSheet } from "react-native";
import { useTheme } from "../theme";
import { Box } from "./box";
import { BoxHeading } from "./box-heading";
import { Text } from "./text";

/** What a part of the app has, and how much of it is done. */
export function FactBox({ name, fact }: { name: string; fact: string }) {
  const { ink } = useTheme();

  return (
    <Box>
      <BoxHeading>{name}</BoxHeading>
      <Text style={[styles.fact, { color: ink }]}>{fact}</Text>
    </Box>
  );
}

const styles = StyleSheet.create({
  fact: { fontSize: 16, lineHeight: 24 },
});
