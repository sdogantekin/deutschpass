// Must match docs/tracking-plan.md. Add an event only when it is in use.
export type AnalyticsEvents = {
  module_selected: { module: "citizenship_test" | "b1" };
  ui_language_changed: { from: "tr"; to: "en" } | { from: "en"; to: "tr" };
};
