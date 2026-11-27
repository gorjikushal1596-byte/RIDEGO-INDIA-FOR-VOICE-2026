import { TabId } from "../types";
import { TranslationCopy } from "../i18n";

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onSpeakAction: () => void;
  isListening: boolean;
  copy: TranslationCopy;
}

export function BottomNav({
  activeTab,
  onSelectTab,
  onSpeakAction,
  isListening,
  copy,
}: BottomNavProps) {
  const navBtnClass = (tab: TabId) =>
    `flex flex-col items-center justify-center min-w-[64px] min-h-[56px] focus-visible:outline-2 focus-visible:outline-primary rounded-xl transition-colors ${
      activeTab === tab
        ? "text-primary font-bold"
        : "text-on-surface-variant hover:text-primary font-semibold"
    }`;

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 inset-x-0 z-50 pb-safe bg-surface-container-lowest/95 backdrop-blur-xl shadow-[0_-4px_20px_rgba(20,27,43,0.08)]"
    >
      <div className="max-w-xl mx-auto px-4 py-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onSelectTab("travel-home")}
          aria-current={activeTab === "travel-home" ? "page" : undefined}
          className={navBtnClass("travel-home")}
        >
          <span
            className={`material-symbols-outlined text-[32px] ${
              activeTab === "travel-home" ? "material-symbols-filled" : ""
            }`}
          >
            home
          </span>
          <span className="text-[16px] leading-[24px] tracking-[0.03em] whitespace-nowrap">
            {copy.navHome}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("saved-trips")}
          aria-current={activeTab === "saved-trips" ? "page" : undefined}
          className={navBtnClass("saved-trips")}
        >
          <span
            className={`material-symbols-outlined text-[32px] ${
              activeTab === "saved-trips" ? "material-symbols-filled" : ""
            }`}
          >
            bookmark
          </span>
          <span className="text-[16px] leading-[24px] tracking-[0.03em] whitespace-nowrap">
            {copy.navTrips}
          </span>
        </button>

        <div className="relative -top-5 flex flex-col items-center shrink-0">
          <button
            type="button"
            onClick={onSpeakAction}
            aria-label={copy.navSpeak}
            aria-current={
              activeTab === "voice-assistant-active" ? "page" : undefined
            }
            className={`flex flex-col items-center justify-center w-20 h-20 rounded-full text-on-secondary shadow-[0_4px_14px_rgba(224,41,40,0.4)] focus-visible:outline-2 focus-visible:outline-primary transition-transform active:scale-95 ${
              isListening
                ? "bg-secondary ring-4 ring-secondary-fixed-dim"
                : "bg-secondary-container hover:bg-secondary"
            }`}
          >
            <span className="material-symbols-outlined text-[38px] material-symbols-filled">
              {isListening ? "graphic_eq" : "mic"}
            </span>
          </button>
          <span className="mt-1 text-[18px] leading-[26px] tracking-[0.02em] text-on-surface font-bold whitespace-nowrap">
            {copy.navSpeak}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab("emergency-assistance")}
          aria-current={
            activeTab === "emergency-assistance" ? "page" : undefined
          }
          className={navBtnClass("emergency-assistance")}
        >
          <span
            className={`material-symbols-outlined text-[32px] ${
              activeTab === "emergency-assistance"
                ? "material-symbols-filled"
                : ""
            }`}
          >
            support_agent
          </span>
          <span className="text-[16px] leading-[24px] tracking-[0.03em] whitespace-nowrap">
            {copy.navHelp}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("senior-profile")}
          aria-current={activeTab === "senior-profile" ? "page" : undefined}
          className={navBtnClass("senior-profile")}
        >
          <span
            className={`material-symbols-outlined text-[32px] ${
              activeTab === "senior-profile" ? "material-symbols-filled" : ""
            }`}
          >
            settings
          </span>
          <span className="text-[16px] leading-[24px] tracking-[0.03em] whitespace-nowrap">
            {copy.navAccount}
          </span>
        </button>
      </div>
    </nav>
  );
}
