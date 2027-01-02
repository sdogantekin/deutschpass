import { Redirect, useLocalSearchParams } from "expo-router";
import { TEXTS } from "../../../src/b1/texts";
import { TextSession } from "../../src/components/text-session";
import { ScrollProvider } from "../../src/scroll";

export default function TextScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const text = TEXTS.find((other) => other.slug === slug);
  if (!text) return <Redirect href="/b1/texts" />;

  // With a key, because the next text opens in the place of this one.
  return (
    <ScrollProvider key={slug}>
      <TextSession text={text} />
    </ScrollProvider>
  );
}
