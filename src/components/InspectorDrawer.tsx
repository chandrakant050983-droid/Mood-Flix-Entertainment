import { useEffect } from "react";
import { useChitra } from "../context/ChitraContext";
import type { FeedbackLabel } from "../types/chitra";
import { SafeArtwork } from "./SafeArtwork";

const FEEDBACK_OPTIONS: FeedbackLabel[] = [
  "Loved it",
  "Already watched",
  "Not interested",
  "Too slow",
];

export function InspectorDrawer() {
  const {
    inspectedTitle,
    closeInspector,
    feedbackMap,
    submitFeedback,
    isInWatchlist,
    toggleWatchlist,
  } = useChitra();

  useEffect(() => {
    if (!inspectedTitle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeInspector();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inspectedTitle, closeInspector]);

  if (!inspectedTitle) return null;

  const activeFeedback = feedbackMap[inspectedTitle.id];
  const saved = isInWatchlist(inspectedTitle.id);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-light-on-surface/35 dark:bg-black/60 backdrop-blur-[1px]"
        onClick={closeInspector}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${inspectedTitle.title} safety and details inspector`}
        className="relative z-10 w-full max-w-md min-h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-l border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-gutter-xl flex flex-col justify-between gap-gutter-lg overflow-y-auto"
      >
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md bg-success-container text-on-success-container font-body text-label-md">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                verified_user
              </span>
              <span>Safety Verified · No Spoilers</span>
            </span>
            <button
              type="button"
              onClick={closeInspector}
              aria-label="Close inspector"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {inspectedTitle.posterUrl && (
            <SafeArtwork
              src={inspectedTitle.posterUrl}
              alt={inspectedTitle.posterAlt}
              title={inspectedTitle.title}
              subtitle={`${inspectedTitle.platform} · ${inspectedTitle.rating}`}
              className="w-full h-44 rounded-md object-cover border border-light-outline-variant/40 dark:border-dark-outline-variant/40"
            />
          )}

          <div>
            <h2 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              {inspectedTitle.title}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 tabular-nums">
              {inspectedTitle.year} · {inspectedTitle.language} ·{" "}
              {inspectedTitle.genreLabel} · {inspectedTitle.duration} ·{" "}
              {inspectedTitle.rating} · {inspectedTitle.platform} ·{" "}
              {inspectedTitle.imdb.toFixed(1)} IMDb
            </p>
          </div>

          <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-md p-gutter-md flex flex-col gap-gutter-xs border border-light-outline-variant/40 dark:border-dark-outline-variant/40">
            <span className="font-body text-label-md text-light-primary dark:text-dark-primary">
              Why Chitra Recommended This
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {inspectedTitle.whyRecommended}
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Content Safety Breakdown
            </h3>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-sm p-gutter-sm border border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                  Nudity / Sexual
                </span>
                <span className="font-body text-label-md text-success">
                  {inspectedTitle.safetyBreakdown.nudity}
                </span>
              </div>
              <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-sm p-gutter-sm border border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                  Violence / Gore
                </span>
                <span className="font-body text-label-md text-success">
                  {inspectedTitle.safetyBreakdown.violence}
                </span>
              </div>
              <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-sm p-gutter-sm border border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                  Profanity
                </span>
                <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  {inspectedTitle.safetyBreakdown.profanity}
                </span>
              </div>
              <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-sm p-gutter-sm border border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                  Substance Use
                </span>
                <span className="font-body text-label-md text-success">
                  {inspectedTitle.safetyBreakdown.substanceUse}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Your Feedback
            </h3>
            <div className="flex flex-wrap gap-gutter-xs">
              {FEEDBACK_OPTIONS.map((label) => {
                const selected = activeFeedback === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => submitFeedback(inspectedTitle.id, label)}
                    className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                        : "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            {activeFeedback && (
              <p className="font-body text-body-sm text-light-primary dark:text-dark-primary">
                Feedback recorded: &ldquo;{activeFeedback}&rdquo;. Future recommendations will adapt.
              </p>
            )}
          </div>
        </div>

        <div className="pt-gutter-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => toggleWatchlist(inspectedTitle.id)}
            className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full font-body text-label-lg transition-colors cursor-pointer whitespace-nowrap ${
              saved
                ? "bg-success-container text-on-success-container"
                : "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {saved ? "bookmark_added" : "bookmark_add"}
            </span>
            <span>{saved ? "Saved" : "Watchlist"}</span>
          </button>

          <a
            href={inspectedTitle.ottUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:bg-light-primary-container font-body text-label-lg whitespace-nowrap"
          >
            <span>Watch on {inspectedTitle.platform}</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              open_in_new
            </span>
          </a>
        </div>
      </aside>
    </div>
  );
}
