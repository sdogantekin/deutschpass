import { Tabs } from "expo-router/js-tabs";
import { StyleSheet, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useT } from "../../../src/i18n";
import { TabButton } from "../../src/components/tab-button";
import { TabIcon, type Tab } from "../../src/components/tab-icon";
import { Text } from "../../src/components/text";
import { useTheme } from "../../src/theme";
import { useReminderQuestionOnReturn } from "../../src/use-reminders";

// A longer name gets more room.
const TABS: { name: string; tab: Tab; width: number }[] = [
  { name: "(home)", tab: "home", width: 1 },
  { name: "test", tab: "test", width: 1.6 },
  { name: "b1", tab: "b1", width: 1.1 },
  { name: "progress", tab: "progress", width: 1 },
];
// Four names must fit beside each other (D76).
const MAX_SCALE = 1.3;

export default function TabsLayout() {
  const t = useT();
  const { page, line, link, muted } = useTheme();
  const { bottom } = useSafeAreaInsets();
  useReminderQuestionOnReturn();
  const scale = Math.min(useWindowDimensions().fontScale, MAX_SCALE);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: page },
        tabBarActiveTintColor: link,
        tabBarInactiveTintColor: muted,
        tabBarLabelPosition: "below-icon",
        tabBarButton: TabButton,
        tabBarStyle: {
          height: 42 + Math.ceil(16 * scale) + bottom,
          backgroundColor: page,
          borderTopColor: line,
        },
      }}
    >
      {TABS.map(({ name, tab, width }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: t(`menu.${tab}`),
            tabBarItemStyle: { flex: width },
            tabBarIcon: ({ color }) => <TabIcon name={tab} color={color} />,
            tabBarLabel: ({ color, children }) => (
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                maxFontSizeMultiplier={MAX_SCALE}
                style={[styles.label, { color }]}
              >
                {children}
              </Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: "700", textAlign: "center" },
});
