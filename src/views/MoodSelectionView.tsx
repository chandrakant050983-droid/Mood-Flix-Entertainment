import React, { useMemo, useState } from "react";
import { SafeArtwork } from "../components/SafeArtwork";
import { useChitra } from "../context/ChitraContext";
import { ALL_TWELVE_MOODS } from "../data/catalog";
import type { AISearchResultCard, FeedbackLabel, MoodId } from "../types/chitra";

const EXAMPLE_PROMPTS = [
  {
    label: "Stressful day → Relaxing",
    prompt: "I had a stressful day. Suggest something relaxing.",
  },
  {
    label: "Intelligent mystery, zero gore",
    prompt: "Intelligent crime thriller without disturbing scenes.",
  },
  {
    label: "Inspirational true story",
    prompt: "I want an inspirational movie based on real events.",
  },
];

export function MoodSelectionView() {
  const {
    safeCatalog,
    openInspector,
    feedbackMap,
    submitFeedback,
    weekendPlan,
    familyVotes,
    castVote,
    askChitraAI,
  } = useChitra();

  const [selectedMood, setSelectedMood] = useState<MoodId>("relaxing");
  const [customPrompt, setCustomPrompt] = useState("");
  const [group, setGroup] = useState("Whole Family");
  const [duration, setDuration] = useState("Any Duration");
  const [statusLabel, setStatusLabel] = useState("Selected: Relaxing / Feel-good");

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResults, setAiResults] = useState<AISearchResultCard[] | null>(null);

  const matchedCatalog = useMemo(() => {
    const filtered = safeCatalog.filter((item) => item.moods.includes(selectedMood));
    if (filtered.length > 0) return filtered.slice(0, 4);
    return safeCatalog.slice(0, 2);
  }, [safeCatalog, selectedMood]);

  const handleSelectMoodTile = (mood: (typeof ALL_TWELVE_MOODS)[number]) => {
    setSelectedMood(mood.id);
    setStatusLabel(`Selected: ${mood.fullName}`);
    setAiResults(null);
    setAiError(null);
  };

  const handleGenerate = async (promptOverride?: string) => {
    const query = (promptOverride ?? customPrompt).trim();
    const activeMoodObj = ALL_TWELVE_MOODS.find((m) => m.id === selectedMood);
    const moodName = activeMoodObj?.fullName || "Relaxing / Feel-good";

    setAiLoading(true);
    setAiError(null);
    try {
      const response = await askChitraAI({
        query: query || `Recommend family-safe picks for mood: ${moodName}`,
        mood: moodName,
        group,
        duration,
      });
      setAiResults(response.results);
      setStatusLabel(
        query
          ? `Matched: "${query.slice(0, 32)}${query.length > 32 ? "..." : ""}"`
          : `AI Curated: ${moodName}`
      );
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : "Could not generate mood picks.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleGenerate();
  };

  const totalVotes = familyVotes.reduce((sum, v) => sum + v.votes, 0);

  return (
    <div className="flex flex-col xl:flex-row gap-gutter-xl">
      <div className="flex-1 min-w-0 flex flex-col gap-gutter-xl">
        {/* Header */}
        <section aria-labelledby="mood-heading" className="flex flex-col gap-gutter-xs">
          <h1
            id="mood-heading"
            className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            Mood Selection Studio
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
            Pick one or more moods below, or describe how you feel in your own words. Chitra blends your current mood with your watch history while keeping Strict Family-Safe Mode active.
          </p>
        </section>

        {/* Custom Natural-Language Mood Prompt Card */}
        <section
          aria-label="Custom mood prompt"
          className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Describe your mood in plain words
            </h2>
            <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-sm">
              Family-Safe Filter Locked
            </span>
          </div>

          <form onSubmit={handleFormSubmit} className="flex flex-col gap-gutter-md">
            <textarea
              rows={2}
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              aria-label="Describe your current mood or viewing request"
              placeholder="e.g. 'I had a stressful day. Suggest something relaxing.' or 'I want an intelligent crime thriller without disturbing scenes.'"
              className="w-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:ring-2 focus:ring-light-primary focus:border-light-primary focus:outline-none"
            />

            {/* Context Controls */}
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <label className="inline-flex items-center gap-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-full px-gutter-md py-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Group:
                  </span>
                  <select
                    aria-label="Watching group"
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                    className="bg-transparent border-none p-0 pr-2 font-body text-label-md text-light-on-surface dark:text-dark-on-surface focus:ring-0 focus:outline-none"
                  >
                    <option value="Whole Family">Whole Family</option>
                    <option value="Couple">Couple</option>
                    <option value="Solo">Solo</option>
                    <option value="Kids & Parents">Kids &amp; Parents</option>
                  </select>
                </label>

                <label className="inline-flex items-center gap-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-full px-gutter-md py-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Time:
                  </span>
                  <select
                    aria-label="Available viewing time"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="bg-transparent border-none p-0 pr-2 font-body text-label-md text-light-on-surface dark:text-dark-on-surface focus:ring-0 focus:outline-none"
                  >
                    <option value="Any Duration">Any Duration</option>
                    <option value="Under 45 min">Under 45 min</option>
                    <option value="Under 2 hours">Under 2 hours</option>
                    <option value="Weekend Series">Weekend Series</option>
                  </select>
                </label>
              </div>

              <button
                type="submit"
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-10 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:bg-light-primary-container font-body text-label-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  auto_awesome
                </span>
                <span>{aiLoading ? "Generating..." : "Generate Mood Picks"}</span>
              </button>
            </div>
          </form>

          {/* Example Prompts */}
          <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1">
              Try:
            </span>
            {EXAMPLE_PROMPTS.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => {
                  setCustomPrompt(ex.prompt);
                  handleGenerate(ex.prompt);
                }}
                className="px-gutter-sm py-1 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container font-body text-body-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer whitespace-nowrap"
              >
                {ex.label}
              </button>
            ))}
          </div>

          {aiError && (
            <div
              role="alert"
              className="rounded-md bg-light-error-container text-light-on-error-container px-gutter-md py-gutter-sm font-body text-body-sm"
            >
              {aiError}
            </div>
          )}
        </section>

        {/* All 12 Moods Grid */}
        <section aria-labelledby="mood-grid-heading" className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2
              id="mood-grid-heading"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Choose from 12 Moods
            </h2>
            <span className="font-body text-label-md text-light-primary dark:text-dark-primary">
              {statusLabel}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
            {ALL_TWELVE_MOODS.map((mood) => {
              const active = selectedMood === mood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectMoodTile(mood)}
                  className={`p-gutter-md rounded-md text-left flex flex-col gap-gutter-xs transition-colors cursor-pointer ${
                    active
                      ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                      : "bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[22px] ${
                      active
                        ? ""
                        : mood.accentTone === "secondary"
                        ? "text-light-secondary dark:text-dark-secondary"
                        : "text-light-primary dark:text-dark-primary"
                    }`}
                    aria-hidden="true"
                  >
                    {mood.icon}
                  </span>
                  <span className="font-headline text-title-md">{mood.title}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Live Mood-Matched Results */}
        <section aria-labelledby="mood-results-heading" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2
              id="mood-results-heading"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              {aiResults ? "AI Mood Matches" : "Matched for Your Mood"}
            </h2>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Safety Verified · India
            </span>
          </div>

          {aiLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-72 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/40 animate-pulse"
                />
              ))}
            </div>
          ) : aiResults ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              {aiResults.map((rec) => (
                <article
                  key={rec.id}
                  className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 overflow-hidden shadow-sm flex flex-col"
                >
                  <SafeArtwork
                    src={rec.posterUrl}
                    alt={rec.title}
                    title={rec.title}
                    subtitle={`${rec.platform} · ${rec.rating}`}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1 justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                          {rec.title}
                        </h3>
                        <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-sm tabular-nums shrink-0">
                          {rec.rating} · {rec.imdb.toFixed(1)} IMDb
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 tabular-nums">
                        {rec.platform} · {rec.language} · {rec.duration} · Verified {rec.verifiedDate}
                      </p>
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-sm">
                        {rec.whyRecommended}
                      </p>
                    </div>
                    {rec.catalogId && (
                      <div className="pt-gutter-sm border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex justify-end">
                        <button
                          type="button"
                          onClick={() => openInspector(rec.catalogId!)}
                          className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-sm cursor-pointer"
                        >
                          Inspect Safety
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              {matchedCatalog.map((item) => {
                const currentFb = feedbackMap[item.id];
                const feedbackBtns: FeedbackLabel[] = [
                  "Loved it",
                  "Too slow",
                  "Not interested",
                ];
                return (
                  <article
                    key={item.id}
                    className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 overflow-hidden shadow-sm flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => openInspector(item)}
                      className="text-left cursor-pointer block w-full"
                    >
                      <SafeArtwork
                        src={item.posterUrl}
                        alt={item.posterAlt}
                        title={item.title}
                        subtitle={`${item.platform} · ${item.rating}`}
                        className="w-full h-44 object-cover"
                      />
                    </button>
                    <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1 justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-gutter-xs">
                          <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                            {item.title}
                          </h3>
                          <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-sm tabular-nums shrink-0">
                            {item.rating} · {item.imdb.toFixed(1)} IMDb
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 tabular-nums">
                          {item.platform} · {item.language} · {item.duration} · Verified {item.verifiedDate}
                        </p>
                        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-sm">
                          {item.whyRecommended}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                        <div className="flex flex-wrap items-center gap-gutter-xs">
                          {feedbackBtns.map((fb) => (
                            <button
                              key={fb}
                              type="button"
                              onClick={() => submitFeedback(item.id, fb)}
                              className={`px-gutter-sm py-1 rounded-full font-body text-label-sm transition-colors cursor-pointer ${
                                currentFb === fb
                                  ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                                  : "bg-light-surface-container dark:bg-dark-surface-container-high hover:bg-light-surface-container-high"
                              }`}
                            >
                              {fb}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => openInspector(item)}
                          className="font-body text-label-sm text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                        >
                          Inspect
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Right Rail: Smart Weekend Planner & Family Voting */}
      <aside className="w-full xl:w-80 shrink-0 bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-lg h-fit xl:sticky xl:top-6">
        <section aria-labelledby="planner-heading" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2
              id="planner-heading"
              className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Smart Weekend Planner
            </h2>
            <span className="font-body text-label-sm text-light-primary dark:text-dark-primary">
              Fri–Sun
            </span>
          </div>
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md flex flex-col gap-gutter-sm">
            {weekendPlan.map((slot, idx) => (
              <div
                key={slot.id}
                className={
                  idx > 0
                    ? "pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40"
                    : ""
                }
              >
                <span
                  className={`font-body text-label-sm block ${
                    slot.tone === "secondary"
                      ? "text-light-secondary dark:text-dark-secondary"
                      : "text-light-primary dark:text-dark-primary"
                  }`}
                >
                  {slot.dayLabel}
                </span>
                <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {slot.title}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="voting-heading" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2
              id="voting-heading"
              className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Family Voting
            </h2>
            <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {totalVotes} Votes
            </span>
          </div>
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md flex flex-col gap-gutter-sm">
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Vote for tonight&apos;s family movie:
            </p>
            {familyVotes.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => castVote(opt.id)}
                className={`w-full text-left px-gutter-md py-gutter-sm rounded-sm flex items-center justify-between transition-colors cursor-pointer ${
                  opt.votedByCurrentUser
                    ? "bg-success-container text-on-success-container ring-1 ring-success"
                    : "bg-light-surface-container dark:bg-dark-surface-container-high hover:bg-light-surface-container-high"
                }`}
              >
                <span className="font-body text-label-md">{opt.title}</span>
                <span className="font-mono text-label-sm tabular-nums">
                  {opt.votes} {opt.votes === 1 ? "vote" : "votes"}
                </span>
              </button>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
