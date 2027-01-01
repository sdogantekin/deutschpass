import { ScrollProvider } from "../scroll";
import { Screen } from "./screen";

/** Only the heading in the header, until the second part of M5-04 fills it. */
export function EmptyScreen() {
  return (
    <ScrollProvider>
      <Screen />
    </ScrollProvider>
  );
}
