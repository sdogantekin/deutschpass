import { Lessons } from "../../../src/components/lessons";
import { ScrollProvider } from "../../../src/scroll";

export default function LessonsScreen() {
  return (
    <ScrollProvider>
      <Lessons />
    </ScrollProvider>
  );
}
