import { Game } from "../src/components/game";
import { ScrollProvider } from "../src/scroll";

export default function GameScreen() {
  return (
    <ScrollProvider>
      <Game />
    </ScrollProvider>
  );
}
