import { Texts } from "../../../src/components/texts";
import { ScrollProvider } from "../../../src/scroll";

export default function TextsScreen() {
  return (
    <ScrollProvider>
      <Texts />
    </ScrollProvider>
  );
}
