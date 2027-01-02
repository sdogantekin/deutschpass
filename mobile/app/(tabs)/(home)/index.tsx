import { useProgress } from "../../../../src/progress";
import { isReturning } from "../../../../src/progress/progress";
import { AppHeader } from "../../../src/components/app-header";
import { HomeIntro } from "../../../src/components/home-intro";
import { HomeToday } from "../../../src/components/home-today";
import { StartScreen } from "../../../src/components/start-screen";
import { useLearner } from "../../../src/use-learner";

export default function Home() {
  const { progress } = useLearner();
  const isNew = !isReturning(progress);
  // A new user gets the notice about blocked storage on the next screen.
  const withNotice = useProgress()?.status === "newer";

  return (
    <StartScreen withNotice={withNotice}>
      <AppHeader hasLanguage={isNew} />
      {isNew ? <HomeIntro /> : <HomeToday />}
    </StartScreen>
  );
}
