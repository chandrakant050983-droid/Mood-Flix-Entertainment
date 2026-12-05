export type NavRouteId =
  | "home"
  | "discover"
  | "mood-selection"
  | "search"
  | "watchlist"
  | "watch-history"
  | "notifications"
  | "profile"
  | "parental-controls"
  | "settings";

export type AgeRating = "U" | "UA 7+" | "UA 13+" | "UA 16+";

export type MoodId =
  | "all"
  | "relaxing"
  | "comedy"
  | "motivational"
  | "family"
  | "nostalgic"
  | "adventure"
  | "happy"
  | "sad"
  | "stressed"
  | "romantic"
  | "suspense"
  | "educational";

export type FeedbackLabel =
  | "Loved it"
  | "Already watched"
  | "Not interested"
  | "Too slow";

export type WatchlistCategory = "Watch Next" | "Family Watchlist" | "Weekend Queue";

export interface SafetyBreakdown {
  nudity: string;
  violence: string;
  profanity: string;
  substanceUse: string;
}

export interface MediaTitle {
  id: string;
  title: string;
  year: number;
  language: string;
  genres: string[];
  genreLabel: string;
  duration: string;
  rating: AgeRating;
  imdb: number;
  platform: string;
  ottUrl: string;
  posterUrl?: string;
  posterAlt: string;
  moods: MoodId[];
  whyRecommended: string;
  advisorySummary: string;
  safetyBreakdown: SafetyBreakdown;
  verifiedDate: string;
  verifiedSource: string;
  subtitles?: string;
  releaseNote?: string;
  ottCategory?: "latest" | "trending" | "upcoming";
  isAiGenerated?: boolean;
}

export interface ContinueWatchingItem {
  id: string;
  titleId: string;
  title: string;
  subtitle: string;
  progressPercent: number;
  platform: string;
  rating: AgeRating;
  posterUrl?: string;
  iconName?: string;
}

export interface WatchlistEntry {
  titleId: string;
  category: WatchlistCategory;
  addedAt: string;
}

export interface WatchHistoryEntry {
  id: string;
  title: string;
  watchedAt: string;
  platform: string;
  status: string;
  userRating?: string;
  profileName: string;
  rating: AgeRating;
}

export interface NotificationItem {
  id: string;
  category: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  tone: "primary" | "secondary" | "success";
  relatedTitleId?: string;
}

export interface ChildProfile {
  id: string;
  name: string;
  tierLabel: string;
  maxRating: AgeRating;
  dailyLimit: string;
  restrictSearch: boolean;
  strictSafeMode?: boolean;
  autoPlayTrailers?: boolean;
}

export interface ApprovalRequest {
  id: string;
  title: string;
  requestedBy: string;
  rating: AgeRating;
  reason: string;
  status: "pending" | "approved" | "rejected";
}

export interface FamilyVoteOption {
  id: string;
  titleId: string;
  title: string;
  votes: number;
  votedByCurrentUser: boolean;
}

export interface WeekendPlanSlot {
  id: string;
  dayLabel: string;
  durationLabel: string;
  title: string;
  rating: AgeRating;
  tone: "primary" | "secondary";
}

export interface AISearchResultCard {
  id: string;
  catalogId?: string;
  title: string;
  year: number;
  language: string;
  genreLabel: string;
  duration: string;
  rating: AgeRating;
  imdb: number;
  platform: string;
  advisory: string;
  whyRecommended: string;
  posterUrl?: string;
  verifiedDate: string;
  ottUrl: string;
}
