import { LanguageCode, TabId } from "../types";
import { RIDEGO_IMAGES } from "../data/rideData";
import { TranslationCopy } from "../i18n";
import { ImageWithFallback } from "./ImageWithFallback";

interface TopBarProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onNavigate: (tab: TabId) => void;
  copy: TranslationCopy;
  activeDomain?: "RIDES" | "MEALS" | "CARE_MEDS";
  onDomainChange?: (domain: "RIDES" | "MEALS" | "CARE_MEDS") => void;
}

export function TopBar({
  language,
  onLanguageChange,
  onNavigate,
  copy,
  activeDomain = "RIDES",
  onDomainChange,
}: TopBarProps) {
  const langButtons: { code: LanguageCode; label: string; aria: string }[] = [
    { code: "en", label: "EN", aria: "Select English language" },
    { code: "te", label: "తె", aria: "Select Telugu language" },
    { code: "hi", label: "हिं", aria: "Select Hindi language" },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-primary-container text-on-primary pt-safe shadow-[0_4px_16px_rgba(0,35,111,0.2)]">
      <div className="h-20 px-4 flex items-center justify-between gap-2 max-w-xl mx-auto w-full">
        <button
          type="button"
          onClick={() => onNavigate("travel-home")}
          className="flex items-center gap-2 text-left rounded-xl focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 min-h-[44px]"
        >
          <ImageWithFallback
            src={RIDEGO_IMAGES.logo}
            alt="RideGo Logo"
            className="h-8 w-auto object-contain shrink-0"
            fallbackIcon="directions_car"
            fallbackClassName="h-8 w-8 rounded-lg bg-primary text-on-primary"
          />
          <div className="flex flex-col">
            <span className="text-on-primary text-[26px] font-bold leading-tight tracking-tight whitespace-nowrap">
              RideGo
            </span>
            <span className="text-on-primary-container text-[14px] font-bold leading-none whitespace-nowrap">
              {copy.brandSubtitle}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <div
            role="group"
            aria-label={copy.languageTitle}
            className="flex items-center bg-primary rounded-full p-0.5 border-2 border-surface-container-lowest"
          >
            {langButtons.map((btn) => {
              const active = language === btn.code;
              return (
                <button
                  key={btn.code}
                  type="button"
                  aria-label={btn.aria}
                  aria-pressed={active}
                  onClick={() => onLanguageChange(btn.code)}
                  className={`min-h-[40px] px-2.5 rounded-full text-[15px] font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white ${
                    active
                      ? "bg-surface text-primary"
                      : "text-on-primary hover:bg-primary-container"
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate("senior-profile")}
            aria-label={copy.navAccount}
            className="relative flex items-center justify-center rounded-full min-h-[44px] min-w-[44px] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <ImageWithFallback
              src={RIDEGO_IMAGES.profileAvatar}
              alt="Profile"
              className="w-10 h-10 rounded-full object-cover ring-2 ring-surface-container-lowest ring-offset-2 ring-offset-primary-container"
              fallbackIcon="person"
              fallbackClassName="w-10 h-10 rounded-full bg-primary text-on-primary ring-2 ring-surface-container-lowest"
            />
          </button>
        </div>
      </div>

      {/* Prominent 3-Domain Switcher (Rides 🚖 | Meals 🍲 | Care & Meds 💊) */}
      {onDomainChange && (
        <div className="bg-surface-container-lowest/95 backdrop-blur-md px-3 py-1.5 border-t border-outline-variant/30 flex items-center justify-around gap-2 max-w-xl mx-auto w-full">
          <button
            type="button"
            onClick={() => onDomainChange("RIDES")}
            className={`flex-1 py-1.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all text-[15px] font-bold ${
              activeDomain === "RIDES"
                ? "bg-[#00236f] text-white shadow-sm ring-2 ring-[#00236f]/40"
                : "text-on-surface-variant hover:bg-surface-container hover:text-primary"
            }`}
          >
            <span>🚖</span>
            <span>{language === "te" ? "రైడ్స్" : language === "hi" ? "सवारी" : "Rides"}</span>
          </button>

          <button
            type="button"
            onClick={() => onDomainChange("MEALS")}
            className={`flex-1 py-1.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all text-[15px] font-bold ${
              activeDomain === "MEALS"
                ? "bg-[#c2410c] text-white shadow-sm ring-2 ring-[#c2410c]/40"
                : "text-on-surface-variant hover:bg-surface-container hover:text-[#c2410c]"
            }`}
          >
            <span>🍲</span>
            <span>{language === "te" ? "భోజనం" : language === "hi" ? "भोजन" : "Meals"}</span>
          </button>

          <button
            type="button"
            onClick={() => onDomainChange("CARE_MEDS")}
            className={`flex-1 py-1.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all text-[15px] font-bold ${
              activeDomain === "CARE_MEDS"
                ? "bg-[#065f46] text-white shadow-sm ring-2 ring-[#065f46]/40"
                : "text-on-surface-variant hover:bg-surface-container hover:text-[#065f46]"
            }`}
          >
            <span>💊</span>
            <span>{language === "te" ? "మందులు" : language === "hi" ? "दवाइयाँ" : "Care & Meds"}</span>
          </button>
        </div>
      )}
    </header>
  );
}
