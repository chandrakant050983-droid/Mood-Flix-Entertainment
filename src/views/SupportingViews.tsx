import React, { useMemo, useState } from "react";
import { SafeArtwork } from "../components/SafeArtwork";
import { useChitra } from "../context/ChitraContext";
import {
  ALL_TIME_FAVOURITES,
  FAMILY_AVATAR_URL,
  SUBSCRIBED_PLATFORMS_DEFAULT,
} from "../data/catalog";
import type { AgeRating, WatchlistCategory } from "../types/chitra";

export function DiscoverView() {
  const { safeCatalog, openInspector, isInWatchlist, toggleWatchlist } = useChitra();
  const [langFilter, setLangFilter] = useState("All");
  const [platformFilter, setPlatformFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const languages = ["All", "Hindi", "English", "Tamil / Hindi"];
  const platforms = ["All", ...SUBSCRIBED_PLATFORMS_DEFAULT];

  const filtered = useMemo(() => {
    return safeCatalog.filter((item) => {
      if (langFilter !== "All" && !item.language.includes(langFilter.replace(" / Hindi", ""))) {
        return false;
      }
      if (platformFilter !== "All" && item.platform !== platformFilter) {
        return false;
      }
      if (
        searchTerm.trim() &&
        !item.title.toLowerCase().includes(searchTerm.trim().toLowerCase()) &&
        !item.genreLabel.toLowerCase().includes(searchTerm.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [safeCatalog, langFilter, platformFilter, searchTerm]);

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            Discover India OTT
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Browse all safety-verified movies and series available across Indian streaming services.
          </p>
        </div>
        <span className="font-body text-label-md text-light-primary dark:text-dark-primary tabular-nums">
          {filtered.length} Verified Titles
        </span>
      </header>

      <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter by title or genre..."
          aria-label="Filter catalog by title or genre"
          className="flex-1 min-w-[200px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-body-md"
        />
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            aria-label="Filter by language"
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            className="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-label-md"
          >
            {languages.map((l) => (
              <option key={l} value={l}>
                Language: {l}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by OTT platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-label-md"
          >
            {platforms.map((p) => (
              <option key={p} value={p}>
                Platform: {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No titles match these filters under your active safety rules.
          </p>
          <button
            type="button"
            onClick={() => {
              setLangFilter("All");
              setPlatformFilter("All");
              setSearchTerm("");
            }}
            className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-md cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {filtered.map((item) => {
            const saved = isInWatchlist(item.id);
            return (
              <article
                key={item.id}
                className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <SafeArtwork
                    src={item.posterUrl}
                    alt={item.posterAlt}
                    title={item.title}
                    subtitle={`${item.platform} · ${item.rating}`}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-gutter-md flex flex-col gap-gutter-xs">
                    <div className="flex items-start justify-between gap-gutter-xs">
                      <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {item.title}
                      </h2>
                      <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-sm shrink-0">
                        {item.rating}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {item.platform} · {item.language} · {item.imdb.toFixed(1)} IMDb
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                      {item.whyRecommended}
                    </p>
                  </div>
                </div>
                <div className="px-gutter-md pb-gutter-md pt-gutter-xs flex items-center justify-between gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => toggleWatchlist(item.id)}
                    className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                  >
                    {saved ? "Saved" : "+ Watchlist"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openInspector(item)}
                    className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-sm cursor-pointer"
                  >
                    Inspect
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function WatchlistView() {
  const { watchlist, catalog, openInspector, toggleWatchlist, setActiveRoute } =
    useChitra();
  const [catFilter, setCatFilter] = useState<"All" | WatchlistCategory>("All");

  const entries = useMemo(() => {
    return watchlist
      .filter((w) => catFilter === "All" || w.category === catFilter)
      .map((w) => ({
        entry: w,
        media: catalog.find((c) => c.id === w.titleId),
      }))
      .filter((x) => Boolean(x.media));
  }, [watchlist, catalog, catFilter]);

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface">
            Your Watchlist
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Organised across Watch Next, Family Watchlist, and Weekend Queue.
          </p>
        </div>
        <div className="flex flex-wrap gap-gutter-xs">
          {(["All", "Watch Next", "Family Watchlist", "Weekend Queue"] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-md cursor-pointer whitespace-nowrap ${
                  catFilter === cat
                    ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                    : "bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant"
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
      </header>

      {entries.length === 0 ? (
        <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <p className="font-body text-body-md text-light-on-surface-variant">
            No saved titles in this category yet.
          </p>
          <button
            type="button"
            onClick={() => setActiveRoute("discover")}
            className="px-gutter-lg py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-md cursor-pointer"
          >
            Browse Discover
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {entries.map(({ entry, media }) => {
            if (!media) return null;
            return (
              <article
                key={entry.titleId}
                className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-lg border border-light-outline-variant/60 p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary">
                      {entry.category} · Added {entry.addedAt}
                    </span>
                    <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface mt-0.5">
                      {media.title}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {media.platform} · {media.language} · {media.duration} · {media.rating}
                    </p>
                  </div>
                  <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-sm tabular-nums">
                    {media.imdb.toFixed(1)} IMDb
                  </span>
                </div>
                <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant/40">
                  <button
                    type="button"
                    onClick={() => toggleWatchlist(media.id)}
                    className="font-body text-label-md text-light-secondary hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                  <button
                    type="button"
                    onClick={() => openInspector(media)}
                    className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-md cursor-pointer"
                  >
                    Inspect &amp; Watch
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function WatchHistoryView() {
  const { watchHistory } = useChitra();
  const [profileFilter, setProfileFilter] = useState("All");
  const profiles = ["All", "Rohan & Priya", "Aarav", "Diya"];

  const rows = watchHistory.filter(
    (item) => profileFilter === "All" || item.profileName === profileFilter
  );

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface">
            Watch History
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Complete viewing log used to personalise mood picks and verify child safety.
          </p>
        </div>
        <div className="flex flex-wrap gap-gutter-xs">
          {profiles.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setProfileFilter(p)}
              className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-md cursor-pointer ${
                profileFilter === p
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </header>

      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-lg border border-light-outline-variant/60 overflow-hidden">
        <div className="divide-y divide-light-outline-variant/40">
          {rows.map((row) => (
            <div
              key={row.id}
              className="p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
            >
              <div>
                <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {row.title}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {row.profileName} · {row.watchedAt} · {row.platform} · {row.status}
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {row.userRating && (
                  <span className="font-body text-label-md text-light-primary dark:text-dark-primary tabular-nums">
                    {row.userRating}
                  </span>
                )}
                <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-sm">
                  {row.rating}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function NotificationsView() {
  const {
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    openInspector,
    setActiveRoute,
  } = useChitra();

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface">
            Notifications
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Watchlist availability, new season alerts, and parental approval requests.
          </p>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant font-body text-label-md cursor-pointer"
        >
          Mark all read
        </button>
      </header>

      <div className="flex flex-col gap-gutter-md">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`rounded-lg border p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md ${
              n.read
                ? "bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant/40"
                : "bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant shadow-sm"
            }`}
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className={`font-body text-label-md ${
                    n.tone === "secondary"
                      ? "text-light-secondary dark:text-dark-secondary"
                      : "text-light-primary dark:text-dark-primary"
                  }`}
                >
                  {n.category}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  · {n.timestamp}
                </span>
                {!n.read && (
                  <span className="font-body text-label-sm text-light-secondary">
                    · Unread
                  </span>
                )}
              </div>
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                {n.title}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {n.message}
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm">
              {!n.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="font-body text-label-md text-light-on-surface-variant hover:underline cursor-pointer"
                >
                  Mark read
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  markNotificationRead(n.id);
                  if (n.relatedTitleId) {
                    openInspector(n.relatedTitleId);
                  } else {
                    setActiveRoute("parental-controls");
                  }
                }}
                className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-md cursor-pointer"
              >
                {n.relatedTitleId ? "Inspect Title" : "Review"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProfileView() {
  const { subscribedPlatforms, togglePlatform, maxRating } = useChitra();

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex items-center gap-gutter-md">
        <SafeArtwork
          src={FAMILY_AVATAR_URL}
          alt="Rohan and Priya family profile"
          variant="avatar"
          className="w-16 h-16 rounded-full object-cover border border-light-outline-variant"
        />
        <div>
          <h1 className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface">
            Rohan &amp; Priya
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Family Viewing Mode · India · Max {maxRating}
          </p>
        </div>
      </header>

      <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Subscribed Indian OTT Plans
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Chitra&apos;s Subscription Optimiser prioritises titles included in your active plans.
          </p>
        </div>
        <div className="flex flex-wrap gap-gutter-sm">
          {SUBSCRIBED_PLATFORMS_DEFAULT.map((platform) => {
            const active = subscribedPlatforms.includes(platform);
            return (
              <button
                key={platform}
                type="button"
                aria-pressed={active}
                onClick={() => togglePlatform(platform)}
                className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-md transition-colors cursor-pointer ${
                  active
                    ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                    : "bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant text-light-on-surface"
                }`}
              >
                {active ? `✓ ${platform}` : platform}
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          All-Time Favourites
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {ALL_TIME_FAVOURITES.map((fav) => (
            <div
              key={fav.title}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md border border-light-outline-variant/60 p-gutter-md flex items-center justify-between"
            >
              <div>
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {fav.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {fav.subtitle}
                </p>
              </div>
              <span className="font-mono text-label-md text-light-primary tabular-nums">
                {fav.rewatchCount}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function SettingsView() {
  const {
    darkMode,
    toggleDarkMode,
    strictSafeMode,
    setStrictSafeMode,
    maxRating,
    setMaxRating,
    hideSpoilers,
    setHideSpoilers,
    parentPinCode,
    setParentPinCode,
  } = useChitra();

  const [pinDraft, setPinDraft] = useState("");
  const [pinSavedMsg, setPinSavedMsg] = useState(false);

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (/^\d{4}$/.test(pinDraft.trim())) {
      setParentPinCode(pinDraft.trim());
      setPinDraft("");
      setPinSavedMsg(true);
      setTimeout(() => setPinSavedMsg(false), 3000);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-xl max-w-3xl">
      <header>
        <h1 className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface">
          Settings
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Configure Living Room appearance, spoiler protection, and default CBFC limits.
        </p>
      </header>

      <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Living Room Theme
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Switch between Warm Daylight and Evening Cinema mode.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleDarkMode}
            className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-body text-label-md cursor-pointer whitespace-nowrap"
          >
            {darkMode ? "Switch to Light" : "Switch to Dark"}
          </button>
        </div>

        <div className="pt-gutter-md border-t border-light-outline-variant/40 flex items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Strict Family-Safe Mode
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Exclude explicit scenes, graphic violence, and strong profanity across all searches.
            </p>
          </div>
          <input
            type="checkbox"
            aria-label="Strict Family-Safe Mode"
            checked={strictSafeMode}
            onChange={(e) => setStrictSafeMode(e.target.checked)}
            className="h-5 w-5 rounded text-light-primary focus:ring-light-primary cursor-pointer"
          />
        </div>

        <div className="pt-gutter-md border-t border-light-outline-variant/40 flex items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Hide Plot Spoilers
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Keep synopsis and AI explanations completely spoiler-free.
            </p>
          </div>
          <input
            type="checkbox"
            aria-label="Hide Plot Spoilers"
            checked={hideSpoilers}
            onChange={(e) => setHideSpoilers(e.target.checked)}
            className="h-5 w-5 rounded text-light-primary focus:ring-light-primary cursor-pointer"
          />
        </div>

        <div className="pt-gutter-md border-t border-light-outline-variant/40 flex items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Default India CBFC Cap
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Applies to Family Viewing Mode across Home, Mood Studio, and AI Search.
            </p>
          </div>
          <select
            aria-label="Default India CBFC Cap"
            value={maxRating}
            onChange={(e) => setMaxRating(e.target.value as AgeRating)}
            className="rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-label-md"
          >
            <option value="U">U</option>
            <option value="UA 7+">UA 7+</option>
            <option value="UA 13+">UA 13+</option>
            <option value="UA 16+">UA 16+</option>
          </select>
        </div>

        <form
          onSubmit={handleSavePin}
          className="pt-gutter-md border-t border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div>
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Parent PIN Code
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Current PIN: {parentPinCode} · Enter a new 4-digit PIN to update.
            </p>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <input
              type="password"
              maxLength={4}
              value={pinDraft}
              onChange={(e) => setPinDraft(e.target.value)}
              placeholder="New 4 digits"
              aria-label="New 4-digit parent PIN"
              className="w-32 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-body-sm text-center"
            />
            <button
              type="submit"
              className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-md cursor-pointer"
            >
              Update
            </button>
          </div>
          {pinSavedMsg && (
            <span className="w-full font-body text-body-sm text-success">
              Parent PIN updated successfully.
            </span>
          )}
        </form>
      </div>
    </div>
  );
}
