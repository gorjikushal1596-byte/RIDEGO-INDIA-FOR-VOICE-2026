import { useState } from "react";
import { LanguageCode, PendingRideDraft, TabId } from "../types";
import { RIDEGO_IMAGES } from "../data/rideData";
import { TranslationCopy } from "../i18n";
import { ImageWithFallback } from "./ImageWithFallback";

interface RideConfirmViewProps {
  draft: PendingRideDraft;
  language: LanguageCode;
  copy: TranslationCopy;
  isListeningConfirm: boolean;
  onLanguageChange: (lang: LanguageCode) => void;
  onNavigateProfile: (tab: TabId) => void;
  onBack: () => void;
  onReplaySpeech: (spokenText: string) => void;
  onConfirmRide: () => void;
  onReSpeak: () => void;
  onToggleVoiceConfirm: () => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
}

export function RideConfirmView({
  draft,
  language,
  copy,
  isListeningConfirm,
  onLanguageChange,
  onNavigateProfile,
  onBack,
  onReplaySpeech,
  onConfirmRide,
  onReSpeak,
  onToggleVoiceConfirm,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
}: RideConfirmViewProps) {
  const [isFindingDrivers, setIsFindingDrivers] = useState(false);

  const langButtons: { code: LanguageCode; label: string; aria: string }[] = [
    { code: "en", label: "EN", aria: "English" },
    { code: "te", label: "తె", aria: "Telugu" },
    { code: "hi", label: "हिं", aria: "Hindi" },
  ];

  const replayKey = "confirm-replay";
  const isThisSpeaking = isSpeaking && speakingKey === replayKey;

  const handleReplay = () => {
    const readText =
      language === "te"
        ? `మీరు ${draft.destinationName}, ${draft.destinationLocality} వెళ్లాలని చెప్పారా? ప్రయాణ దూరం ${draft.distanceKm} కిలోమీటర్లు, సుమారు సమయం ${draft.tripDurationMinutes} నిమిషాలు, ఛార్జ్ సుమారు ${draft.baseFareInr} రూపాయలు. అవును లేదా కాదు చెప్పండి.`
        : language === "hi"
        ? `क्या आपने ${draft.destinationName}, ${draft.destinationLocality} जाने के लिए कहा? यात्रा दूरी ${draft.distanceKm} किलोमीटर, समय लगभग ${draft.tripDurationMinutes} मिनट, किराया करीब ${draft.baseFareInr} रुपये है। हाँ या नहीं बोलें।`
        : `Did you say ${draft.destinationName}, ${draft.destinationLocality}? Distance is ${draft.distanceKm} km, about ${draft.tripDurationMinutes} minutes, estimated fare is ${draft.baseFareInr} rupees. Tap or say Yes or No.`;

    if (onToggleSpeech) {
      onToggleSpeech(readText, replayKey);
    } else {
      onReplaySpeech(readText);
    }
  };

  const handleConfirmClick = () => {
    if (isFindingDrivers) return;
    setIsFindingDrivers(true);
    window.setTimeout(() => {
      setIsFindingDrivers(false);
      onConfirmRide();
    }, 750);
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
        <div className="flex flex-col w-full pb-72 space-y-4">
          {/* Spoken Transcript Feedback Card */}
          <section className="w-full bg-surface-container-lowest rounded-xl shadow-md p-5 flex flex-col gap-3.5 transition-all">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container text-primary-container text-[16px] font-bold">
                <span className="material-symbols-outlined text-[20px] animate-pulse material-symbols-filled">
                  mic
                </span>
                <span>{copy.voiceRecognized}</span>
              </div>
              <div className="flex items-center gap-1.5 text-outline">
                <span className="inline-block w-2 h-2 rounded-full bg-tertiary-container" />
                <span className="text-[16px] font-bold text-on-surface-variant">
                  {copy.highConfidence}
                </span>
              </div>
            </div>

            {/* Spoken Quote */}
            <div className="relative bg-surface-container-low rounded-lg p-3.5">
              <span className="material-symbols-outlined text-outline-variant absolute top-2 right-2 text-[28px] opacity-40 select-none">
                format_quote
              </span>
              <p className="text-[22px] leading-[30px] font-semibold text-on-surface pr-6 tracking-normal">
                “{draft.spokenQuote}”
              </p>
            </div>

            {/* Audio Replay Action: Tap to speak, tap again to stop */}
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                aria-label={isThisSpeaking ? "Stop speaking confirmation" : "Replay audio read-back"}
                onClick={handleReplay}
                className={`min-h-[48px] px-4 rounded-lg active:scale-95 text-[16px] font-bold flex items-center gap-2.5 transition-all ${
                  isThisSpeaking
                    ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                    : "bg-surface-container-high hover:bg-surface-container-highest text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[24px] material-symbols-filled">
                  {isThisSpeaking ? "stop" : "volume_up"}
                </span>
                <span>
                  {isThisSpeaking
                    ? language === "te"
                      ? "ఆపండి"
                      : language === "hi"
                      ? "रोकें"
                      : "Stop Speaking"
                    : copy.replaySpeech}
                </span>
              </button>
              <span className="text-[18px] leading-[28px] font-medium text-on-surface-variant flex items-center gap-1">
                <span className="material-symbols-outlined text-[18px]">
                  verified
                </span>
                {copy.autoReadEnabled}
              </span>
            </div>
          </section>

          {/* Destination Confirmation Card */}
          <section className="w-full bg-surface-container-lowest rounded-xl shadow-md p-5 flex flex-col gap-4">
            {/* Header with clear visual anchor */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined text-[30px] material-symbols-filled">
                  {draft.iconName}
                </span>
              </div>
              <div>
                <p className="text-[16px] font-bold text-on-surface-variant uppercase tracking-wider">
                  {copy.step2of3}
                </p>
                <h2 className="text-[24px] leading-[32px] font-bold text-on-surface">
                  {copy.confirmDestinationTitle}
                </h2>
              </div>
            </div>

            {/* Highlighted Question Box */}
            <div className="bg-surface-container rounded-xl p-4 flex flex-col gap-3">
              <span className="text-[18px] leading-[26px] font-bold text-on-surface-variant">
                {copy.didYouSay}
              </span>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-secondary text-[32px] mt-0.5 shrink-0 material-symbols-filled">
                  location_on
                </span>
                <div className="flex flex-col min-w-0">
                  <h3 className="text-[24px] font-bold text-on-surface leading-snug">
                    {draft.destinationName}
                  </h3>
                  <p className="text-[20px] leading-[30px] text-primary font-bold">
                    {draft.destinationLocality}
                  </p>
                  <p className="text-[18px] leading-[28px] text-on-surface-variant mt-0.5 font-medium">
                    {draft.destinationNote} · {language === "te" ? "సుమారు" : language === "hi" ? "अनुमानित" : "Est."} ₹{draft.baseFareInr} (
                    {language === "te"
                      ? draft.recommendedVehicle === "Auto" ? "ఆటో" : draft.recommendedVehicle === "Prime Sedan" ? "ప్రైమ్ సెడాన్" : "మినీ ఏసీ క్యాబ్"
                      : language === "hi"
                      ? draft.recommendedVehicle === "Auto" ? "ऑटो" : draft.recommendedVehicle === "Prime Sedan" ? "प्राइम सेडान" : "मिनी एसी कैब"
                      : draft.recommendedVehicle})
                  </p>
                </div>
              </div>

              {/* Quick Metrics Strip */}
              <div className="grid grid-cols-2 gap-2 mt-2 pt-3 bg-surface-container-lowest rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[24px]">
                    distance
                  </span>
                  <div>
                    <p className="text-[16px] font-bold text-on-surface-variant">
                      {copy.distanceLabel}
                    </p>
                    <p className="text-[22px] font-semibold text-on-surface tabular-nums">
                      {draft.distanceKm} km
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-tertiary-container text-[24px]">
                    schedule
                  </span>
                  <div>
                    <p className="text-[16px] font-bold text-on-surface-variant">
                      {copy.estimatedLabel}
                    </p>
                    <p className="text-[22px] font-semibold text-on-surface tabular-nums">
                      ~{draft.tripDurationMinutes} mins
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Map Snippet for spatial reassurance */}
            <div className="w-full h-32 rounded-lg bg-surface-container-high overflow-hidden relative">
              <ImageWithFallback
                src={RIDEGO_IMAGES.mapPreview}
                alt={`Map route to ${draft.destinationName}`}
                className="w-full h-full object-cover opacity-50"
                fallbackIcon="map"
                fallbackClassName="w-full h-full bg-surface-container-high text-primary"
              />
              <div className="absolute inset-0 bg-primary/10 flex items-center justify-center pointer-events-none">
                <div className="px-4 py-2 rounded-full bg-surface text-on-surface text-[16px] font-bold shadow-sm flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[20px] material-symbols-filled">
                    pin_drop
                  </span>
                  <span>Route: {draft.routeShortName}</span>
                </div>
              </div>
            </div>

            {/* Reassuring Audio Voice Prompter Banner */}
            <div className="bg-surface-container-low rounded-lg p-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed shrink-0">
                <span className="material-symbols-outlined text-[20px] material-symbols-filled">
                  hearing
                </span>
              </div>
              <p className="text-[18px] leading-[28px] text-on-surface font-medium">
                {copy.readyForAnswerPrefix}{" "}
                <strong className="text-on-surface font-bold">
                  {copy.yesWord}
                </strong>{" "}
                {copy.orWord}{" "}
                <strong className="text-on-surface font-bold">
                  {copy.noWord}
                </strong>
                .
              </p>
            </div>

            {/* Two Massive Tactile Action Buttons */}
            <div className="flex flex-col gap-3 pt-2">
              <button
                type="button"
                disabled={isFindingDrivers}
                aria-label="Yes, destination is correct"
                onClick={handleConfirmClick}
                className="w-full min-h-[64px] px-6 py-4 rounded-xl bg-tertiary-container hover:bg-tertiary text-on-tertiary active:scale-[0.98] shadow-lg flex items-center justify-center gap-3 transition-transform focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-90"
              >
                <span
                  className={`material-symbols-outlined text-[32px] font-bold ${
                    isFindingDrivers ? "animate-spin" : ""
                  }`}
                >
                  {isFindingDrivers ? "progress_activity" : "check_circle"}
                </span>
                <span className="text-[28px] sm:text-[30px] leading-[38px] font-extrabold tracking-wide">
                  {isFindingDrivers
                    ? copy.findingDriversBtn
                    : copy.yesCorrectBtn}
                </span>
              </button>

              <button
                type="button"
                disabled={isFindingDrivers}
                aria-label="No, destination is incorrect, re-speak"
                onClick={onReSpeak}
                className="w-full min-h-[60px] px-6 py-3 rounded-xl bg-surface-container-high hover:bg-error-container text-on-surface hover:text-on-error-container active:scale-[0.98] flex items-center justify-center gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="material-symbols-outlined text-[28px] text-secondary">
                  cancel
                </span>
                <span className="text-[22px] leading-[30px] font-bold">
                  {copy.noRespeakBtn}
                </span>
              </button>
            </div>
          </section>

          {/* Sticky Bottom Voice Hub */}
          <footer className="w-full pt-3 flex flex-col items-center justify-center">
            <div className="relative flex flex-col items-center">
              <div className="absolute w-24 h-24 rounded-full bg-secondary-container/20 animate-ping pointer-events-none" />
              <div className="absolute w-20 h-20 rounded-full bg-secondary-container/30 pointer-events-none" />
              <button
                type="button"
                aria-label="Tap to speak your answer"
                aria-pressed={isListeningConfirm}
                onClick={onToggleVoiceConfirm}
                className={`relative w-20 h-20 rounded-full text-on-secondary-container shadow-xl flex items-center justify-center active:scale-90 transition-transform focus-visible:outline-2 focus-visible:outline-primary ${
                  isListeningConfirm
                    ? "bg-secondary ring-4 ring-secondary-fixed"
                    : "bg-secondary-container hover:bg-secondary"
                }`}
              >
                <span className="material-symbols-outlined text-[40px] material-symbols-filled">
                  {isListeningConfirm ? "graphic_eq" : "mic"}
                </span>
              </button>
              <p className="mt-2.5 text-[18px] leading-[26px] text-on-surface font-bold text-center">
                {isListeningConfirm
                  ? language === "te"
                    ? "● వింటున్నాను... మాట్లాడిన తర్వాత మైక్ మళ్ళీ నొక్కండి"
                    : language === "hi"
                    ? "● सुन रहा हूँ... बोलने के बाद माइक दोबारा दबाएँ"
                    : "● Recording... Tap mic again to finish"
                  : copy.listeningYesOrNo}
              </p>
              <p className="text-[18px] leading-[28px] text-on-surface-variant text-center font-medium">
                {copy.tapMicAnytime}
              </p>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
