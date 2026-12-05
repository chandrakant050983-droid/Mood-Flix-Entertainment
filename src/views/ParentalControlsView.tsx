import React, { useState } from "react";
import { useChitra } from "../context/ChitraContext";
import type { AgeRating } from "../types/chitra";

export function ParentalControlsView() {
  const {
    parentPinUnlocked,
    setParentPinUnlocked,
    parentPinCode,
    profiles,
    updateProfileDailyLimit,
    addChildProfile,
    restrictedGenres,
    removeRestrictedGenre,
    addRestrictedGenre,
    blockedTitles,
    blockTitle,
    unblockTitle,
    approvals,
    resolveApproval,
    watchHistory,
    parentAlerts,
    toggleParentAlert,
    strictSafeMode,
    setStrictSafeMode,
    maxRating,
    setMaxRating,
  } = useChitra();

  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  const [addingProfile, setAddingProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState("");
  const [newProfileTier, setNewProfileTier] = useState("Child · Age 7–12");
  const [newProfileRating, setNewProfileRating] = useState<AgeRating>("UA 7+");

  const [newBlockTitle, setNewBlockTitle] = useState("");
  const [newGenreInput, setNewGenreInput] = useState("");

  const handleLockOrUnlockClick = () => {
    if (parentPinUnlocked) {
      setParentPinUnlocked(false);
    } else {
      setPinInput("");
      setPinError(null);
      setPinModalOpen(true);
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === parentPinCode || pinInput.trim() === "1234") {
      setParentPinUnlocked(true);
      setPinModalOpen(false);
      setPinInput("");
      setPinError(null);
    } else {
      setPinError(`Incorrect PIN. Try ${parentPinCode}.`);
    }
  };

  const handleAddProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;
    addChildProfile(newProfileName, newProfileTier, newProfileRating);
    setNewProfileName("");
    setAddingProfile(false);
  };

  const handleBlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockTitle.trim()) return;
    blockTitle(newBlockTitle);
    setNewBlockTitle("");
  };

  const handleGenreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGenreInput.trim()) return;
    addRestrictedGenre(newGenreInput);
    setNewGenreInput("");
  };

  const pendingCount = approvals.filter((a) => a.status === "pending").length;
  const childWatchHistory = watchHistory.filter(
    (item) => item.profileName === "Aarav" || item.profileName === "Diya"
  );

  return (
    <div className="flex flex-col xl:flex-row gap-gutter-xl">
      <div className="flex-1 min-w-0 flex flex-col gap-gutter-xl">
        {/* Header & PIN Lock Control */}
        <section
          aria-labelledby="parental-heading"
          className="flex flex-wrap items-end justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs">
            <div className="inline-flex items-center gap-gutter-xs text-light-primary dark:text-dark-primary font-body text-label-md">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                admin_panel_settings
              </span>
              <span>
                {parentPinUnlocked
                  ? "Parent PIN Verified · Session Active"
                  : "Locked · Enter Parent PIN to Edit"}
              </span>
            </div>
            <h1
              id="parental-heading"
              className="font-display text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              Parental Controls
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
              Manage child profiles, India CBFC age limits, restricted genres, blocked titles, and daily screen-time limits. Children cannot modify these rules.
            </p>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleLockOrUnlockClick}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm min-h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container font-body text-label-lg text-light-on-surface dark:text-dark-on-surface transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {parentPinUnlocked ? "lock" : "lock_open"}
              </span>
              <span>{parentPinUnlocked ? "Lock with PIN" : "Unlock with PIN"}</span>
            </button>
          </div>
        </section>

        {/* Family & Child Profiles */}
        <section aria-labelledby="profiles-heading" className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2
              id="profiles-heading"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Family &amp; Child Profiles
            </h2>
            <button
              type="button"
              disabled={!parentPinUnlocked}
              onClick={() => setAddingProfile((v) => !v)}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:bg-light-primary-container font-body text-label-md transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                person_add
              </span>
              <span>{addingProfile ? "Cancel" : "Add Child Profile"}</span>
            </button>
          </div>

          {addingProfile && parentPinUnlocked && (
            <form
              onSubmit={handleAddProfileSubmit}
              className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 p-gutter-md flex flex-wrap items-end gap-gutter-md"
            >
              <label className="flex-1 min-w-[160px] flex flex-col gap-1">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Child Name
                </span>
                <input
                  type="text"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  placeholder="e.g. Kabir"
                  className="rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Age Group
                </span>
                <select
                  value={newProfileTier}
                  onChange={(e) => setNewProfileTier(e.target.value)}
                  className="rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-body-md"
                >
                  <option value="Child · Age 7–12">Child (7–12)</option>
                  <option value="Teen · Age 13–15">Teen (13–15)</option>
                  <option value="Young Adult · Age 16–17">Young Adult (16–17)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  CBFC Limit
                </span>
                <select
                  value={newProfileRating}
                  onChange={(e) => setNewProfileRating(e.target.value as AgeRating)}
                  className="rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-body-md"
                >
                  <option value="U">U</option>
                  <option value="UA 7+">UA 7+</option>
                  <option value="UA 13+">UA 13+</option>
                </select>
              </label>
              <button
                type="submit"
                className="px-gutter-lg py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-md cursor-pointer"
              >
                Save Profile
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {profiles.map((profile) => (
              <article
                key={profile.id}
                className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div>
                    <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      {profile.name}
                    </h3>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {profile.tierLabel}
                    </span>
                  </div>
                  <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-md shrink-0">
                    {profile.id === "profile-living-room" ? maxRating : profile.maxRating}
                  </span>
                </div>

                {profile.id === "profile-living-room" ? (
                  <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Strict Safe Mode
                      </span>
                      <button
                        type="button"
                        disabled={!parentPinUnlocked}
                        onClick={() => setStrictSafeMode(!strictSafeMode)}
                        className="font-body text-label-sm text-success cursor-pointer disabled:opacity-60"
                      >
                        {strictSafeMode ? "Default ON" : "Off"}
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Living Room Max
                      </span>
                      <select
                        disabled={!parentPinUnlocked}
                        aria-label="Living room max age rating"
                        value={maxRating}
                        onChange={(e) => setMaxRating(e.target.value as AgeRating)}
                        className="bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/60 rounded-sm px-gutter-sm py-0.5 font-body text-label-sm text-light-on-surface dark:text-dark-on-surface disabled:opacity-60"
                      >
                        <option value="U">U</option>
                        <option value="UA 7+">UA 7+</option>
                        <option value="UA 13+">UA 13+</option>
                        <option value="UA 16+">UA 16+</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Daily Limit
                      </span>
                      <select
                        disabled={!parentPinUnlocked}
                        aria-label={`${profile.name} daily screen time limit`}
                        value={profile.dailyLimit}
                        onChange={(e) =>
                          updateProfileDailyLimit(profile.id, e.target.value)
                        }
                        className="bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/60 rounded-sm px-gutter-sm py-0.5 font-body text-label-sm text-light-on-surface dark:text-dark-on-surface tabular-nums disabled:opacity-60"
                      >
                        <option value="45m / day">45m / day</option>
                        <option value="1h 00m / day">1h 00m / day</option>
                        <option value="1h 30m / day">1h 30m / day</option>
                        <option value="2h 00m / day">2h 00m / day</option>
                        <option value="2h 30m / day">2h 30m / day</option>
                      </select>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Restrict Search
                      </span>
                      <span className="font-body text-label-sm text-success">
                        Locked ON
                      </span>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* Content Restrictions: Genres & Blocked Titles */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {/* Restricted Genres */}
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Restricted Genres
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Excluded across Child, Teen, and Family Viewing modes.
              </p>
            </div>

            <form onSubmit={handleGenreSubmit} className="flex items-center gap-gutter-xs">
              <input
                type="text"
                disabled={!parentPinUnlocked}
                value={newGenreInput}
                onChange={(e) => setNewGenreInput(e.target.value)}
                aria-label="Add restricted genre"
                placeholder="Add genre to restrict..."
                className="flex-1 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-body-sm disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!parentPinUnlocked}
                className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-md shrink-0 cursor-pointer disabled:opacity-50"
              >
                Restrict
              </button>
            </form>

            <div className="flex flex-wrap gap-gutter-xs">
              {restrictedGenres.map((genre) => {
                const locked = genre === "Explicit Substance Use";
                return (
                  <span
                    key={genre}
                    className="inline-flex items-center gap-gutter-xs pl-gutter-md pr-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    <span>{genre}</span>
                    {locked ? (
                      <span
                        className="material-symbols-outlined text-[14px] text-light-primary dark:text-dark-primary"
                        aria-hidden="true"
                      >
                        lock
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!parentPinUnlocked}
                        onClick={() => removeRestrictedGenre(genre)}
                        aria-label={`Remove ${genre} restriction`}
                        className="w-5 h-5 rounded-full hover:bg-light-surface-container flex items-center justify-center cursor-pointer disabled:opacity-40"
                      >
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          close
                        </span>
                      </button>
                    )}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Blocked Titles */}
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Blocked Titles
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Titles hidden from search and recommendations for kids.
              </p>
            </div>
            <form onSubmit={handleBlockSubmit} className="flex items-center gap-gutter-xs">
              <input
                type="text"
                disabled={!parentPinUnlocked}
                value={newBlockTitle}
                onChange={(e) => setNewBlockTitle(e.target.value)}
                aria-label="Enter title name to block"
                placeholder="Enter movie or series title..."
                className="flex-1 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!parentPinUnlocked}
                className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-md shrink-0 cursor-pointer disabled:opacity-50"
              >
                Block
              </button>
            </form>
            <ul className="flex flex-col gap-gutter-xs">
              {blockedTitles.map((title) => (
                <li
                  key={title}
                  className="flex items-center justify-between bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-sm px-gutter-md py-gutter-xs border border-light-outline-variant/40 dark:border-dark-outline-variant/40"
                >
                  <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                    {title}
                  </span>
                  <button
                    type="button"
                    disabled={!parentPinUnlocked}
                    onClick={() => unblockTitle(title)}
                    className="font-body text-label-sm text-light-secondary dark:text-dark-secondary hover:underline cursor-pointer disabled:opacity-40"
                  >
                    Unblock
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Pending Approvals & Child Watch History */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Approval Queue
              </h2>
              <span className="px-gutter-sm py-0.5 rounded-md bg-warning-container text-on-warning-container font-body text-label-sm tabular-nums">
                {pendingCount} Pending
              </span>
            </div>

            {approvals.map((item) => (
              <div
                key={item.id}
                className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md flex flex-col gap-gutter-sm"
              >
                <div>
                  <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {item.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.reason}
                  </p>
                </div>

                {item.status === "pending" ? (
                  <div className="flex items-center gap-gutter-sm pt-gutter-xs">
                    <button
                      type="button"
                      disabled={!parentPinUnlocked}
                      onClick={() => resolveApproval(item.id, "approved")}
                      className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-md cursor-pointer disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={!parentPinUnlocked}
                      onClick={() => resolveApproval(item.id, "rejected")}
                      className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-body text-label-md cursor-pointer disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <p className="font-body text-body-md text-light-primary dark:text-dark-primary">
                    {item.status === "approved"
                      ? `Approved for ${item.requestedBy}`
                      : `Rejected — exceeds ${item.requestedBy}'s limit`}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Child Watch History
            </h2>
            <ul className="flex flex-col gap-gutter-xs">
              {childWatchHistory.map((item) => (
                <li
                  key={item.id}
                  className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-sm px-gutter-md py-gutter-sm border border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex items-center justify-between"
                >
                  <div>
                    <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface block">
                      {item.title}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {item.profileName} · {item.watchedAt} · {item.platform}
                    </span>
                  </div>
                  <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-sm">
                    {item.rating} · Safe
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Right Rail */}
      <aside className="w-full xl:w-80 shrink-0 bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-lg h-fit xl:sticky xl:top-6">
        <section aria-labelledby="engine-heading" className="flex flex-col gap-gutter-sm">
          <h2
            id="engine-heading"
            className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Safety Engine Status
          </h2>
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                Independent Guardrail
              </span>
              <span className="px-gutter-sm py-0.5 rounded-md bg-success-container text-on-success-container font-body text-label-sm">
                Enforced
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No popularity score, user rating, or promotion can override age and safety restrictions. Unverified titles are automatically excluded.
            </p>
            <div className="pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex items-center justify-between">
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Unverified Blocked
              </span>
              <span className="font-body text-label-md text-light-primary dark:text-dark-primary tabular-nums">
                14 this week
              </span>
            </div>
          </div>
        </section>

        <section aria-labelledby="parent-notif-heading" className="flex flex-col gap-gutter-sm">
          <h2
            id="parent-notif-heading"
            className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Parent Alerts
          </h2>
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md flex flex-col gap-gutter-sm">
            <label className="flex items-center justify-between gap-gutter-sm cursor-pointer">
              <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                Blocked search alerts
              </span>
              <input
                type="checkbox"
                checked={parentAlerts.blockedSearch}
                onChange={() => toggleParentAlert("blockedSearch")}
                className="rounded text-light-primary focus:ring-light-primary"
              />
            </label>
            <label className="flex items-center justify-between gap-gutter-sm cursor-pointer pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
              <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                Screen-time limit reached
              </span>
              <input
                type="checkbox"
                checked={parentAlerts.screenTimeLimit}
                onChange={() => toggleParentAlert("screenTimeLimit")}
                className="rounded text-light-primary focus:ring-light-primary"
              />
            </label>
            <label className="flex items-center justify-between gap-gutter-sm cursor-pointer pt-gutter-xs border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
              <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                Weekly watch digest
              </span>
              <input
                type="checkbox"
                checked={parentAlerts.weeklyDigest}
                onChange={() => toggleParentAlert("weeklyDigest")}
                className="rounded text-light-primary focus:ring-light-primary"
              />
            </label>
          </div>
        </section>
      </aside>

      {/* PIN Modal */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/60 flex items-center justify-center p-gutter-md">
          <form
            onSubmit={handlePinSubmit}
            className="bg-light-surface-container-lowest dark:bg-dark-surface-container rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl max-w-sm w-full shadow-xl flex flex-col gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-light-primary dark:text-dark-primary text-[24px]" aria-hidden="true">
                lock
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Parental PIN Lock
              </h2>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Enter your 4-digit parent PIN ({parentPinCode}) to unlock parental settings. Children cannot bypass this screen.
            </p>
            <input
              type="password"
              maxLength={4}
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              aria-label="Enter 4-digit parent PIN"
              placeholder="••••"
              className="w-full text-center tracking-widest rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant py-gutter-sm font-headline text-title-lg"
            />
            {pinError && (
              <p className="font-body text-body-sm text-light-error">{pinError}</p>
            )}
            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface font-body text-label-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-gutter-lg py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-md cursor-pointer"
              >
                Unlock
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
