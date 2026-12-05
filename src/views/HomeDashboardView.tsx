import React, { useMemo, useState } from "react";
import { SafeArtwork } from "../components/SafeArtwork";
import { useChitra } from "../context/ChitraContext";
import { ALL_TIME_FAVOURITES, HOME_MOOD_CHIPS } from "../data/catalog";
import type { AISearchResultCard, MoodId } from "../types/chitra";

export function HomeDashboardView() {
  const {
    safeCatalog,
    maxRating,
    openInspector,
    continueWatching,
    watchlist,
    watchHistory,
    notifications,
    setActiveRoute,
    askChitraAI,
  } = useChitra();

  const [selectedMood, setSelectedMood] = useState<MoodId>("all");
  const [moodPrompt, setMoodPrompt] = useState("");
  const [ottTab, setOttTab] = useState<"latest" | "trending" | "upcoming">("latest");

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<{
    query: string;
    summary: string;
    results: AISearchResultCard[];
  } | null>(null);

  const primaryShowcaseIds = ["laapataa", "panchayat", "twelfth_fail", "walter_mitty"];
  const showcaseTitles = useMemo(() => {
    const base = safeCatalog.filter((item) => primaryShowcaseIds.includes(item.id));
    if (selectedMood === "all") return base;
    return base.filter((item) => item.moods.includes(selectedMood));
  }, [safeCatalog, selectedMood]);

  const familySafePicks = useMemo(
    () =>
      safeCatalog.filter((item) =>
        ["taare_zameen_par", "paddington_2", "chillar_party"].includes(item.id)
      ),
    [safeCatalog]
  );

  const ottTabTitles = useMemo(
    () => safeCatalog.filter((item) => item.ottCategory === ottTab),
    [safeCatalog, ottTab]
  );

  const handleMovieNightPick = () => {
    const pool = showcaseTitles.length > 0 ? showcaseTitles : safeCatalog;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openInspector(pick);
  };

  const handleMoodSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = moodPrompt.trim();
    if (!q) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const response = await askChitraAI({ query: q });
      setAiResult({
        query: q,
        summary: response.summary,
        results: response.results,
      });
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : "Failed to run AI recommendation.");
    } finally {
      setAiLoading(false);
    }
  };

  const watchlistPreviews = useMemo(() => {
    return watchlist.slice(0, 2).map((entry) => {
      const titleObj = safeCatalog.find((c) => c.id === entry.titleId);
      return {
        ...entry,
        title: titleObj?.title || entry.titleId,
        platform: titleObj?.platform || "OTT",
      };
    });
  }, [watchlist, safeCatalog]);

  const rightRail = (
    <>
      {/* Your Watchlist */}
      <section aria-labelledby="watchlist-heading" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h2
            id="watchlist-heading"
            className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Your Watchlist
          </h2>
          <button
            type="button"
            onClick={() => setActiveRoute("watchlist")}
            className="font-body text-label-sm text-light-primary dark:text-dark-primary hover:underline tabular-nums cursor-pointer"
          >
            {watchlist.length} Saved
          </button>
        </div>
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md flex flex-col gap-gutter-sm">
          {watchlistPreviews.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Your watchlist is empty. Inspect any title to save it here.
            </p>
          ) : (
            watchlistPreviews.map((entry, idx) => (
              <div
                key={entry.titleId}
                className={
                  idx > 0
                    ? "pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40"
                    : ""
                }
              >
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span
                    className={`font-body text-label-md ${
                      idx === 0
                        ? "text-light-secondary dark:text-dark-secondary"
                        : "text-light-primary dark:text-dark-primary"
                    }`}
                  >
                    {entry.category}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {entry.platform}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openInspector(entry.titleId)}
                  className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary text-left cursor-pointer mt-0.5 block"
                >
                  {entry.title}
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Your All-Time Favourites */}
      <section aria-labelledby="favourites-heading" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h2
            id="favourites-heading"
            className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Your All-Time Favourites
          </h2>
          <span
            className="material-symbols-outlined text-light-secondary dark:text-dark-secondary text-[18px] material-symbols-filled"
            aria-hidden="true"
          >
            repeat
          </span>
        </div>
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md flex flex-col gap-gutter-sm">
          {ALL_TIME_FAVOURITES.map((fav, idx) => (
            <div
              key={fav.title}
              className={`flex items-center justify-between gap-gutter-sm ${
                idx > 0
                  ? "pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40"
                  : ""
              }`}
            >
              <div className="min-w-0">
                <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface block truncate">
                  {fav.title}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate">
                  {fav.subtitle}
                </span>
              </div>
              <span className="font-mono text-label-sm text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                {fav.rewatchCount}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Notifications */}
      <section aria-labelledby="notifications-heading" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <h2
            id="notifications-heading"
            className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Notifications
          </h2>
          <button
            type="button"
            onClick={() => setActiveRoute("notifications")}
            className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            Daily Digest
          </button>
        </div>
        <div className="flex flex-col gap-gutter-xs">
          {notifications.slice(0, 2).map((notif) => (
            <button
              key={notif.id}
              type="button"
              onClick={() =>
                notif.relatedTitleId
                  ? openInspector(notif.relatedTitleId)
                  : setActiveRoute("notifications")
              }
              className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
            >
              <span
                className={`font-body text-label-md block ${
                  notif.tone === "secondary"
                    ? "text-light-secondary dark:text-dark-secondary"
                    : "text-light-primary dark:text-dark-primary"
                }`}
              >
                {notif.category}
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                {notif.message}
              </p>
            </button>
          ))}
        </div>
      </section>
    </>
  );

  return (
    <div className="flex flex-col xl:flex-row gap-gutter-xl">
      <div className="flex-1 min-w-0 flex flex-col gap-section">
        {/* Greeting & Natural Language Mood Prompt */}
        <section aria-labelledby="greeting-heading" className="flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1
                id="greeting-heading"
                className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance"
              >
                Good Evening, Rohan &amp; Priya
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Strict Family-Safe Mode is active for India (U &amp; {maxRating} max). Plot spoilers are hidden by default.
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={handleMovieNightPick}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  casino
                </span>
                <span className="font-body text-label-lg">Movie Night Selector</span>
              </button>
            </div>
          </div>

          {/* Mood Selection Box */}
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                What are you in the mood for today?
              </h2>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                AI analyses mood + watch history
              </span>
            </div>

            <form
              onSubmit={handleMoodSearch}
              role="search"
              className="flex items-center gap-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-full px-gutter-lg py-gutter-sm shadow-sm focus-within:ring-2 focus-within:ring-light-primary dark:focus-within:ring-dark-primary"
            >
              <span
                className="material-symbols-outlined text-light-primary dark:text-dark-primary text-[20px] shrink-0"
                aria-hidden="true"
              >
                auto_awesome
              </span>
              <input
                type="search"
                value={moodPrompt}
                onChange={(e) => setMoodPrompt(e.target.value)}
                aria-label="Describe your mood or what you want to watch"
                placeholder="e.g. 'I had a stressful day. Suggest something relaxing.' or 'Intelligent crime thriller without disturbing scenes'"
                className="w-full bg-transparent border-none focus:outline-none focus:ring-0 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:bg-light-primary-container font-body text-label-md transition-colors shrink-0 whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {aiLoading ? "Thinking..." : "Ask AI"}
              </button>
            </form>

            {/* Mood Wheel Chips */}
            <div
              className="flex flex-wrap items-center gap-gutter-sm"
              role="group"
              aria-label="Select mood"
            >
              {HOME_MOOD_CHIPS.map((chip) => {
                const active = selectedMood === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedMood(chip.id)}
                    className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full font-body text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                        : "bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {selectedMood !== "all" && (
              <p className="font-body text-body-sm text-light-primary dark:text-dark-primary">
                Showing {showcaseTitles.length} family-safe picks for &ldquo;
                {HOME_MOOD_CHIPS.find((c) => c.id === selectedMood)?.label}&rdquo;
              </p>
            )}

            {aiError && (
              <div
                role="alert"
                className="rounded-md bg-light-error-container text-light-on-error-container px-gutter-md py-gutter-sm font-body text-body-sm flex items-center justify-between gap-gutter-sm"
              >
                <span>{aiError}</span>
                <button
                  type="button"
                  onClick={() => setAiError(null)}
                  className="font-label text-label-sm underline shrink-0 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {aiResult && (
              <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    AI Picks for &ldquo;{aiResult.query}&rdquo;
                  </span>
                  <div className="flex items-center gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => setActiveRoute("search")}
                      className="font-body text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                    >
                      Open AI Search Assistant
                    </button>
                    <button
                      type="button"
                      onClick={() => setAiResult(null)}
                      className="font-body text-label-sm text-light-on-surface-variant hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {aiResult.summary}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
                  {aiResult.results.map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md border border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex flex-col justify-between gap-gutter-xs"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-gutter-xs">
                          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                            {rec.title}
                          </h3>
                          <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-sm tabular-nums shrink-0">
                            {rec.rating}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {rec.year} · {rec.language} · {rec.platform} · {rec.imdb.toFixed(1)} IMDb
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                          {rec.whyRecommended}
                        </p>
                      </div>
                      {rec.catalogId && (
                        <button
                          type="button"
                          onClick={() => openInspector(rec.catalogId!)}
                          className="self-start mt-1 font-body text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                        >
                          Inspect Safety Details
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Recommended for You */}
        <section aria-labelledby="recommended-heading" className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2
                id="recommended-heading"
                className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Recommended for You
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Personalised for Hindi &amp; English preferences · Verified safe artwork only
              </p>
            </div>
            <span className="inline-flex items-center gap-gutter-xs font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                fact_check
              </span>
              <span>{showcaseTitles.length} Safety-Verified</span>
            </span>
          </div>

          {showcaseTitles.length === 0 ? (
            <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No titles match this mood under your current parental filters.
              </p>
              <button
                type="button"
                onClick={() => setSelectedMood("all")}
                className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-md cursor-pointer"
              >
                Reset Mood Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
              {showcaseTitles.map((item) => (
                <article
                  key={item.id}
                  className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 overflow-hidden shadow-sm flex flex-col h-full"
                >
                  <div className="relative">
                    <SafeArtwork
                      src={item.posterUrl}
                      alt={item.posterAlt}
                      title={item.title}
                      subtitle={`${item.platform} · ${item.rating}`}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/45 to-transparent pointer-events-none" />
                    <span className="absolute top-3 left-3 px-gutter-sm py-gutter-xs rounded-md bg-light-surface-container-lowest/95 text-light-on-surface font-body text-label-md shadow-sm">
                      {item.platform} · India
                    </span>
                    <span className="absolute top-3 right-3 px-gutter-sm py-gutter-xs rounded-md bg-success-container text-on-success-container font-body text-label-md tabular-nums shadow-sm">
                      {item.rating} · {item.imdb.toFixed(1)} IMDb
                    </span>
                  </div>
                  <div className="p-gutter-lg flex flex-col justify-between flex-1 gap-gutter-md">
                    <div className="flex flex-col gap-gutter-sm">
                      <header>
                        <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                          {item.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {item.year} · {item.language} · {item.genreLabel} · {item.duration}
                        </p>
                      </header>
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                        {item.whyRecommended}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        Verified {item.verifiedDate} · {item.verifiedSource}
                      </span>
                      <button
                        type="button"
                        onClick={() => openInspector(item)}
                        className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:bg-light-primary-container font-body text-label-md transition-colors shrink-0 cursor-pointer"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Continue Watching & Family-Safe Picks */}
        <section aria-labelledby="continue-heading" className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {/* Continue Watching */}
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2
                id="continue-heading"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                Continue Watching
              </h2>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Series Tracker
              </span>
            </div>
            <div className="flex flex-col gap-gutter-md">
              {continueWatching.map((cw) => (
                <button
                  key={cw.id}
                  type="button"
                  onClick={() => openInspector(cw.titleId)}
                  className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md p-gutter-md border border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex items-center gap-gutter-md hover:border-light-primary/50 transition-colors cursor-pointer"
                >
                  {cw.posterUrl ? (
                    <SafeArtwork
                      src={cw.posterUrl}
                      alt={cw.title}
                      className="w-14 h-14 rounded-sm object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-sm bg-light-surface-container dark:bg-dark-surface-container-high flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-light-primary dark:text-dark-primary text-[22px]"
                        aria-hidden="true"
                      >
                        {cw.iconName || "movie"}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {cw.title}
                      </h3>
                      <span className="font-mono text-label-sm text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                        {cw.progressPercent}%
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {cw.subtitle}
                    </p>
                    <div className="w-full h-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high mt-gutter-xs overflow-hidden">
                      <div
                        className="h-full bg-light-primary dark:bg-dark-primary rounded-full"
                        style={{ width: `${cw.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Family-Safe Picks */}
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Family-Safe Picks
              </h2>
              <span className="inline-flex items-center gap-gutter-xs font-body text-label-sm text-success">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  verified_user
                </span>
                <span>U Rated</span>
              </span>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {familySafePicks.map((pick) => (
                <div
                  key={pick.id}
                  className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md p-gutter-md border border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex items-center justify-between gap-gutter-sm"
                >
                  <div className="min-w-0">
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {pick.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
                      {pick.platform} · {pick.language} · {pick.imdb.toFixed(1)} IMDb · {pick.rating}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openInspector(pick)}
                    className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high font-body text-label-md shrink-0 cursor-pointer"
                  >
                    Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* India OTT Discovery */}
        <section aria-labelledby="ott-discovery-heading" className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h2
                id="ott-discovery-heading"
                className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
              >
                India OTT Discovery
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Netflix, Prime Video, JioHotstar, ZEE5, SonyLIV, Apple TV+, MX Player · Updated Dec 5, 2026
              </p>
            </div>
            <div
              className="flex items-center gap-gutter-xs bg-light-surface-container dark:bg-dark-surface-container p-1 rounded-full"
              role="tablist"
              aria-label="Discovery categories"
            >
              {(
                [
                  { id: "latest", label: "Latest OTT" },
                  { id: "trending", label: "Trending" },
                  { id: "upcoming", label: "Upcoming" },
                ] as const
              ).map((tab) => {
                const active = ottTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setOttTab(tab.id)}
                    className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                        : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {ottTabTitles.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openInspector(item)}
                className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-sm hover:border-light-primary/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between w-full gap-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface">
                    {item.platform}
                  </span>
                  <span
                    className={`font-body text-label-sm px-gutter-sm py-0.5 rounded-md ${
                      ottTab === "upcoming"
                        ? "bg-warning-container text-on-warning-container"
                        : "bg-success-container text-on-success-container"
                    }`}
                  >
                    {ottTab === "upcoming" ? item.releaseNote : item.rating}
                  </span>
                </div>
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {item.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.language} · {item.genreLabel} · {item.duration}
                  {item.subtitles ? ` · Subtitles: ${item.subtitles}` : ""}
                </p>
                {ottTab !== "upcoming" && item.releaseNote && (
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {item.releaseNote}
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* New Seasons to Follow & Recently Watched */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              New Seasons to Follow
            </h2>
            <ul className="flex flex-col gap-gutter-sm">
              <li className="flex items-center justify-between py-gutter-xs border-b border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                <div>
                  <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface block">
                    Kota Factory · Season 3
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Netflix · All 5 episodes available
                  </span>
                </div>
                <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-sm">
                  UA 13+
                </span>
              </li>
              <li className="flex items-center justify-between py-gutter-xs">
                <div>
                  <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface block">
                    Aspirants · Season 3
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Prime Video · Announced Q1 2027
                  </span>
                </div>
                <span className="font-body text-label-sm text-light-primary dark:text-dark-primary">
                  Following
                </span>
              </li>
            </ul>
          </div>

          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Recently Watched
              </h2>
              <button
                type="button"
                onClick={() => setActiveRoute("watch-history")}
                className="font-body text-label-sm text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
              >
                Full Log
              </button>
            </div>
            <ul className="flex flex-col gap-gutter-sm">
              {watchHistory.slice(0, 2).map((entry, idx) => (
                <li
                  key={entry.id}
                  className={`flex items-center justify-between py-gutter-xs ${
                    idx === 0
                      ? "border-b border-light-outline-variant/40 dark:border-dark-outline-variant/40"
                      : ""
                  }`}
                >
                  <div>
                    <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface block">
                      {entry.title}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {entry.watchedAt} · {entry.platform} · {entry.status}
                    </span>
                  </div>
                  <span className="font-body text-label-md text-light-primary dark:text-dark-primary tabular-nums">
                    {entry.userRating || entry.rating}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Inline Right Sticky Rail on XL Screens */}
      <aside className="w-full xl:w-80 shrink-0 bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-lg h-fit xl:sticky xl:top-6">
        {rightRail}
      </aside>
    </div>
  );
}
