import { useProgress } from "../../../../src/progress";
import { isReturning } from "../../../../src/progress/progress";
import { HomeIntro } from "../../../src/components/home-intro";
import { HomeToday } from "../../../src/components/home-today";
import { StartScreen } from "../../../src/components/start-screen";
import { useLearner } from "../../../src/use-learner";

export default function Home() {
  const { progress } = useLearner();
  // A new user gets the notice about blocked storage on the next screen.
  const withNotice = useProgress()?.status === "newer";

  return (
    <StartScreen withNotice={withNotice} footer="note and links">
      {isReturning(progress) ? <HomeToday /> : <HomeIntro />}
    </StartScreen>
  );
}
