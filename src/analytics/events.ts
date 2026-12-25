import type { Rating } from "../b1/card";
import type { StateCode } from "../citizenship/question";

// Must match docs/tracking-plan.md. Add an event only when it is in use.
export type AnalyticsEvents = {
  visit_started: {
    language: "tr" | "en";
    page: "home" | "test" | "b1" | "deck" | "lesson" | "other"; // the first one
    installed: boolean;
  };
  module_selected:
    | {
        module: "citizenship_test" | "b1";
        // The element on the home page, or a tab on every page with the menu.
        source: "section" | "continue" | "first_question" | "menu";
      }
    | { module: "progress"; source: "menu" };
  progress_exported: Record<string, never>; // no properties
  progress_imported: Record<string, never>; // no properties
  ui_language_changed: { from: "tr"; to: "en" } | { from: "en"; to: "tr" };
  state_selected: { state: StateCode };
  question_answered: {
    scope: "general" | "state";
    question_id: string;
    correct: boolean;
    source: "home" | "practice";
    translation: "tr" | "en" | "hidden"; // what the user could see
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
  tip_opened: { slug: string };
  phrase_copied: { slug: string };
  tip_exercises_started: { slug: string };
  tip_completed: { slug: string; wrong: string[] }; // ids of exercises
  word_game_started: Record<string, never>; // no properties
  word_game_completed: { cards: string[]; wrong: string[] }; // ids of cards
};
