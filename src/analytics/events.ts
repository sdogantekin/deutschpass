import type { Rating } from "../b1/card";
import type { StateCode } from "../citizenship/question";
import type { ContentLanguage } from "../progress";

// Must match docs/tracking-plan.md. Add an event only when it is in use.
export type AnalyticsEvents = {
  module_selected: { module: "citizenship_test" | "b1" };
  ui_language_changed: { from: "tr"; to: "en" } | { from: "en"; to: "tr" };
  state_selected: { state: StateCode };
  content_language_mode_changed: { mode: ContentLanguage };
  question_answered: {
    scope: "general" | "state";
    question_id: string;
    correct: boolean;
  };
  question_bookmarked: { question_id: string };
  review_session_started: { type: "wrong" | "bookmarked"; count: number };
  exam_started: { state: StateCode };
  exam_completed: {
    score: number;
    passed: boolean;
    duration_sec: number;
    unanswered: number;
  };
  exam_abandoned: { answered_count: number; elapsed_sec: number };
  flashcard_session_started: {
    deck_id: string;
    due_count: number;
    new_count: number;
    beyond_goal: boolean;
  };
  flashcard_rated: { deck_id: string; rating: Rating; is_new: boolean };
  flashcard_session_completed: {
    deck_id: string;
    cards_reviewed: number;
    duration_sec: number;
    next_step: "practice" | "more_cards" | "tomorrow";
  };
  flashcard_practice_started: { deck_id: string };
};
