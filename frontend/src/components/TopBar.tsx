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

  const domainHeaderBg =
    activeDomain === "CARE_MEDS"
      ? "bg-[#004532] shadow-[0_4px_16px_rgba(0,69,50,0.25)]"
      : activeDomain === "MEALS"
      ? "bg-[#c2410c] shadow-[0_4px_16px_rgba(194,65,12,0.25)]"
      : "bg-[#00236f] shadow-[0_4px_16px_rgba(0,35,111,0.25)]";

  const domainSubTitle =
    activeDomain === "CARE_MEDS"
      ? language === "te"
        ? "మందులు & ఆరోగ్యం"
        : language === "hi"
        ? "दवाइयाँ और देखभाल"
        : "Elder Care & Meds"
      : activeDomain === "MEALS"
      ? language === "te"
        ? "తాతయ్య భోజనం"
        : language === "hi"
        ? "दादाजी का भोजन"
        : "Senior Mild Meals"
      : copy.brandSubtitle;

  const domainSubColor =
    activeDomain === "CARE_MEDS"
      ? "text-[#8bd6b7]"
      : activeDomain === "MEALS"
      ? "text-orange-200"
      : "text-blue-200";

  const langContainerClass =
    activeDomain === "CARE_MEDS"
      ? "bg-[#003828] border-2 border-[#8bd6b7]/50"
      : activeDomain === "MEALS"
      ? "bg-[#9a3412] border-2 border-orange-300/50"
      : "bg-[#001b54] border-2 border-blue-300/50";

  const langActiveClass =
    activeDomain === "CARE_MEDS"
      ? "bg-[#97f5cc] text-[#002116]"
      : activeDomain === "MEALS"
      ? "bg-white text-[#c2410c]"
      : "bg-white text-[#00236f]";

  const langInactiveClass =
    activeDomain === "CARE_MEDS"
      ? "text-white hover:bg-[#065f46]"
      : activeDomain === "MEALS"
      ? "text-white hover:bg-orange-700"
      : "text-white hover:bg-[#003594]";

  const avatarRingClass =
    activeDomain === "CARE_MEDS"
      ? "ring-[#97f5cc] ring-offset-[#004532]"
      : activeDomain === "MEALS"
      ? "ring-orange-300 ring-offset-[#c2410c]"
      : "ring-blue-300 ring-offset-[#00236f]";

  return (
    <header className={`fixed top-0 inset-x-0 z-50 text-white pt-safe transition-colors duration-300 ${domainHeaderBg}`}>
      {/* Dynamic Domain Accent Line: Blue for Rides, Orange for Meals, Green for Meds */}
      <div
        className={`h-1.5 w-full transition-colors duration-300 ${
          activeDomain === "CARE_MEDS"
            ? "bg-[#10b981]"
            : activeDomain === "MEALS"
            ? "bg-[#ea580c]"
            : "bg-[#3b82f6]"
        }`}
      />
      <div className="h-20 px-4 flex items-center justify-between gap-2 max-w-xl mx-auto w-full">
        <button
          type="button"
          onClick={() => onNavigate("travel-home")}
          className="flex items-center gap-2 text-left rounded-xl focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 min-h-[44px]"
        >
          <div className="flex flex-col">
            <span className="text-white text-[28px] font-extrabold leading-tight tracking-tight whitespace-nowrap">
              UGO
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <div
            role="group"
            aria-label={copy.languageTitle}
            className={`flex items-center rounded-full p-0.5 ${langContainerClass}`}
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
                    active ? langActiveClass : langInactiveClass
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
              className={`w-10 h-10 rounded-full object-cover ring-2 ring-offset-2 ${avatarRingClass}`}
              fallbackIcon="person"
              fallbackClassName="w-10 h-10 rounded-full bg-white/20 text-white"
            />
          </button>
        </div>
      </div>

      {/* Prominent 3-Domain Switcher (Rides 🚖 | Meals 🍲 | Meds 💊) */}
      {onDomainChange && (
        <div className="bg-surface-container-lowest/95 backdrop-blur-md px-3 py-1.5 border-t border-outline-variant/30 flex items-center justify-around gap-2 max-w-xl mx-auto w-full">
          <button
            type="button"
            onClick={() => onDomainChange("RIDES")}
            className={`flex-1 py-1.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all text-[15px] font-bold border-b-2 ${
              activeDomain === "RIDES"
                ? "bg-[#00236f] text-white shadow-sm border-blue-400"
                : "border-transparent text-on-surface-variant hover:bg-surface-container hover:text-primary"
            }`}
          >
            <span>🚖</span>
            <span>Rides</span>
          </button>

          <button
            type="button"
            onClick={() => onDomainChange("MEALS")}
            className={`flex-1 py-1.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all text-[15px] font-bold border-b-2 ${
              activeDomain === "MEALS"
                ? "bg-[#c2410c] text-white shadow-sm border-orange-400"
                : "border-transparent text-on-surface-variant hover:bg-surface-container hover:text-[#c2410c]"
            }`}
          >
            <span>🍲</span>
            <span>Meals</span>
          </button>

          <button
            type="button"
            onClick={() => onDomainChange("CARE_MEDS")}
            className={`flex-1 py-1.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all text-[15px] font-bold border-b-2 ${
              activeDomain === "CARE_MEDS"
                ? "bg-[#065f46] text-white shadow-sm border-emerald-400"
                : "border-transparent text-on-surface-variant hover:bg-surface-container hover:text-[#065f46]"
            }`}
          >
            <span>💊</span>
            <span>Meds</span>
          </button>
        </div>
      )}
    </header>
  );
}
