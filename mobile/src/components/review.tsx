import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { toggleBookmark } from "../../../src/citizenship/actions";
import { selectPractice } from "../../../src/citizenship/practice";
import { startPracticeSession } from "../../../src/citizenship/practice-session";
import type { Question } from "../../../src/citizenship/question";
import { STREAK_TO_LEAVE } from "../../../src/citizenship/results";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { useChangeAndFocus } from "../scroll";
import { useTheme } from "../theme";
import { BookmarkToggle } from "./bookmark-toggle";
import { BoxHeading } from "./box-heading";
import { Button } from "./button";
import { QuestionDetails } from "./question-details";
import { QuestionView } from "./question-view";
import { RadioGroup } from "./radio-group";
import { Screen } from "./screen";
import { StateLine } from "./state-line";
import { Text } from "./text";

const LISTS = ["wrong", "bookmarked"] as const;
type List = (typeof LISTS)[number];

const STEP = 30;

/** The wrong answers or the bookmarks, and a session with them. */
export function Review({ catalog, progress }: { catalog: Question[]; progress: Progress }) {
  const t = useT();
  const { ink } = useTheme();
  const changeAndFocus = useChangeAndFocus();
  const heading = useRef<View>(null);
  const items = useRef(new Map<string, View | null>());

  // The same rules as in practice, so that the numbers agree.
  const select = (filter: List, order: "random" | "sequential") =>
    selectPractice(catalog, progress, { scope: "mixed", filter, order }, Math.random);
  const ids = {
    wrong: select("wrong", "sequential"),
    bookmarked: select("bookmarked", "sequential"),
  };
  const [list, setList] = useState<List>(
    ids.wrong.length === 0 && ids.bookmarked.length > 0 ? "bookmarked" : "wrong",
  );
  const shown = ids[list];
  const count = shown.length;

  // A list can have 310 items. The first ones are there at once, the rest follows.
  const [limit, setLimit] = useState(STEP);
  useEffect(() => {
    if (limit >= count) return;
    const timeout = setTimeout(() => setLimit(limit + STEP), 0);
    return () => clearTimeout(timeout);
  }, [limit, count]);

  function handleStart() {
    startPracticeSession(select(list, "random"), progress.state);
    router.navigate("/practice");
  }

  /** The item disappears, so the focus moves to the one that takes its place. */
  function handleRemove(id: string) {
    const index = shown.indexOf(id);
    const neighbor = items.current.get(shown[index + 1] ?? shown[index - 1]);
    changeAndFocus(
      () => toggleBookmark(id),
      { current: neighbor ?? heading.current },
      "nearest",
    );
  }

  return (
    <Screen
      bar={
        count > 0 ? (
          <Button kind="main" onPress={() => firstTap(handleStart)}>
            {t(`pages.review.start.${list}`)}
          </Button>
        ) : (
          <Button onPress={() => firstTap(() => router.navigate("/practice"))}>
            {t("pages.review.toPractice")}
          </Button>
        )
      }
    >
      {!progress.state && <StateLine />}
      <RadioGroup
        legend={t("pages.review.choose")}
        options={LISTS.map((value) => ({
          value,
          label: `${t(`pages.review.lists.${value}`)} (${ids[value].length})`,
        }))}
        value={list}
        onChange={setList}
      />
      <View style={styles.heading}>
        <BoxHeading ref={heading}>{t(`pages.review.lists.${list}`)}</BoxHeading>
        {(list === "wrong" || count === 0) && (
          <Text style={[styles.text, { color: ink }]}>
            {count > 0
              ? t("pages.review.rule", { times: STREAK_TO_LEAVE })
              : t(`pages.review.empty.${list}`)}
          </Text>
        )}
      </View>
      {count > 0 && (
        <View style={styles.list}>
          {catalog
            .filter(({ id }) => shown.includes(id))
            .slice(0, limit)
            .map((question) => (
              <QuestionDetails
                // The list too, so that a change of the list closes all items.
                key={`${list}-${question.id}`}
                ref={(view) => void items.current.set(question.id, view)}
                name={t(`pages.review.question.${question.scope}`, { number: question.number })}
                text={question.text.de}
              >
                <QuestionView
                  question={question}
                  label={t("question.position", {
                    number: question.number,
                    total: catalog.filter(
                      ({ scope, state }) => scope === question.scope && state === question.state,
                    ).length,
                  })}
                />
                {list === "bookmarked" ? (
                  <Button onPress={() => firstTap(() => handleRemove(question.id))}>
                    {t("pages.review.remove")}
                  </Button>
                ) : (
                  <BookmarkToggle questionId={question.id} />
                )}
              </QuestionDetails>
            ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: 8 },
  text: { fontSize: 16, lineHeight: 24 },
  list: { gap: 12 },
});
