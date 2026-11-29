import { LanguageCode, TabId } from "../types";
import { TranslationCopy } from "../i18n";

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onSpeakAction: () => void;
  isListening: boolean;
  copy: TranslationCopy;
  language?: LanguageCode;
}

export function BottomNav({
  activeTab,
  onSelectTab,
  onSpeakAction,
  isListening,
  copy,
  language = "en",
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
          {isListening && (
            <>
              <div className="absolute top-0 w-20 h-20 rounded-full bg-secondary-fixed opacity-75 animate-ping pointer-events-none" />
              <div className="absolute -top-1 w-22 h-22 rounded-full bg-secondary-fixed-dim opacity-60 animate-pulse pointer-events-none" />
            </>
          )}
          <button
            type="button"
            id="bottom-nav-speak-btn"
            onClick={onSpeakAction}
            aria-label={
              isListening
                ? language === "te"
                  ? "రికార్డింగ్ ఆపండి"
                  : language === "hi"
                  ? "रिकॉर्डिंग रोकें"
                  : "Stop recording voice"
                : copy.navSpeak
            }
            aria-pressed={isListening}
            className={`relative flex flex-col items-center justify-center w-20 h-20 rounded-full text-on-secondary shadow-[0_4px_14px_rgba(224,41,40,0.4)] focus-visible:outline-2 focus-visible:outline-primary transition-all active:scale-95 cursor-pointer ${
              isListening
                ? "bg-secondary ring-4 ring-secondary-fixed-dim animate-pulse"
                : "bg-secondary-container hover:bg-secondary"
            }`}
          >
            <span className="material-symbols-outlined text-[38px] material-symbols-filled">
              {isListening ? "stop" : "mic"}
            </span>
          </button>
          <span
            onClick={onSpeakAction}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSpeakAction();
              }
            }}
            className={`mt-1 text-[18px] leading-[26px] tracking-[0.02em] font-bold whitespace-nowrap transition-colors cursor-pointer select-none ${
              isListening ? "text-secondary font-extrabold" : "text-on-surface hover:text-primary"
            }`}
          >
            {isListening
              ? language === "te"
                ? "ఆపండి"
                : language === "hi"
                ? "रोकें"
                : "Stop"
              : copy.navSpeak}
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
