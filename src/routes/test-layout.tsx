import { useEffect } from "react";
import { Outlet } from "react-router";
import { closeOutdatedPracticeSession } from "../citizenship/practice-session";
import { StorageNotice } from "../components/storage-notice";
import { useProgress } from "../progress";

export default function TestLayout() {
  const state = useProgress()?.progress.state;

  // Here and not on the practice page, because the state can change on any test page.
  useEffect(() => {
    if (state !== undefined) closeOutdatedPracticeSession(state);
  }, [state]);

  return (
    <>
      <StorageNotice />
      <Outlet />
    </>
  );
}
