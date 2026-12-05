import React from "react";
import { useChitra } from "../context/ChitraContext";
import { FAMILY_AVATAR_URL } from "../data/catalog";
import type { NavRouteId } from "../types/chitra";
import { SafeArtwork } from "./SafeArtwork";

interface ShellLayoutProps {
  children: React.ReactNode;
  rightRail?: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavRouteId;
  label: string;
  icon: string;
}> = [
  { id: "home", label: "Home", icon: "home" },
  { id: "discover", label: "Discover", icon: "explore" },
  { id: "mood-selection", label: "Mood Selection", icon: "mood" },
  { id: "search", label: "Search", icon: "search" },
  { id: "watchlist", label: "Watchlist", icon: "bookmark" },
  { id: "watch-history", label: "Watch History", icon: "history" },
  { id: "notifications", label: "Notifications", icon: "notifications" },
  { id: "profile", label: "My Profile", icon: "person" },
  { id: "parental-controls", label: "Parental Controls", icon: "shield_lock" },
  { id: "settings", label: "Settings", icon: "settings" },
];

export function ShellLayout({ children, rightRail }: ShellLayoutProps) {
  const {
    activeRoute,
    setActiveRoute,
    mobileMenuOpen,
    setMobileMenuOpen,
    strictSafeMode,
    maxRating,
    unreadNotificationCount,
    parentPinUnlocked,
  } = useChitra();

  const handleNavClick = (id: NavRouteId) => {
    setActiveRoute(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderNavList = () => (
    <nav aria-label="Main navigation" className="flex flex-col gap-gutter-xs">
      {NAV_ITEMS.map((item) => {
        const isActive = activeRoute === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavClick(item.id)}
            aria-current={isActive ? "page" : undefined}
            className={`w-full flex items-center justify-between px-gutter-md py-gutter-sm rounded-full font-body text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              isActive
                ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface"
            }`}
          >
            <span className="flex items-center gap-gutter-sm min-w-0">
              <span
                className={`material-symbols-outlined text-[20px] shrink-0 ${
                  isActive ? "material-symbols-filled" : ""
                }`}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span className="truncate">{item.label}</span>
            </span>
            {item.id === "notifications" && unreadNotificationCount > 0 && (
              <span
                className={`px-gutter-sm py-0.5 rounded-full font-body text-label-sm tabular-nums ${
                  isActive
                    ? "bg-light-on-primary/20 text-light-on-primary dark:bg-dark-on-primary/20 dark:text-dark-on-primary"
                    : "bg-light-secondary text-light-on-secondary"
                }`}
              >
                {unreadNotificationCount}
              </span>
            )}
            {item.id === "parental-controls" && (
              <span className="material-symbols-outlined text-[16px] shrink-0" aria-hidden="true">
                {parentPinUnlocked ? "lock_open" : "lock"}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {mobileMenuOpen ? "close" : "menu"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("home")}
            className="flex items-center gap-gutter-xs cursor-pointer"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                movie_filter
              </span>
            </span>
            <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              Chitra
            </span>
          </button>
        </div>

        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md bg-success-container text-on-success-container font-body text-label-md whitespace-nowrap shrink-0">
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            verified_user
          </span>
          <span>{maxRating}</span>
        </span>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-light-surface-container-low dark:bg-dark-surface-container-low min-h-screen p-gutter-md flex flex-col justify-between border-r border-light-outline-variant/60 dark:border-dark-outline-variant/60 overflow-y-auto">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between px-gutter-sm pt-gutter-xs">
                <div className="flex items-center gap-gutter-sm">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      movie_filter
                    </span>
                  </span>
                  <div>
                    <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface block leading-none">
                      Chitra
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Living Room AI
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              {renderNavList()}
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center gap-gutter-sm px-gutter-xs">
              <SafeArtwork
                src={FAMILY_AVATAR_URL}
                alt="Rohan and Priya family profile"
                variant="avatar"
                className="w-10 h-10 rounded-full object-cover border border-light-outline-variant shrink-0"
              />
              <div className="min-w-0 flex-1">
                <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface block truncate">
                  Rohan &amp; Priya
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate">
                  Family Viewing Mode
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex flex-col justify-between w-60 shrink-0 h-screen sticky top-0 bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-md overflow-y-auto">
        <div className="flex flex-col gap-gutter-lg">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNavClick("home")}
            className="flex items-center justify-between px-gutter-sm pt-gutter-xs text-left cursor-pointer"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  movie_filter
                </span>
              </span>
              <div>
                <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface block leading-none">
                  Chitra
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Living Room AI
                </span>
              </div>
            </div>
          </button>

          {/* Family-Safe Status Block */}
          <button
            type="button"
            onClick={() => handleNavClick("parental-controls")}
            className={`w-full text-left px-gutter-sm py-gutter-sm rounded-md flex items-center gap-gutter-sm transition-colors cursor-pointer ${
              strictSafeMode
                ? "bg-success-container text-on-success-container"
                : "bg-warning-container text-on-warning-container"
            }`}
          >
            <span
              className="material-symbols-outlined text-[18px] shrink-0 material-symbols-filled"
              aria-hidden="true"
            >
              verified_user
            </span>
            <div className="min-w-0">
              <span className="font-body text-label-md block">
                {strictSafeMode ? "Strict Family-Safe" : "Standard Viewing"}
              </span>
              <span className="font-body text-body-sm block opacity-90 tabular-nums">
                India · Max {maxRating}
              </span>
            </div>
          </button>

          {renderNavList()}
        </div>

        {/* Profile Footer */}
        <button
          type="button"
          onClick={() => handleNavClick("profile")}
          className="pt-gutter-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center gap-gutter-sm px-gutter-xs text-left hover:opacity-90 transition-opacity cursor-pointer"
        >
          <SafeArtwork
            src={FAMILY_AVATAR_URL}
            alt="Rohan and Priya family profile"
            variant="avatar"
            className="w-10 h-10 rounded-full object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
          />
          <div className="min-w-0 flex-1">
            <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface block truncate">
              Rohan &amp; Priya
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate">
              Family Viewing Mode
            </span>
          </div>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-gutter-md py-gutter-lg md:px-gutter-xl md:py-gutter-xl flex flex-col gap-section">
        {children}
      </main>

      {/* Optional Right Sticky Contextual Rail */}
      {rightRail && (
        <aside className="w-full xl:w-80 shrink-0 bg-light-surface-container-low dark:bg-dark-surface-container-low border-t xl:border-t-0 xl:border-l border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-gutter-lg flex flex-col gap-gutter-lg">
          {rightRail}
        </aside>
      )}
    </div>
  );
}
