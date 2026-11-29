import { useState } from "react";
import { LanguageCode, PendingRideDraft, TabId, VehicleType } from "../types";
import { RIDEGO_IMAGES, VEHICLE_OPTIONS } from "../data/rideData";
import { TranslationCopy } from "../i18n";
import { ImageWithFallback } from "./ImageWithFallback";

interface RideSelectViewProps {
  draft: PendingRideDraft;
  language: LanguageCode;
  copy: TranslationCopy;
  isListeningSelect: boolean;
  onLanguageChange: (lang: LanguageCode) => void;
  onNavigateProfile: (tab: TabId) => void;
  onBack: () => void;
  onReplaySpeech: (text: string) => void;
  onToggleVoiceSelect: () => void;
  onSelectRide: (vehicleType: VehicleType, fareInr: number, etaMinutes: number) => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
}

export function RideSelectView({
  draft,
  language,
  copy,
  isListeningSelect,
  onLanguageChange,
  onNavigateProfile,
  onBack,
  onReplaySpeech,
  onToggleVoiceSelect,
  onSelectRide,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
}: RideSelectViewProps) {
  const [selectedToast, setSelectedToast] = useState<{
    name: string;
    price: number;
  } | null>(null);

  const langButtons: { code: LanguageCode; label: string; aria: string }[] = [
    { code: "en", label: "EN", aria: "English" },
    { code: "te", label: "తె", aria: "Telugu" },
    { code: "hi", label: "हिं", aria: "Hindi" },
  ];

  // Scale fares subtly if destination isn't the standard Hospital route, or match ₹120/₹180/₹250 cleanly
  const fareRatio = Math.max(0.75, Math.min(1.5, draft.baseFareInr / 180));
  const computeFare = (base: number) => Math.round((base * fareRatio) / 5) * 5;

  const overviewKey = "select-overview";
  const isOverviewSpeaking = isSpeaking && speakingKey === overviewKey;

  const getOverviewSpeech = () => {
    const autoFare = computeFare(120);
    const miniFare = computeFare(180);
    const sedanFare = computeFare(260);
    if (language === "te") {
      return `${draft.destinationName} కి ప్రయాణ దూరం ${draft.distanceKm} కిలోమీటర్లు. మీ కోసం 3 క్యాబ్ ఆప్షన్లు ఉన్నాయి: ఆటో రిక్షా ${autoFare} రూపాయలు 3 నిమిషాల్లో, మినీ ఏసీ క్యాబ్ ${miniFare} రూపాయలు 4 నిమిషాల్లో, ప్రైమ్ సెడాన్ ${sedanFare} రూపాయలు 6 నిమిషాల్లో. ఏది ఎంచుకుంటారు?`;
    }
    if (language === "hi") {
      return `${draft.destinationName} के लिए यात्रा दूरी ${draft.distanceKm} किलोमीटर है। 3 कैब विकल्प हैं: ऑटो रिक्शा ${autoFare} रुपये 3 मिनट में, मिनी एसी कैब ${miniFare} रुपये 4 मिनट में, प्राइम सेडान ${sedanFare} रुपये 6 मिनट में। आप कौन सी चुनेंगे?`;
    }
    return `Trip to ${draft.destinationName}, distance is ${draft.distanceKm} km. 3 cab options: Auto rickshaw at ${autoFare} rupees in 3 minutes, Mini AC cab at ${miniFare} rupees in 4 minutes, and Prime Sedan at ${sedanFare} rupees in 6 minutes. Which one do you prefer?`;
  };

  const handleReplay = () => {
    const textToSpeak = getOverviewSpeech();
    if (onToggleSpeech) {
      onToggleSpeech(textToSpeak, overviewKey);
    } else {
      onReplaySpeech(textToSpeak);
    }
  };

  const handleChooseVehicle = (
    vehicleType: VehicleType,
    displayTitle: string,
    fareInr: number,
    etaMinutes: number
  ) => {
    if (selectedToast) return;
    setSelectedToast({ name: displayTitle, price: fareInr });
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.([40, 60, 40]);
    }
    window.setTimeout(() => {
      setSelectedToast(null);
      onSelectRide(vehicleType, fareInr, etaMinutes);
    }, 1400);
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col antialiased">
      {/* Stitch mobile_stack Top Bar */}
      <header className="fixed top-0 inset-x-0 z-50 bg-primary-container text-on-primary pt-safe shadow-[0_4px_16px_rgba(0,35,111,0.2)]">
        <div className="h-24 px-4 flex items-center justify-between gap-3 max-w-xl mx-auto w-full">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              aria-label="Go Back"
              onClick={onBack}
              className="min-h-[56px] min-w-[56px] flex items-center justify-center rounded-xl bg-surface-container-highest/20 text-on-primary hover:bg-surface-container-highest/30 active:scale-95 focus-visible:outline-2 focus-visible:outline-white shrink-0"
            >
              <span className="material-symbols-outlined text-[32px]">
                arrow_back
              </span>
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <ImageWithFallback
                src={RIDEGO_IMAGES.logo}
                alt="RideGo Logo"
                className="h-8 w-auto object-contain shrink-0"
                fallbackIcon="directions_car"
                fallbackClassName="h-8 w-8 rounded-lg bg-primary text-on-primary shrink-0"
              />
              <h1 className="text-on-primary text-[24px] font-bold tracking-tight leading-tight truncate max-w-[180px]">
                {copy.rideConfirmHeader}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center bg-primary rounded-full p-0.5 border-2 border-surface-container-lowest">
              {langButtons.map((btn) => {
                const active = language === btn.code;
                return (
                  <button
                    key={btn.code}
                    type="button"
                    aria-label={btn.aria}
                    aria-pressed={active}
                    onClick={() => onLanguageChange(btn.code)}
                    className={`min-h-[44px] px-2.5 rounded-full text-[16px] font-bold transition-colors whitespace-nowrap shrink-0 ${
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
              onClick={() => onNavigateProfile("senior-profile")}
              aria-label={copy.navAccount}
              className="relative flex items-center justify-center rounded-full min-h-[44px] min-w-[44px]"
            >
              <ImageWithFallback
                src={RIDEGO_IMAGES.profileAvatar}
                alt="Profile"
                className="w-11 h-11 rounded-full object-cover ring-2 ring-surface-container-lowest ring-offset-2 ring-offset-primary-container"
                fallbackIcon="person"
                fallbackClassName="w-11 h-11 rounded-full bg-primary text-on-primary ring-2 ring-surface-container-lowest"
              />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col relative w-full max-w-xl mx-auto px-4 pt-24 pb-safe bg-surface">
        <div className="flex flex-col w-full pb-72">
          {/* Trip Overview & Audio Feedback Banner */}
          <section className="bg-surface-container-lowest rounded-xl shadow-md p-5 mb-5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-secondary text-[28px] shrink-0 material-symbols-filled">
                  {draft.iconName}
                </span>
                <h2 className="text-[22px] leading-[30px] font-semibold text-on-surface truncate">
                  {copy.tripToPrefix} {draft.destinationName}
                </h2>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container-high text-primary text-[16px] font-bold tabular-nums shrink-0">
                {draft.distanceKm} km
              </span>
            </div>

            {/* Voice readback bubble with playback trigger */}
            <div className="bg-surface-container-low rounded-xl p-3 flex items-start gap-2.5 shadow-sm">
              <button
                type="button"
                aria-label={isOverviewSpeaking ? "Stop speaking rides overview" : "Replay voice guidance"}
                onClick={handleReplay}
                className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center active:scale-95 transition-all ${
                  isOverviewSpeaking
                    ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                    : "bg-primary text-on-primary"
                }`}
              >
                <span className="material-symbols-outlined text-[24px] material-symbols-filled">
                  {isOverviewSpeaking ? "stop" : "volume_up"}
                </span>
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-[16px] leading-[24px] text-primary font-bold">
                  {copy.voiceAssistantLabel}
                </p>
                <p className="text-[18px] leading-[28px] text-on-surface font-medium leading-snug">
                  “{getOverviewSpeech()}”
                </p>
              </div>
            </div>
          </section>

          {/* Cards Stack */}
          <div className="flex flex-col gap-4">
            {VEHICLE_OPTIONS.map((option) => {
              const fare = computeFare(option.baseFareInr);
              const optionKey = `vehicle-${option.id}`;
              const isOptionSpeaking = isSpeaking && speakingKey === optionKey;

              const localizedTitle =
                language === "te"
                  ? option.id === "Auto"
                    ? "ఆటో రిక్షా"
                    : option.id === "Prime Sedan"
                    ? "ప్రైమ్ సెడాన్"
                    : "మినీ ఏసీ క్యాబ్"
                  : language === "hi"
                  ? option.id === "Auto"
                    ? "ऑटो रिक्शा"
                    : option.id === "Prime Sedan"
                    ? "प्राइम सेडान"
                    : "मिनी एसी कैब"
                  : option.title;

              const localizedSubtitle =
                language === "te"
                  ? option.id === "Auto"
                    ? "త్వరగా ఎక్కవచ్చు"
                    : option.id === "Prime Sedan"
                    ? "విశాలమైన కారు"
                    : "చల్లగా & సౌకర్యవంతంగా"
                  : language === "hi"
                  ? option.id === "Auto"
                    ? "जल्दी सवारी"
                    : option.id === "Prime Sedan"
                    ? "बड़ी और आरामदायक"
                    : "ठंडी और शांत"
                  : option.subtitle;

              const localizedRightTag =
                language === "te"
                  ? option.id === "Auto"
                    ? "స్థిర ధర"
                    : option.id === "Prime Sedan"
                    ? "ప్రీమియం రైడ్"
                    : "ఏసీ సౌకర్యం"
                  : language === "hi"
                  ? option.id === "Auto"
                    ? "तय किराया"
                    : option.id === "Prime Sedan"
                    ? "प्रीमियम राइड"
                    : "एसी सुविधा"
                  : option.rightTag;

              const localizedInfoText =
                language === "te"
                  ? `${option.etaMinutes} నిమిషాల్లో వస్తుంది • సురక్షిత డ్రాప్`
                  : language === "hi"
                  ? `${option.etaMinutes} मिनट में आएगी • सुरक्षित ड्रॉप`
                  : option.infoText;

              const optionSpeech =
                language === "te"
                  ? `${localizedTitle}. ప్రయాణ దూరం ${draft.distanceKm} కిలోమీటర్లు, ఛార్జ్ ${fare} రూపాయలు, డ్రైవర్ ${option.etaMinutes} నిమిషాల్లో వస్తారు. బుక్ చేయడానికి బటన్ తాకండి లేదా పేరు చెప్పండి.`
                  : language === "hi"
                  ? `${localizedTitle}। यात्रा दूरी ${draft.distanceKm} किलोमीटर, किराया ${fare} रुपये, ड्राइवर ${option.etaMinutes} मिनट में पहुँचेंगे। बुक करने के लिए बटन दबाएँ या नाम बोलें।`
                  : `${option.title}. Trip distance ${draft.distanceKm} km, fare is ${fare} rupees, driver arrives in ${option.etaMinutes} minutes. Tap button or speak to book.`;

              return (
                <div
                  key={option.id}
                  role="region"
                  aria-label={`${option.title} Option`}
                  className="relative bg-surface-container-lowest rounded-xl shadow-md p-5 flex flex-col gap-3 transition-transform active:scale-[0.99]"
                >
                  {option.featured && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-container text-on-tertiary text-[16px] font-bold">
                        <span className="material-symbols-outlined text-[18px] material-symbols-filled">
                          star
                        </span>
                        {copy.bestValueTag}
                      </span>
                      <span className="inline-flex items-center gap-1 text-tertiary-container text-[16px] font-bold">
                        <span className="material-symbols-outlined text-[20px]">
                          bolt
                        </span>
                        {copy.fastestTag}
                      </span>
                    </div>
                  )}

                  <div
                    className={`flex items-center justify-between gap-3 ${
                      option.featured ? "mt-1" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-xl bg-surface-container-high flex items-center justify-center shadow-inner shrink-0">
                        <span
                          aria-label={option.title}
                          className="text-3xl"
                          role="img"
                        >
                          {option.emoji}
                        </span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <h3 className="text-[22px] leading-[30px] font-semibold text-on-surface truncate">
                          {localizedTitle}
                        </h3>
                        <span className="text-[18px] leading-[28px] text-on-surface-variant font-medium truncate">
                          {localizedSubtitle}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Speaker button on vehicle card: Tap once to speak, tap again to stop */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSpeech?.(optionSpeech, optionKey);
                        }}
                        aria-label={
                          isOptionSpeaking
                            ? `Stop speaking ${option.title} details`
                            : `Listen to ${option.title} details`
                        }
                        className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                          isOptionSpeaking
                            ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                            : "bg-surface-container text-primary hover:bg-surface-container-high"
                        }`}
                      >
                        <span className="material-symbols-outlined text-2xl material-symbols-filled">
                          {isOptionSpeaking ? "stop" : "volume_up"}
                        </span>
                      </button>

                      <div className="text-right">
                        <div className="text-[28px] leading-[36px] text-on-surface font-extrabold tabular-nums">
                          ₹{fare}
                        </div>
                        <span
                          className={`text-[16px] leading-[24px] font-semibold ${
                            option.featured
                              ? "text-tertiary-container"
                              : "text-on-surface-variant"
                          }`}
                        >
                          {localizedRightTag}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-surface-container-low rounded-lg p-2.5 flex items-center gap-2 text-on-surface-variant text-[18px] leading-[28px] font-medium">
                    <span className="material-symbols-outlined text-primary text-[22px] shrink-0">
                      {option.infoIcon}
                    </span>
                    <span className="tabular-nums">{localizedInfoText}</span>
                  </div>

                  <button
                    type="button"
                    disabled={Boolean(selectedToast)}
                    aria-label={`Select ${option.shortLabel} for ${fare} rupees`}
                    onClick={() =>
                      handleChooseVehicle(
                        option.id,
                        option.shortLabel,
                        fare,
                        option.etaMinutes
                      )
                    }
                    className="w-full min-h-[56px] rounded-xl bg-tertiary-container hover:bg-tertiary text-on-tertiary flex items-center justify-center gap-2 text-[18px] leading-[26px] font-bold active:scale-95 transition-all shadow-md focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-75"
                  >
                    <span className="tabular-nums">
                      {copy.selectWord} {option.shortLabel} • ₹{fare}
                    </span>
                    <span className="material-symbols-outlined text-[24px]">
                      arrow_forward
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Bottom Voice Control Hub */}
          <div className="mt-7 flex flex-col items-center gap-3 bg-surface-container rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 text-center">
              <span className="material-symbols-outlined text-primary text-[24px] shrink-0">
                record_voice_over
              </span>
              <p className="text-[18px] leading-[28px] text-on-surface font-medium">
                {isOverviewSpeaking ? (
                  <>🔊 {copy.threeRidesReply}</>
                ) : (
                  <>
                    {copy.chooseAutoHintPrefix}{" "}
                    <span className="font-bold text-primary">
                      {copy.chooseAutoPhrase}
                    </span>{" "}
                    {copy.orWord}{" "}
                    <span className="font-bold text-primary">
                      {copy.chooseCabPhrase}
                    </span>{" "}
                    {copy.chooseAutoHintSuffix}
                  </>
                )}
              </p>
            </div>

            {/* 70px Coral Crimson mic button with layered accessible pulse */}
            <div className="relative flex items-center justify-center my-2">
              {isListeningSelect && (
                <div className="absolute w-[86px] h-[86px] rounded-full bg-secondary-container/30 animate-ping pointer-events-none" />
              )}
              <button
                type="button"
                aria-label="Tap to speak selection"
                aria-pressed={isListeningSelect}
                onClick={onToggleVoiceSelect}
                className={`relative z-10 w-[70px] h-[70px] rounded-full shadow-xl flex items-center justify-center active:scale-90 transition-transform focus-visible:outline-2 focus-visible:outline-primary ${
                  isListeningSelect
                    ? "bg-secondary text-on-secondary-container ring-4 ring-secondary-fixed"
                    : "bg-secondary-container text-on-secondary-container"
                }`}
              >
                <span className="material-symbols-outlined text-[36px] material-symbols-filled">
                  {isListeningSelect ? "graphic_eq" : "mic"}
                </span>
              </button>
            </div>

            <span className="text-[16px] leading-[24px] text-on-surface-variant font-semibold">
              {isListeningSelect
                ? copy.listeningTapAnytime
                : copy.micPausedHint}
            </span>
          </div>

          {/* Selection Confirmation Toast */}
          {selectedToast && (
            <div
              role="status"
              className="fixed inset-x-4 bottom-24 max-w-xl mx-auto bg-tertiary-container text-on-tertiary p-5 rounded-xl shadow-2xl flex items-center justify-between gap-3 z-50"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[32px] text-tertiary-fixed material-symbols-filled">
                  check_circle
                </span>
                <div>
                  <p className="text-[18px] leading-[26px] font-bold">
                    {selectedToast.name} {copy.selectedSuffix}
                  </p>
                  <p className="text-[18px] leading-[28px] opacity-90 tabular-nums">
                    {copy.confirmingForPrefix} ₹{selectedToast.price}...
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined animate-spin text-[28px]">
                progress_activity
              </span>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
