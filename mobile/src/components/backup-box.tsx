import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { useToday } from "../../../src/lib/use-today";
import { updateProgress, useProgress, type Progress } from "../../../src/progress";
import { isReturning } from "../../../src/progress/progress";
import { pickBackup, shareBackup } from "../backup-file";
import { useScroll } from "../scroll";
import { useTheme } from "../theme";
import { BackupComparison } from "./backup-comparison";
import { Box } from "./box";
import { BoxHeading } from "./box-heading";
import { Button, TextButton } from "./button";
import { ConfirmDialog } from "./confirm-dialog";
import { PlainRow, RowBox } from "./rows";
import { Text } from "./text";

type Backup = { progress: Progress; savedAt: string };
type Loading = { before: Progress; after: Progress };
type Problem = { kind: "failed" | "invalid" | "newer" }; // an object, so that each one is new

/** Saves the progress as a file and loads it again, with the same rules as the site (D72). */
export function BackupBox() {
  const t = useT();
  const { ink } = useTheme();
  const scroll = useScroll();
  const snapshot = useProgress();
  const today = useToday();
  const latest = useRef(snapshot);
  const isBusy = useRef(false); // the share sheet or the file picker is open
  const isOpen = useRef(true); // this screen, not another tab
  const messages = useRef<View>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [backup, setBackup] = useState<Backup | null>(null); // for the question
  // The progress before and right after loading, only in memory. "undone": it is back.
  const [loading, setLoading] = useState<Loading | "undone" | null>(null);
  // Only until something else changes the progress, so that undo never drops later work.
  const undoable =
    loading && loading !== "undone" && loading.after === snapshot?.progress ? loading : null;

  const problemText =
    problem &&
    {
      failed: t("app.backupFailed"),
      invalid: t("pages.progress.backup.invalid"),
      newer: t("app.backupNewer"),
    }[problem.kind];
  // If it could not be saved, the notice at the top of the screen says so instead.
  const unsavedText =
    loading && snapshot?.status === "unsaved" ? t("app.storageNotice.unsaved") : null;
  const loadedText =
    loading && !unsavedText
      ? t(`pages.progress.backup.${loading === "undone" ? "undone" : "loaded"}`)
      : null;

  useLayoutEffect(() => {
    latest.current = snapshot;
  });

  // Each message once, when it appears, and never again only because the language changed.
  const show = useEffectEvent((text: string | null) => {
    if (!text) return;
    if (text === unsavedText) scroll.toTop();
    else scroll.show(messages.current);
    AccessibilityInfo.announceForAccessibilityWithOptions(text, { queue: true });
  });
  const showProblem = useEffectEvent(() => show(problemText));
  const showLoaded = useEffectEvent(() => show(loadedText || unsavedText));
  useEffect(() => showProblem(), [problem]);
  useEffect(() => showLoaded(), [loading]);

  // The screen stays alive in its tab, but its messages, undo, and question end when the
  // user leaves.
  useFocusEffect(
    useCallback(() => {
      isOpen.current = true;
      return () => {
        isOpen.current = false;
        setProblem(null);
        setLoading(null);
        setBackup(null);
      };
    }, []),
  );

  // The notice at the top of the screen says what to do.
  if (!snapshot || !today || snapshot.status === "newer") return null;

  const own = isReturning(snapshot.progress) ? snapshot.progress : null;

  async function oneAtATime(open: () => Promise<void>) {
    if (isBusy.current) return;
    isBusy.current = true;
    setProblem(null);
    if (loading === "undone") setLoading(null);
    try {
      await open();
    } finally {
      isBusy.current = false;
    }
  }

  const save = () =>
    oneAtATime(async () => {
      if (own && today && !(await shareBackup(own, today))) setProblem({ kind: "failed" });
    });

  const choose = () =>
    oneAtATime(async () => {
      const read = await pickBackup();
      if (!read || !isOpen.current) return;
      if (read.status !== "ok") setProblem({ kind: read.status });
      else if (latest.current && isReturning(latest.current.progress)) setBackup(read);
      else replaceProgress(read.progress);
    });

  /** The exam that is running here stays. */
  function replaceProgress(progress: Progress, undo?: Loading) {
    updateProgress((current) => {
      if (undo && current !== undo.after) return current;
      const after = { ...progress, exam: current.exam };
      setLoading(undo ? "undone" : { before: current, after });
      return after;
    });
    setProblem(null);
  }

  const messageView = (problemText || loading) && (
    <View ref={messages} style={styles.messages}>
      {problemText && <Text style={[styles.text, { color: ink }]}>{problemText}</Text>}
      {loading && (
        <View style={styles.loaded}>
          {loadedText && <Text style={[styles.text, { color: ink }]}>{loadedText}</Text>}
          {undoable && (
            <TextButton isBold onPress={() => replaceProgress(undoable.before, undoable)}>
              {t("pages.progress.backup.undo")}
            </TextButton>
          )}
        </View>
      )}
    </View>
  );

  return (
    <>
      {own ? (
        <Box>
          <BoxHeading>{t("pages.progress.backup.heading")}</BoxHeading>
          <View style={styles.buttons}>
            <Button onPress={save}>{t("pages.progress.backup.save")}</Button>
            <Button onPress={choose}>{t("pages.progress.backup.load")}</Button>
          </View>
          {messageView}
        </Box>
      ) : (
        <View>
          <RowBox>
            <PlainRow hasArrow={false} onPress={choose}>
              {t("pages.progress.backup.loadFirst")}
            </PlainRow>
          </RowBox>
          {messageView}
        </View>
      )}
      {own && backup && (
        <ConfirmDialog
          heading={t("pages.progress.backup.question")}
          backLabel={t("pages.progress.backup.keep")}
          confirmLabel={t("pages.progress.backup.replace")}
          onBack={() => setBackup(null)}
          onConfirm={() => {
            setBackup(null);
            replaceProgress(backup.progress);
          }}
        >
          <BackupComparison own={own} backup={backup} today={today} />
        </ConfirmDialog>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  buttons: { gap: 12, marginTop: 8 },
  messages: { marginTop: 8 },
  loaded: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 16 },
  text: { fontSize: 16, lineHeight: 24 },
});
