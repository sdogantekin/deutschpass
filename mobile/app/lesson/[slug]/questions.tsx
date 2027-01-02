import { Redirect, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTipSession } from "../../../../src/b1/tip-session";
import { findTip } from "../../../../src/b1/tips";
import { LessonQuestions } from "../../../src/components/lesson-questions";
import { ScrollProvider } from "../../../src/scroll";

/** Above its lesson, so that the ways back of the phone lead there. */
export default function LessonQuestionsScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const tip = findTip(slug);
  const session = useTipSession(slug);
  const [isStarted] = useState(!!session); // by the lesson, just before this screen opens
  if (!tip || !isStarted) return <Redirect href="/b1/lessons" />;
  if (!session) return null; // this screen is closing

  return (
    <ScrollProvider>
      <LessonQuestions tip={tip} session={session} />
    </ScrollProvider>
  );
}
