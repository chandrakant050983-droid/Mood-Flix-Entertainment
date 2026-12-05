import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  CATALOG,
  INITIAL_APPROVALS,
  INITIAL_CHILD_PROFILES,
  INITIAL_CONTINUE_WATCHING,
  INITIAL_FAMILY_VOTES,
  INITIAL_NOTIFICATIONS,
  INITIAL_WATCH_HISTORY,
  INITIAL_WATCHLIST,
  INITIAL_WEEKEND_PLAN,
  SUBSCRIBED_PLATFORMS_DEFAULT,
} from "../data/catalog";
import type {
  AISearchResultCard,
  AgeRating,
  ApprovalRequest,
  ChildProfile,
  ContinueWatchingItem,
  FamilyVoteOption,
  FeedbackLabel,
  MediaTitle,
  NavRouteId,
  NotificationItem,
  WatchHistoryEntry,
  WatchlistCategory,
  WatchlistEntry,
  WeekendPlanSlot,
} from "../types/chitra";

interface ChitraContextValue {
  activeRoute: NavRouteId;
  setActiveRoute: (route: NavRouteId) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;

  // Family safety & parental controls
  strictSafeMode: boolean;
  setStrictSafeMode: (val: boolean) => void;
  maxRating: AgeRating;
  setMaxRating: (rating: AgeRating) => void;
  hideSpoilers: boolean;
  setHideSpoilers: (val: boolean) => void;
  parentPinUnlocked: boolean;
  setParentPinUnlocked: (val: boolean) => void;
  parentPinCode: string;
  setParentPinCode: (code: string) => void;

  profiles: ChildProfile[];
  updateProfileDailyLimit: (profileId: string, limit: string) => void;
  addChildProfile: (name: string, tierLabel: string, rating: AgeRating) => void;
  restrictedGenres: string[];
  removeRestrictedGenre: (genre: string) => void;
  addRestrictedGenre: (genre: string) => void;
  blockedTitles: string[];
  blockTitle: (title: string) => void;
  unblockTitle: (title: string) => void;
  approvals: ApprovalRequest[];
  resolveApproval: (id: string, decision: "approved" | "rejected") => void;
  parentAlerts: {
    blockedSearch: boolean;
    screenTimeLimit: boolean;
    weeklyDigest: boolean;
  };
  toggleParentAlert: (key: "blockedSearch" | "screenTimeLimit" | "weeklyDigest") => void;

  // Subscribed platforms
  subscribedPlatforms: string[];
  togglePlatform: (platform: string) => void;

  // Catalog & filtered catalog
  catalog: MediaTitle[];
  safeCatalog: MediaTitle[];

  // Inspector drawer
  inspectedTitle: MediaTitle | null;
  openInspector: (titleOrId: string | MediaTitle) => void;
  closeInspector: () => void;
  feedbackMap: Record<string, FeedbackLabel>;
  submitFeedback: (titleId: string, label: FeedbackLabel) => void;

  // Watchlist, History, Notifications, Continue Watching
  watchlist: WatchlistEntry[];
  isInWatchlist: (titleId: string) => boolean;
  toggleWatchlist: (titleId: string, category?: WatchlistCategory) => void;
  continueWatching: ContinueWatchingItem[];
  watchHistory: WatchHistoryEntry[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;

  // Weekend planner & family voting
  weekendPlan: WeekendPlanSlot[];
  familyVotes: FamilyVoteOption[];
  castVote: (optionId: string) => void;

  // Gemini AI Recommend helper
  askChitraAI: (params: {
    query?: string;
    mood?: string;
    group?: string;
    duration?: string;
  }) => Promise<{ summary: string; results: AISearchResultCard[] }>;
}

const RATING_WEIGHT: Record<AgeRating, number> = {
  "U": 0,
  "UA 7+": 1,
  "UA 13+": 2,
  "UA 16+": 3,
};

const ChitraContext = createContext<ChitraContextValue | null>(null);

export function ChitraProvider({ children }: { children: React.ReactNode }) {
  const [activeRoute, setActiveRoute] = useState<NavRouteId>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const [strictSafeMode, setStrictSafeMode] = useState(true);
  const [maxRating, setMaxRating] = useState<AgeRating>("UA 13+");
  const [hideSpoilers, setHideSpoilers] = useState(true);
  const [parentPinUnlocked, setParentPinUnlocked] = useState(true);
  const [parentPinCode, setParentPinCode] = useState("2026");

  const [profiles, setProfiles] = useState<ChildProfile[]>(INITIAL_CHILD_PROFILES);
  const [restrictedGenres, setRestrictedGenres] = useState<string[]>([
    "Horror",
    "Graphic Crime",
    "Adult Comedy",
    "Explicit Substance Use",
  ]);
  const [blockedTitles, setBlockedTitles] = useState<string[]>([
    "Mirzapur (A · Blocked)",
    "Sacred Games (A · Blocked)",
  ]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>(INITIAL_APPROVALS);
  const [parentAlerts, setParentAlerts] = useState({
    blockedSearch: true,
    screenTimeLimit: true,
    weeklyDigest: true,
  });

  const [subscribedPlatforms, setSubscribedPlatforms] = useState<string[]>(
    SUBSCRIBED_PLATFORMS_DEFAULT
  );

  const [inspectedTitle, setInspectedTitle] = useState<MediaTitle | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, FeedbackLabel>>({});

  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>(INITIAL_WATCHLIST);
  const [continueWatching] = useState<ContinueWatchingItem[]>(INITIAL_CONTINUE_WATCHING);
  const [watchHistory] = useState<WatchHistoryEntry[]>(INITIAL_WATCH_HISTORY);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [weekendPlan] = useState<WeekendPlanSlot[]>(INITIAL_WEEKEND_PLAN);
  const [familyVotes, setFamilyVotes] = useState<FamilyVoteOption[]>(INITIAL_FAMILY_VOTES);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  const safeCatalog = useMemo(() => {
    const maxWeight = RATING_WEIGHT[maxRating] ?? 2;
    const blockedLower = blockedTitles.map((b) =>
      b.replace(/\s*\(.*?\)\s*/g, "").trim().toLowerCase()
    );
    const restrictedLower = restrictedGenres.map((g) => g.toLowerCase());

    return CATALOG.filter((item) => {
      if (strictSafeMode && RATING_WEIGHT[item.rating] > maxWeight) {
        return false;
      }
      if (
        blockedLower.some(
          (b) => b && (item.title.toLowerCase().includes(b) || b.includes(item.title.toLowerCase()))
        )
      ) {
        return false;
      }
      if (item.genres.some((g) => restrictedLower.includes(g.toLowerCase()))) {
        return false;
      }
      return true;
    });
  }, [strictSafeMode, maxRating, blockedTitles, restrictedGenres]);

  const openInspector = (titleOrId: string | MediaTitle) => {
    if (typeof titleOrId === "string") {
      const found = CATALOG.find((item) => item.id === titleOrId) || CATALOG[0];
      setInspectedTitle(found);
    } else {
      setInspectedTitle(titleOrId);
    }
  };

  const closeInspector = () => setInspectedTitle(null);

  const submitFeedback = (titleId: string, label: FeedbackLabel) => {
    setFeedbackMap((prev) => ({ ...prev, [titleId]: label }));
  };

  const isInWatchlist = (titleId: string) =>
    watchlist.some((entry) => entry.titleId === titleId);

  const toggleWatchlist = (
    titleId: string,
    category: WatchlistCategory = "Family Watchlist"
  ) => {
    setWatchlist((prev) => {
      if (prev.some((e) => e.titleId === titleId)) {
        return prev.filter((e) => e.titleId !== titleId);
      }
      return [{ titleId, category, addedAt: "Dec 5, 2026" }, ...prev];
    });
  };

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const updateProfileDailyLimit = (profileId: string, limit: string) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === profileId ? { ...p, dailyLimit: limit } : p))
    );
  };

  const addChildProfile = (name: string, tierLabel: string, rating: AgeRating) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    setProfiles((prev) => [
      ...prev,
      {
        id: `profile-${Date.now()}`,
        name: cleanName,
        tierLabel,
        maxRating: rating,
        dailyLimit: "1h 00m / day",
        restrictSearch: true,
      },
    ]);
  };

  const removeRestrictedGenre = (genre: string) => {
    if (genre === "Explicit Substance Use") return;
    setRestrictedGenres((prev) => prev.filter((g) => g !== genre));
  };

  const addRestrictedGenre = (genre: string) => {
    const clean = genre.trim();
    if (!clean || restrictedGenres.includes(clean)) return;
    setRestrictedGenres((prev) => [...prev, clean]);
  };

  const blockTitle = (title: string) => {
    const clean = title.trim();
    if (!clean) return;
    setBlockedTitles((prev) => [`${clean} (Blocked)`, ...prev]);
  };

  const unblockTitle = (title: string) => {
    setBlockedTitles((prev) => prev.filter((t) => t !== title));
  };

  const resolveApproval = (id: string, decision: "approved" | "rejected") => {
    setApprovals((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: decision } : item))
    );
  };

  const toggleParentAlert = (
    key: "blockedSearch" | "screenTimeLimit" | "weeklyDigest"
  ) => {
    setParentAlerts((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const togglePlatform = (platform: string) => {
    setSubscribedPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    );
  };

  const castVote = (optionId: string) => {
    setFamilyVotes((prev) =>
      prev.map((opt) => {
        if (opt.id !== optionId) return opt;
        if (opt.votedByCurrentUser) return opt;
        return { ...opt, votes: opt.votes + 1, votedByCurrentUser: true };
      })
    );
  };

  const askChitraAI: ChitraContextValue["askChitraAI"] = async ({
    query,
    mood,
    group,
    duration,
  }) => {
    const catalogPayload = safeCatalog.map((c) => ({
      id: c.id,
      title: c.title,
      year: c.year,
      language: c.language,
      genres: c.genres,
      rating: c.rating,
      platform: c.platform,
      duration: c.duration,
      moods: c.moods,
      imdb: c.imdb,
      advisory: c.advisorySummary,
    }));

    const res = await fetch("/api/chitra/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        mood,
        group,
        duration,
        maxRating,
        restrictedGenres,
        blockedTitles,
        subscribedPlatforms,
        catalog: catalogPayload,
      }),
    });

    const data = (await res.json()) as {
      error?: string;
      summary?: string;
      recommendations?: Array<{
        catalogId: string;
        title: string;
        year: number;
        language: string;
        genreLabel: string;
        duration: string;
        rating: string;
        imdb: number;
        platform: string;
        advisory: string;
        whyRecommended: string;
      }>;
    };

    if (!res.ok) {
      throw new Error(data.error || "Unable to fetch recommendations right now.");
    }

    const mappedResults: AISearchResultCard[] = (data.recommendations || []).map(
      (rec, idx) => {
        const matched = CATALOG.find(
          (c) =>
            c.id === rec.catalogId ||
            c.title.toLowerCase() === rec.title.toLowerCase()
        );
        const normalizedRating: AgeRating =
          rec.rating === "U" ||
          rec.rating === "UA 7+" ||
          rec.rating === "UA 13+" ||
          rec.rating === "UA 16+"
            ? rec.rating
            : matched?.rating || "UA 13+";

        return {
          id: matched?.id || `ai-${Date.now()}-${idx}`,
          catalogId: matched?.id,
          title: rec.title,
          year: rec.year || matched?.year || 2024,
          language: rec.language || matched?.language || "Hindi",
          genreLabel: rec.genreLabel || matched?.genreLabel || "Family Drama",
          duration: rec.duration || matched?.duration || "2h 00m",
          rating: normalizedRating,
          imdb: rec.imdb || matched?.imdb || 8.0,
          platform: rec.platform || matched?.platform || "Netflix",
          advisory:
            rec.advisory ||
            matched?.advisorySummary ||
            "Advisory: Clean family viewing · No explicit scenes",
          whyRecommended: rec.whyRecommended,
          posterUrl: matched?.posterUrl,
          verifiedDate: "Dec 5, 2026",
          ottUrl: matched?.ottUrl || "https://www.justwatch.com/in",
        };
      }
    );

    return {
      summary:
        data.summary ||
        "Showing verified Family-Safe recommendations with spoilers hidden.",
      results: mappedResults,
    };
  };

  const value: ChitraContextValue = {
    activeRoute,
    setActiveRoute,
    mobileMenuOpen,
    setMobileMenuOpen,
    darkMode,
    toggleDarkMode,
    strictSafeMode,
    setStrictSafeMode,
    maxRating,
    setMaxRating,
    hideSpoilers,
    setHideSpoilers,
    parentPinUnlocked,
    setParentPinUnlocked,
    parentPinCode,
    setParentPinCode,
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
    parentAlerts,
    toggleParentAlert,
    subscribedPlatforms,
    togglePlatform,
    catalog: CATALOG,
    safeCatalog,
    inspectedTitle,
    openInspector,
    closeInspector,
    feedbackMap,
    submitFeedback,
    watchlist,
    isInWatchlist,
    toggleWatchlist,
    continueWatching,
    watchHistory,
    notifications,
    unreadNotificationCount,
    markAllNotificationsRead,
    markNotificationRead,
    weekendPlan,
    familyVotes,
    castVote,
    askChitraAI,
  };

  return (
    <ChitraContext.Provider value={value}>{children}</ChitraContext.Provider>
  );
}

export function useChitra() {
  const ctx = useContext(ChitraContext);
  if (!ctx) {
    throw new Error("useChitra must be used inside ChitraProvider");
  }
  return ctx;
}
