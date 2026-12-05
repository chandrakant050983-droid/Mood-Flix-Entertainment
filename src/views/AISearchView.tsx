import React, { useMemo, useState } from "react";
import { SafeArtwork } from "../components/SafeArtwork";
import { useChitra } from "../context/ChitraContext";
import type { AISearchResultCard } from "../types/chitra";

const EXAMPLE_QUERIES = [
  {
    query: "Best Hindi family comedy movies released this year",
    label: "Best Hindi family comedy movies",
  },
  {
    query: "Top-rated English mystery series without explicit scenes",
    label: "English mystery without explicit scenes",
  },
  {
    query: "Best motivational movies for teenagers",
    label: "Motivational movies for teenagers",
  },
  {
    query: "New movies available on my OTT subscriptions",
    label: "New on my OTT subscriptions",
  },
];

export function AISearchView() {
  const {
    safeCatalog,
    strictSafeMode,
    maxRating,
    hideSpoilers,
    subscribedPlatforms,
    isInWatchlist,
    toggleWatchlist,
    openInspector,
    askChitraAI,
  } = useChitra();

  const initialCards: AISearchResultCard[] = useMemo(
    () =>
      safeCatalog
        .filter((item) => ["laapataa", "panchayat", "twelfth_fail"].includes(item.id))
        .map((item) => ({
          id: item.id,
          catalogId: item.id,
          title: item.title,
          year: item.year,
          language: item.language,
          genreLabel: item.genreLabel,
          duration: item.duration,
          rating: item.rating,
          imdb: item.imdb,
          platform: item.platform,
          advisory: item.advisorySummary,
          whyRecommended: item.whyRecommended,
          posterUrl: item.posterUrl,
          verifiedDate: item.verifiedDate,
          ottUrl: item.ottUrl,
        })),
    [safeCatalog]
  );

  const [inputQuery, setInputQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState(
    "Best Hindi family comedy movies released this year"
  );
  const [summary, setSummary] = useState(
    "Here are 3 top-rated, family-suitable picks available on your subscribed Indian OTT platforms. Explicit imagery, graphic violence, and strong profanity have been excluded."
  );
  const [results, setResults] = useState<AISearchResultCard[] | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    "Best movies for a family weekend",
    "Series similar to my favourite shows",
    "Upcoming seasons of my favourite web series",
  ]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const displayedResults = results ?? initialCards;

  const includedCount = displayedResults.filter((r) =>
    subscribedPlatforms.some((p) => r.platform.toLowerCase().includes(p.toLowerCase()))
  ).length;

  const runSearch = async (queryText: string) => {
    const clean = queryText.trim();
    if (!clean) return;

    setActiveQuery(clean);
    setRecentSearches((prev) =>
      [clean, ...prev.filter((item) => item !== clean)].slice(0, 5)
    );
    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await askChitraAI({ query: clean });
      setSummary(response.summary);
      setResults(response.results);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to reach Chitra AI Assistant."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;
    const q = inputQuery;
    setInputQuery("");
    runSearch(q);
  };

  return (
    <div className="flex flex-col xl:flex-row gap-gutter-xl">
      <div className="flex-1 min-w-0 flex flex-col gap-gutter-xl">
        {/* Page Header */}
        <section aria-labelledby="assistant-heading" className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1
              id="assistant-heading"
              className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              AI Search Assistant
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
              Ask in natural language for movies, web series, or family weekend picks. Every result is filtered through Strict Family-Safe verification with spoilers hidden.
            </p>
          </div>

          {/* Conversational Search Input */}
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
            <form
              onSubmit={handleSubmit}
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
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                aria-label="Ask Chitra for movie or series recommendations"
                placeholder="Ask anything... e.g. 'Top-rated English mystery series without explicit scenes'"
                className="w-full bg-transparent border-none focus:outline-none focus:ring-0 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:bg-light-primary-container font-body text-label-md transition-colors shrink-0 whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {loading ? "Searching..." : "Ask Chitra"}
              </button>
            </form>

            {/* Quick-Tap Example Prompts */}
            <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Example questions">
              {EXAMPLE_QUERIES.map((ex) => {
                const active = activeQuery === ex.query;
                return (
                  <button
                    key={ex.query}
                    type="button"
                    onClick={() => runSearch(ex.query)}
                    className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-md transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                        : "bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container"
                    }`}
                  >
                    {ex.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Active Conversation Thread */}
        <section aria-label="Conversation results" className="flex flex-col gap-gutter-lg">
          {/* User Prompt Bubble */}
          <div className="flex justify-end">
            <div className="bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary rounded-lg rounded-br-sm px-gutter-lg py-gutter-md max-w-xl shadow-sm">
              <span className="font-body text-label-sm opacity-80 block mb-gutter-xs">
                You asked
              </span>
              <p className="font-body text-body-lg">{activeQuery}</p>
            </div>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg bg-light-error-container text-light-on-error-container p-gutter-md font-body text-body-md flex items-center justify-between gap-gutter-md"
            >
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="font-body text-label-md underline shrink-0 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* AI Assistant Summary Bubble */}
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined text-light-primary dark:text-dark-primary text-[20px]"
                  aria-hidden="true"
                >
                  verified_user
                </span>
                <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Chitra Assistant
                </span>
              </div>
              <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-sm tabular-nums">
                {loading
                  ? "Verifying safety filters..."
                  : `${displayedResults.length} Safety-Verified Matches · Spoilers Hidden`}
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {loading
                ? "Scanning verified Indian & global OTT libraries against your parental rating limits..."
                : summary}
            </p>
          </div>

          {/* Detailed Recommendation Cards */}
          {loading ? (
            <div className="flex flex-col gap-gutter-lg">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-52 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/40 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-lg">
              {displayedResults.map((item) => {
                const saved = isInWatchlist(item.catalogId || item.id);
                return (
                  <article
                    key={item.id}
                    className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-12"
                  >
                    <div className="md:col-span-4 relative">
                      <SafeArtwork
                        src={item.posterUrl}
                        alt={`${item.title} promotional artwork`}
                        title={item.title}
                        subtitle={`${item.platform} · ${item.rating}`}
                        className="w-full h-48 md:h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-gutter-sm py-0.5 rounded-md bg-light-surface-container-lowest/95 text-light-on-surface font-body text-label-sm shadow-sm">
                        {item.platform} · India
                      </span>
                    </div>

                    <div className="md:col-span-8 p-gutter-lg flex flex-col justify-between gap-gutter-md">
                      <div className="flex flex-col gap-gutter-sm">
                        <header className="flex flex-wrap items-start justify-between gap-gutter-sm">
                          <div>
                            <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                              {item.title}
                            </h3>
                            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                              {item.year} · {item.genreLabel} · {item.language} · {item.duration}
                            </p>
                          </div>
                          <div className="flex items-center gap-gutter-xs">
                            <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-md tabular-nums">
                              {item.rating}
                            </span>
                            <span className="font-mono text-label-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                              {item.imdb.toFixed(1)} IMDb
                            </span>
                          </div>
                        </header>

                        <div className="flex flex-wrap items-center gap-gutter-xs text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          <span
                            className="material-symbols-outlined text-[15px] text-success"
                            aria-hidden="true"
                          >
                            check_circle
                          </span>
                          <span>{item.advisory}</span>
                        </div>

                        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                          <strong className="text-light-on-surface dark:text-dark-on-surface">
                            Why recommended:
                          </strong>{" "}
                          {item.whyRecommended}
                        </p>
                      </div>

                      <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          Streaming in India · Verified {item.verifiedDate} · JustWatch
                        </span>
                        <div className="flex flex-wrap items-center gap-gutter-sm">
                          {item.catalogId && (
                            <button
                              type="button"
                              onClick={() => openInspector(item.catalogId!)}
                              className="px-gutter-sm py-gutter-xs font-body text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                            >
                              Inspect
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleWatchlist(item.catalogId || item.id)}
                            className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-body text-label-md transition-colors whitespace-nowrap cursor-pointer ${
                              saved
                                ? "bg-success-container text-on-success-container"
                                : "bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high"
                            }`}
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              {saved ? "bookmark_added" : "bookmark_add"}
                            </span>
                            <span>{saved ? "In Watchlist" : "Watchlist"}</span>
                          </button>
                          <a
                            href={item.ottUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:bg-light-primary-container font-body text-label-md transition-colors whitespace-nowrap"
                          >
                            <span>Watch on {item.platform}</span>
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              open_in_new
                            </span>
                          </a>
                        </div>
                      </footer>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Right Sticky Rail */}
      <aside className="w-full xl:w-80 shrink-0 bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-lg h-fit xl:sticky xl:top-6">
        <section aria-labelledby="guardrails-heading" className="flex flex-col gap-gutter-sm">
          <h2
            id="guardrails-heading"
            className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Active Safety Filters
          </h2>
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                Strict Family-Safe
              </span>
              <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-sm">
                {strictSafeMode ? "Active" : "Standard"}
              </span>
            </div>
            <div className="flex items-center justify-between pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                Max Rating
              </span>
              <span className="font-body text-label-md text-light-primary dark:text-dark-primary tabular-nums">
                {maxRating}
              </span>
            </div>
            <div className="flex items-center justify-between pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                Spoiler Protection
              </span>
              <span className="font-body text-label-md text-light-primary dark:text-dark-primary">
                {hideSpoilers ? "Hidden" : "Shown"}
              </span>
            </div>
          </div>
        </section>

        <section aria-labelledby="optimiser-heading" className="flex flex-col gap-gutter-sm">
          <h2
            id="optimiser-heading"
            className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Subscription Optimiser
          </h2>
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-body text-label-md text-light-primary dark:text-dark-primary tabular-nums">
              {includedCount} of {displayedResults.length} included in your plans
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Matched across your subscribed services ({subscribedPlatforms.slice(0, 3).join(", ")}) with no extra rental cost.
            </p>
          </div>
        </section>

        <section aria-labelledby="recent-searches-heading" className="flex flex-col gap-gutter-sm">
          <h2
            id="recent-searches-heading"
            className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Recent Searches
          </h2>
          <div className="flex flex-col gap-gutter-xs">
            {recentSearches.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => runSearch(item)}
                className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md font-body text-body-sm text-light-on-surface dark:text-dark-on-surface transition-colors cursor-pointer"
              >
                {item}
              </button>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
