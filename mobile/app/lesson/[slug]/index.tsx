import { Redirect, useLocalSearchParams } from "expo-router";
import { findTip } from "../../../../src/b1/tips";
import { Lesson } from "../../../src/components/lesson";
import { ScrollProvider } from "../../../src/scroll";

export default function LessonScreen() {
  const tip = findTip(useLocalSearchParams<{ slug: string }>().slug);
  if (!tip) return <Redirect href="/b1/lessons" />;

  // With a key, because the next lesson opens in the place of this one.
  return (
    <ScrollProvider key={tip.slug}>
      <Lesson tip={tip} />
    </ScrollProvider>
  );
}
