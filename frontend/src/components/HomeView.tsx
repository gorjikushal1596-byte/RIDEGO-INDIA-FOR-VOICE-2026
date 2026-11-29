import { useState } from "react";
import { ActiveMealOrder, ActiveRide, LanguageCode, SavedPlace, UserPreferences } from "../types";
import { CURRENT_PICKUP_ADDRESS, RIDEGO_IMAGES } from "../data/rideData";
import { TranslationCopy } from "../i18n";
import { ImageWithFallback } from "./ImageWithFallback";
import { ActiveRideBanner } from "./ActiveRideBanner";

const QUICK_SUGGESTIONS: Record<
  LanguageCode,
  Array<{ emoji: string; label: string; text: string }>
> = {
  te: [
    { emoji: "🏥", label: "అపోలో హాస్పిటల్", text: "నాకు అపోలో హాస్పిటల్ కి వెళ్ళాలి" },
    { emoji: "🍲", label: "తాతయ్య భోజనం", text: "తాతయ్య కోసం మృదువైన భోజనం మెనూ చూపించు" },
    { emoji: "💊", label: "మందుల షెడ్యూల్", text: "నా మందుల రీఫిల్ షెడ్యూల్ చూపించు" },
    { emoji: "🛺", label: "తక్కువ ధరలో ఆటో", text: "నాకు తక్కువ ధరలో ఆటో కావాలి" },
    { emoji: "🚂", label: "సికింద్రాబాద్ స్టేషన్", text: "సికింద్రాబాద్ రైల్వే స్టేషన్ కి తీసుకెళ్ళు" },
    { emoji: "🛕", label: "బిర్లా మందిర్", text: "బిర్లా మందిర్ కి వెళ్ళాలి" },
    { emoji: "🚨", label: "ఎమర్జెన్సీ సహాయం (SOS)", text: "అత్యవసర సహాయం కావాలి" },
  ],
  hi: [
    { emoji: "🏥", label: "अपोलो अस्पताल", text: "मुझे अपोलो अस्पताल जाना है" },
    { emoji: "🍲", label: "दादाजी का भोजन", text: "दादाजी के लिए हल्का भोजन मेनू दिखाओ" },
    { emoji: "💊", label: "दवाइयों का समय", text: "मेरी दवाइयों का रीफ़िल शेड्यूल दिखाओ" },
    { emoji: "🛺", label: "सस्ती ऑटो", text: "मुझे सस्ती ऑटो चाहिए" },
    { emoji: "🚂", label: "रेलवे स्टेशन", text: "सिकंदराबाद रेलवे स्टेशन ले चलो" },
    { emoji: "🛕", label: "बिड़ला मंदिर", text: "बिड़ला मंदिर जाना है" },
    { emoji: "🚨", label: "आपातकालीन सहायता (SOS)", text: "आपातकालीन सहायता चाहिए" },
  ],
  en: [
    { emoji: "🏥", label: "Apollo Hospital", text: "Take me to Apollo Hospital" },
    { emoji: "🍲", label: "Dadaji Meals", text: "Show mild meal options for Dadaji" },
    { emoji: "💊", label: "Meds Schedule", text: "Show my medicine refill schedule" },
    { emoji: "🛺", label: "Cheap Auto", text: "I want a cheap auto rickshaw" },
    { emoji: "🚂", label: "Railway Station", text: "Take me to Secunderabad Railway Station" },
    { emoji: "🛕", label: "Birla Mandir", text: "Take me to Birla Mandir" },
    { emoji: "🚨", label: "Emergency Help (SOS)", text: "Emergency assistance needed" },
  ],
};

interface HomeViewProps {
  language?: LanguageCode;
  copy: TranslationCopy;
  preferences: UserPreferences;
  savedPlaces: SavedPlace[];
  activeRide: ActiveRide | null;
  activeMealOrder?: ActiveMealOrder | null;
  isListening: boolean;
  isProcessingVoice: boolean;
  micLevel?: number;
  userSpokenText?: string | null;
  liveCaption: string;
  voiceError: string | null;
  onToggleListening: () => void;
  onReadCaptionAloud: () => void;
  onSelectPlace: (place: SavedPlace) => void;
  onToggleVolumeMute: () => void;
  onToggleAutoListen: () => void;
  onSubmitVoiceText: (text: string) => void;
  onOpenSos: () => void;
  onToggleShareFamily: () => void;
  onCompleteRide: () => void;
  onCancelRide: () => void;
  onSpeakRideStatus: () => void;
  onOpenTracker: () => void;
  onOpenMeals?: () => void;
  onOpenMealTracker?: () => void;
  onOpenMeds?: () => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
}

export function HomeView({
  language,
  copy,
  preferences,
  savedPlaces,
  activeRide,
  activeMealOrder = null,
  isListening,
  isProcessingVoice,
  micLevel = 0,
  userSpokenText = null,
  liveCaption,
  voiceError,
  onToggleListening,
  onReadCaptionAloud,
  onSelectPlace,
  onToggleVolumeMute,
  onToggleAutoListen,
  onSubmitVoiceText,
  onOpenSos,
  onToggleShareFamily,
  onCompleteRide,
  onCancelRide,
  onSpeakRideStatus,
  onOpenTracker,
  onOpenMeals,
  onOpenMealTracker,
  onOpenMeds,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
}: HomeViewProps) {
  const [showTextInput, setShowTextInput] = useState(false);
  const [typedQuery, setTypedQuery] = useState("");

  const currentLang: LanguageCode = language || "en";
  const quickList = QUICK_SUGGESTIONS[currentLang] || QUICK_SUGGESTIONS.en;

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedQuery.trim()) return;
    onSubmitVoiceText(typedQuery.trim());
    setTypedQuery("");
  };

  const getLocalizedPlaceTitle = (place: SavedPlace) => {
    if (place.key && copy.placeLabels[place.key]) {
      return copy.placeLabels[place.key];
    }
    return place.label;
  };

  const showActiveWave = isListening || isProcessingVoice || preferences.autoListen;

  const greetingSpeechText =
    currentLang === "te"
      ? "నమస్కారం దాదాజీ. మీరు ఎక్కడికి వెళ్ళాలనుకుంటున్నారు? మాట్లాడటానికి మైక్ నొక్కండి లేదా క్రింది స్థలాలను ఎంచుకోండి."
      : currentLang === "hi"
      ? "नमस्ते दादाजी। आप कहाँ जाना चाहते हैं? बोलने के लिए माइक दबाएँ या नीचे दी गई जगह चुनें।"
      : "Hello Dadaji. Where would you like to travel today? Tap the mic to speak or select a place below.";

  const isGreetingSpeaking = isSpeaking && speakingKey === "home-greeting";
  const isCaptionSpeaking = isSpeaking && speakingKey === "home-caption";

  return (
    <div className="flex flex-col w-full pb-64 space-y-5">
      {activeRide && (
        <ActiveRideBanner
          ride={activeRide}
          copy={copy}
          onToggleShareFamily={onToggleShareFamily}
          onCompleteRide={onCompleteRide}
          onCancelRide={onCancelRide}
          onSpeakRideStatus={onSpeakRideStatus}
          onOpenTracker={onOpenTracker}
          onToggleSpeech={onToggleSpeech}
          isSpeaking={isSpeaking}
          speakingKey={speakingKey}
        />
      )}

      {/* Active Food Delivery Banner for Dadaji */}
      {activeMealOrder && (
        <section
          role="button"
          tabIndex={0}
          onClick={onOpenMealTracker}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpenMealTracker?.();
            }
          }}
          className="bg-[#065F46] text-surface-container-lowest rounded-xl p-4 shadow-md flex items-center justify-between gap-3 cursor-pointer group border-2 border-[#043e2e]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-surface-container-lowest/20 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[30px] text-surface-container-lowest material-symbols-filled animate-pulse">
                restaurant
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[12px] uppercase font-bold tracking-wider bg-surface-container-lowest/25 px-2 py-0.5 rounded text-surface-container-lowest">
                  {currentLang === "te"
                    ? "భోజనం దారిలో ఉంది"
                    : currentLang === "hi"
                    ? "भोजन रास्ते में"
                    : "Meal En Route"}
                </span>
                <span className="text-[13px] text-surface-container-lowest/90 font-bold">
                  ~{activeMealOrder.etaMinutes} mins
                </span>
              </div>
              <p className="text-[17px] font-bold text-surface-container-lowest truncate mt-1">
                {currentLang === "te"
                  ? activeMealOrder.meal.nameTe
                  : currentLang === "hi"
                  ? activeMealOrder.meal.nameHi
                  : activeMealOrder.meal.nameEn} • {activeMealOrder.driverName}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-10 h-10 rounded-full bg-surface-container-lowest text-[#065F46] flex items-center justify-center group-hover:scale-105 transition-transform shadow-sm">
              <span className="material-symbols-outlined text-2xl font-bold">
                chevron_right
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Friendly Warm Greeting Section */}
      <section className="bg-surface-container-lowest rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1
                className={`font-bold text-on-surface leading-[32px] ${
                  preferences.largeText ? "text-[28px]" : "text-[24px]"
                }`}
              >
                {copy.greetingTitle} 🙏
              </h1>
              {/* Tap once to speak greeting instructions, tap again to stop */}
              <button
                type="button"
                onClick={() => onToggleSpeech?.(greetingSpeechText, "home-greeting")}
                aria-label={
                  isGreetingSpeaking
                    ? "Stop speaking greeting"
                    : "Listen to greeting and instructions"
                }
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isGreetingSpeaking
                    ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                    : "bg-surface-container text-primary hover:bg-surface-container-high"
                }`}
              >
                <span className="material-symbols-outlined text-xl material-symbols-filled">
                  {isGreetingSpeaking ? "stop" : "volume_up"}
                </span>
              </button>
            </div>
            <p
              className={`font-medium text-on-surface-variant leading-[30px] ${
                preferences.largeText ? "text-[22px]" : "text-[20px]"
              }`}
            >
              {copy.greetingSubtitle}
            </p>
          </div>
          <div className="relative w-14 h-14 rounded-full overflow-hidden bg-surface-container flex items-center justify-center shrink-0">
            <ImageWithFallback
              src={RIDEGO_IMAGES.dadajiPortrait}
              alt="Dadaji smiling portrait"
              className="w-full h-full object-cover"
              fallbackIcon="elderly"
              fallbackClassName="w-full h-full bg-surface-container text-primary"
            />
          </div>
        </div>

        {/* Reassuring Volume / Accessibility Quick Readout */}
        <div className="mt-4 pt-3 flex items-center justify-between text-on-surface-variant gap-2">
          <button
            type="button"
            onClick={onToggleVolumeMute}
            className="flex items-center space-x-2 min-h-[44px] rounded-lg hover:bg-surface-container-low px-1 -ml-1 transition-colors"
          >
            <span className="material-symbols-outlined text-tertiary-container material-symbols-filled">
              {preferences.speakerVolume > 0 ? "volume_up" : "volume_off"}
            </span>
            <span className="text-[16px] font-bold tracking-[0.02em] tabular-nums">
              {copy.speakerVolume}: {preferences.speakerVolume}%
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoListen}
            aria-pressed={preferences.autoListen}
            className={`px-3 py-1 min-h-[36px] rounded-full text-[16px] font-bold transition-colors ${
              preferences.autoListen
                ? "bg-surface-container text-primary"
                : "bg-surface-container-low text-on-surface-variant"
            }`}
          >
            {copy.autoListening}
            {!preferences.autoListen ? " (Off)" : ""}
          </button>
        </div>
      </section>

      {/* Live Spoken Transcript & Listening Wave Box */}
      <section className="bg-surface-container-lowest rounded-xl p-5 shadow-md flex flex-col space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2 min-w-0">
            <span className="relative flex h-3.5 w-3.5 shrink-0">
              {showActiveWave && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75" />
              )}
              <span
                className={`relative inline-flex rounded-full h-3.5 w-3.5 ${
                  showActiveWave ? "bg-secondary-container" : "bg-primary"
                }`}
              />
            </span>
            <span className="text-[22px] leading-[30px] text-on-surface font-bold tracking-tight truncate">
              {isProcessingVoice
                ? (currentLang === "te" ? "మీ మాటలను అర్థం చేసుకుంటున్నాం..." : currentLang === "hi" ? "आपकी बात समझ रहे हैं..." : "Understanding your voice...")
                : isListening
                ? (currentLang === "te" ? "● రికార్డ్ అవుతోంది... (ఆపడానికి మళ్ళీ నొక్కండి)" : currentLang === "hi" ? "● रिकॉर्ड हो रहा है... (रोकने के लिए दोबारा दबाएँ)" : "● Recording... (Tap mic again to finish)")
                : copy.listeningPaused}
            </span>
          </div>

          {/* Toggle speech on live caption: tap once to speak, tap again to stop */}
          <button
            type="button"
            onClick={() => {
              if (onToggleSpeech) {
                onToggleSpeech(liveCaption.replace(/[“”]/g, ""), "home-caption");
              } else {
                onReadCaptionAloud();
              }
            }}
            aria-label={
              isCaptionSpeaking
                ? "Stop speaking caption"
                : "Listen to caption aloud"
            }
            className={`w-12 h-12 rounded-full flex items-center justify-center active:scale-95 transition-transform shrink-0 ${
              isCaptionSpeaking
                ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                : "bg-surface-container-high text-primary hover:bg-surface-container-highest"
            }`}
          >
            <span className="material-symbols-outlined text-2xl material-symbols-filled">
              {isCaptionSpeaking ? "stop" : "volume_up"}
            </span>
          </button>
        </div>

        {/* Active Voice Waveform Visualization */}
        <div className="bg-surface-container-low rounded-lg p-4 flex flex-col items-center justify-center min-h-[96px] space-y-2">
          <div
            className="flex items-center justify-center space-x-2 h-10 w-full"
            id="wave-bars"
            aria-hidden="true"
          >
            {[0.6, 1.0, 1.2, 0.8, 1.1, 0.7].map((mult, i) => {
              const barHeightPx = isListening
                ? Math.max(10, Math.round(12 + micLevel * 28 * mult))
                : isProcessingVoice
                ? 24
                : 12;
              return (
                <span
                  key={i}
                  style={{ height: `${barHeightPx}px` }}
                  className={`w-2.5 rounded-full transition-all duration-100 ${
                    isListening
                      ? "bg-secondary"
                      : isProcessingVoice
                      ? "bg-secondary-container animate-pulse"
                      : "bg-primary/35"
                  }`}
                />
              );
            })}
          </div>

          {userSpokenText && (
            <div className="w-full bg-surface-container-lowest border border-primary/20 rounded-lg px-3 py-2 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant block">
                {currentLang === "te"
                  ? "మీరు చెప్పింది:"
                  : currentLang === "hi"
                  ? "आपने कहा:"
                  : "You spoke:"}
              </span>
              <span className="text-[19px] font-bold text-primary">
                “{userSpokenText}”
              </span>
            </div>
          )}

          <p
            id="live-caption"
            className={`text-[22px] leading-[30px] text-center ${
              isListening
                ? "text-secondary font-bold"
                : "text-primary font-semibold italic"
            }`}
          >
            {liveCaption}
          </p>
        </div>

        {voiceError && (
          <div
            role="status"
            className="bg-primary-fixed/40 border border-primary/20 text-on-surface rounded-xl p-3.5 text-[15px] font-semibold flex flex-col sm:flex-row items-center justify-between gap-2.5 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-xl shrink-0 material-symbols-filled">
                info
              </span>
              <span>{voiceError}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleListening}
                className="px-3 py-1.5 bg-secondary-container text-on-secondary rounded-lg text-sm font-bold shadow-sm hover:bg-secondary active:scale-95 transition-all"
              >
                {currentLang === "te"
                  ? "మళ్ళీ మైక్ నొక్కండి"
                  : currentLang === "hi"
                  ? "फिर बोलें"
                  : "Try Mic"}
              </button>
              <button
                type="button"
                onClick={() => setShowTextInput(true)}
                className="px-3 py-1.5 bg-primary text-on-primary rounded-lg text-sm font-bold shadow-sm active:scale-95 transition-all"
              >
                {currentLang === "te"
                  ? "టైప్ చేయండి"
                  : currentLang === "hi"
                  ? "लिखें"
                  : "Type"}
              </button>
            </div>
          </div>
        )}

        {/* 1-Tap Quick Voice Commands with Audio Toggle Button */}
        <div className="w-full space-y-2 pt-2 border-t border-outline-variant/30">
          <p className="text-[13px] font-bold text-on-surface-variant uppercase tracking-wider text-center flex items-center justify-center gap-1.5">
            <span className="material-symbols-outlined text-secondary-container text-base material-symbols-filled">
              record_voice_over
            </span>
            <span>
              {currentLang === "te"
                ? "త్వరిత వాయిస్ ఆదేశాలు (1-ట్యాప్):"
                : currentLang === "hi"
                ? "त्वरित आवाज़ विकल्प (1-टैप):"
                : "1-Tap Quick Voice Commands:"}
            </span>
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {quickList.map((item) => {
              const itemKey = `quick-${item.text}`;
              const isThisSpeaking = isSpeaking && speakingKey === itemKey;
              return (
                <div
                  key={item.text}
                  className="inline-flex items-center rounded-xl bg-surface-container border border-outline-variant/60 shadow-sm overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => onSubmitVoiceText(item.text)}
                    disabled={isProcessingVoice}
                    className="px-3 py-2 hover:bg-primary hover:text-on-primary text-on-surface text-[14px] font-bold flex items-center gap-1.5 active:scale-95 transition-all disabled:opacity-50"
                  >
                    <span>{item.emoji}</span>
                    <span>{item.label}</span>
                  </button>
                  {/* Speaker toggle on each quick command */}
                  <button
                    type="button"
                    onClick={() => onToggleSpeech?.(item.text, itemKey)}
                    aria-label={`Listen: ${item.label}`}
                    className={`px-2 py-2 border-l border-outline-variant/40 flex items-center justify-center transition-all ${
                      isThisSpeaking
                        ? "bg-secondary text-on-secondary ring-1 ring-secondary animate-pulse"
                        : "text-primary hover:bg-surface-container-high"
                    }`}
                  >
                    <span className="material-symbols-outlined text-base material-symbols-filled">
                      {isThisSpeaking ? "stop" : "volume_up"}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowTextInput((prev) => !prev)}
          className="text-[16px] leading-[24px] font-bold text-on-surface-variant text-center hover:text-primary transition-colors"
        >
          {copy.speakClearlyHint}
        </button>

        {showTextInput && (
          <form onSubmit={handleTextSubmit} className="flex gap-2 pt-1">
            <input
              type="text"
              value={typedQuery}
              onChange={(e) => setTypedQuery(e.target.value)}
              placeholder={copy.typePlaceholder}
              className="flex-1 min-h-[48px] px-4 rounded-xl bg-surface-container-low border border-outline-variant text-on-surface text-base font-medium focus:outline-2 focus:outline-primary"
            />
            <button
              type="submit"
              disabled={isProcessingVoice || !typedQuery.trim()}
              className="min-h-[48px] px-5 rounded-xl bg-primary text-on-primary font-bold text-base disabled:opacity-50 hover:bg-primary-container transition-colors whitespace-nowrap"
            >
              {copy.sendVoiceBtn}
            </button>
          </form>
        )}
      </section>

      {/* Senior Comfort Meals Quick Card */}
      <section
        className="w-full bg-surface-container-lowest rounded-xl p-4 shadow-sm flex items-center justify-between gap-3 border-2 border-primary/20 hover:border-primary transition-all cursor-pointer group"
        onClick={onOpenMeals}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenMeals?.();
          }
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-primary-fixed text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[32px] material-symbols-filled">
              restaurant
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[20px] font-bold text-on-surface truncate">
                {currentLang === "te"
                  ? "తాతయ్య భోజనం (Senior Meals)"
                  : currentLang === "hi"
                  ? "दादाजी का भोजन (Senior Meals)"
                  : "Dadaji Comfort Meals"}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#065F46]/10 text-[#065F46]">
                100% Veg
              </span>
            </div>
            <p className="text-[15px] font-semibold text-on-surface-variant truncate">
              {currentLang === "te"
                ? "మృదువైన తాలి, పెరుగు అన్నం, పెసరపప్పు ఖిచ్డీ"
                : currentLang === "hi"
                ? "नरम वेज थाली, दही चावल, मूँग दाल खिचड़ी"
                : "Mild Veg Thali, Curd Rice, Moong Dal Khichdi"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const mealsSpeech =
                currentLang === "te"
                  ? "తాతయ్య కోసం మృదువైన భోజనం మెనూ. క్లాసిక్ వెజ్ తాలి, పెరుగు అన్నం మరియు ఖిచ్డీ అందుబాటులో ఉన్నాయి."
                  : currentLang === "hi"
                  ? "दादाजी के लिए नरम भोजन मेनू। वेज थाली, दही चावल और खिचड़ी उपलब्ध हैं।"
                  : "Comfort meals for Dadaji: Veg Thali, Curd Rice, and Khichdi available.";
              onToggleSpeech?.(mealsSpeech, "home-meals-intro");
            }}
            aria-label="Listen to meal options"
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              isSpeaking && speakingKey === "home-meals-intro"
                ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                : "bg-surface-container text-primary hover:bg-surface-container-high"
            }`}
          >
            <span className="material-symbols-outlined text-xl material-symbols-filled">
              {isSpeaking && speakingKey === "home-meals-intro" ? "stop" : "volume_up"}
            </span>
          </button>
          <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary flex items-center justify-center group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-2xl font-bold">
              chevron_right
            </span>
          </div>
        </div>
      </section>

      {/* Senior Healthcare & Medicine Refill Schedule Card */}
      <section
        className="w-full bg-surface-container-lowest rounded-xl p-4 shadow-sm flex items-center justify-between gap-3 border-2 border-primary/20 hover:border-primary transition-all cursor-pointer group"
        onClick={onOpenMeds}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenMeds?.();
          }
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[32px] material-symbols-filled">
              medication
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[20px] font-bold text-on-surface truncate">
                {currentLang === "te"
                  ? "వాణిగో 💊 మందులు & ఆరోగ్యం"
                  : currentLang === "hi"
                  ? "वाणीगो 💊 दवाइयाँ और देखभाल"
                  : "VaniGo 💊 Care & Meds"}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-primary-fixed text-on-primary-fixed">
                Apollo 24/7
              </span>
            </div>
            <p className="text-[15px] font-semibold text-on-surface-variant truncate">
              {currentLang === "te"
                ? "టెల్మిసార్టన్ 40mg • రేపు ఉదయం 11:00 AM రాక"
                : currentLang === "hi"
                ? "टेलमिसार्टन 40mg • कल सुबह 11:00 AM पहुँच"
                : "Telmisartan 40mg • Tomorrow, 11:00 AM"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const medsIntro =
                currentLang === "te"
                  ? "మీ టెల్మిసార్టన్ 40ఎంజీ మందులు అపోలో ఫార్మసీ ద్వారా ప్యాక్ చేయబడ్డాయి. డెలివరీ రేపు ఉదయం 11 గంటలకు షెడ్యూల్ అయింది."
                  : currentLang === "hi"
                  ? "आपकी टेलमिसार्टन 40mg दवा अपोलो फार्मेसी द्वारा जाँची गई है। कल सुबह 11 बजे डिलीवरी होगी।"
                  : "Your Telmisartan 40mg prescription is confirmed at Apollo Pharmacy. Delivery scheduled for tomorrow at 11:00 AM.";
              onToggleSpeech?.(medsIntro, "home-meds-intro");
            }}
            aria-label="Listen to prescription update"
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              isSpeaking && speakingKey === "home-meds-intro"
                ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                : "bg-surface-container text-primary hover:bg-surface-container-high"
            }`}
          >
            <span className="material-symbols-outlined text-xl material-symbols-filled">
              {isSpeaking && speakingKey === "home-meds-intro" ? "stop" : "volume_up"}
            </span>
          </button>
          <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
            <span className="material-symbols-outlined text-2xl font-bold">
              chevron_right
            </span>
          </div>
        </div>
      </section>

      {/* Quick Action Cards for Saved Places with Dedicated Speaker Buttons */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[22px] leading-[30px] text-on-surface font-bold">
            {copy.frequentPlacesTitle}
          </h2>
          <span className="text-[16px] leading-[24px] text-primary font-bold">
            {copy.oneTapDirectRide}
          </span>
        </div>

        <div className="flex flex-col space-y-3">
          {savedPlaces.slice(0, 4).map((place) => {
            const placeKey = `place-${place.id}`;
            const isThisPlaceSpeaking = isSpeaking && speakingKey === placeKey;
            const placeTitle = getLocalizedPlaceTitle(place);
            const placeSpeech =
              currentLang === "te"
                ? `${placeTitle}, ${place.address}. ప్రయాణ దూరం ${place.distanceKm} కిలోమీటర్లు, సమయం ${place.tripDurationMinutes} నిమిషాలు, సుమారు ఛార్జ్ ${place.estimatedFareInr} రూపాయలు.`
                : currentLang === "hi"
                ? `${placeTitle}, ${place.address}। यात्रा दूरी ${place.distanceKm} किलोमीटर, समय लगभग ${place.tripDurationMinutes} मिनट, अनुमानित किराया ${place.estimatedFareInr} रुपये है।`
                : `${placeTitle}, ${place.address}. Distance is ${place.distanceKm} km, about ${place.tripDurationMinutes} minutes, estimated fare is ${place.estimatedFareInr} rupees.`;

            return (
              <div
                key={place.id}
                onClick={() => onSelectPlace(place)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onSelectPlace(place);
                  }
                }}
                className="w-full min-h-[72px] bg-surface-container-lowest active:bg-surface-container p-4 rounded-xl shadow-sm flex items-center justify-between text-left transition-transform active:scale-[0.99] group cursor-pointer"
              >
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div
                    className={`w-[52px] h-[52px] min-w-[52px] rounded-xl ${place.tileBgClass} ${place.tileTextClass} flex items-center justify-center text-2xl shrink-0`}
                  >
                    {place.emoji}
                  </div>
                  <div className="min-w-0 flex flex-col">
                    <span className="text-[22px] leading-tight text-on-surface font-bold truncate">
                      {getLocalizedPlaceTitle(place)}
                    </span>
                    <span className="text-[18px] leading-[28px] text-on-surface-variant font-medium truncate">
                      {place.address}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Speaker Button on Place Card: Tap once to speak, tap again to stop */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSpeech?.(placeSpeech, placeKey);
                    }}
                    aria-label={
                      isThisPlaceSpeaking
                        ? `Stop speaking details for ${getLocalizedPlaceTitle(place)}`
                        : `Listen to details for ${getLocalizedPlaceTitle(place)}`
                    }
                    className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                      isThisPlaceSpeaking
                        ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                        : "bg-surface-container text-primary hover:bg-surface-container-high"
                    }`}
                  >
                    <span className="material-symbols-outlined text-2xl material-symbols-filled">
                      {isThisPlaceSpeaking ? "stop" : "volume_up"}
                    </span>
                  </button>

                  <div className="w-11 h-11 rounded-full bg-surface-container flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors">
                    <span className="material-symbols-outlined text-2xl font-bold">
                      chevron_right
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Large Destination Map Preview */}
      <section className="bg-surface-container-lowest rounded-xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-primary text-2xl">
              near_me
            </span>
            <span className="text-[18px] leading-[26px] font-bold text-on-surface">
              {copy.currentLocationTitle}
            </span>
          </div>
          <span className="text-[16px] leading-[24px] text-tertiary-container font-bold flex items-center gap-1 whitespace-nowrap">
            <span className="material-symbols-outlined text-lg material-symbols-filled">
              check_circle
            </span>
            {copy.gpsHighAccuracy}
          </span>
        </div>

        <div className="w-full h-40 bg-cover bg-center rounded-lg relative overflow-hidden flex items-end p-3 shadow-inner bg-surface-container">
          <ImageWithFallback
            src={RIDEGO_IMAGES.mapPreview}
            alt="Map of Banjara Hills, Hyderabad"
            className="absolute inset-0 w-full h-full object-cover"
            fallbackIcon="map"
            fallbackLabel="Banjara Hills, Hyderabad"
            fallbackClassName="absolute inset-0 w-full h-full bg-surface-container text-primary"
          />
          <div className="relative z-10 bg-surface-container-lowest/90 backdrop-blur-md rounded-lg p-2.5 w-full flex items-center space-x-2.5 shadow-md">
            <span className="material-symbols-outlined text-secondary text-2xl material-symbols-filled">
              my_location
            </span>
            <span className="text-[18px] leading-[28px] text-on-surface font-bold truncate">
              {CURRENT_PICKUP_ADDRESS}
            </span>
          </div>
        </div>
      </section>

      {/* Prominent Senior Voice Dock & Emergency SOS Call Bar */}
      <section className="pt-2 flex flex-col items-center space-y-4">
        {/* Toggle Listening Capsule */}
        <button
          type="button"
          onClick={onToggleListening}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-full min-h-[48px] shadow-sm transition-all ${
            isListening
              ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
              : "bg-surface-container-high text-on-surface hover:bg-surface-container-highest"
          }`}
        >
          <span className="material-symbols-outlined text-xl material-symbols-filled">
            {isListening ? "stop_circle" : "mic"}
          </span>
          <span className="text-[20px] leading-[28px] font-extrabold tracking-wide uppercase">
            {isListening
              ? currentLang === "te"
                ? "● రికార్డింగ్ ముగించడానికి నొక్కండి"
                : currentLang === "hi"
                ? "● रिकॉर्डिंग रोकने के लिए दबाएँ"
                : "● Tap to finish speaking"
              : currentLang === "te"
              ? "మాట్లాడటానికి నొక్కండి"
              : currentLang === "hi"
              ? "बोलने के लिए दबाएँ"
              : copy.tapToSpeakAnytime}
          </span>
        </button>

        {/* Center Hero Microphone Button: Tap to start, Tap to stop! */}
        <div className="relative flex items-center justify-center">
          {isListening && (
            <>
              <div className="absolute w-32 h-32 rounded-full bg-secondary-fixed opacity-70 animate-ping" />
              <div className="absolute w-28 h-28 rounded-full bg-secondary-fixed-dim opacity-90 animate-pulse" />
            </>
          )}
          <button
            type="button"
            id="hero-mic-button"
            onClick={onToggleListening}
            aria-label={
              isListening ? "Stop recording voice" : "Start recording voice"
            }
            aria-pressed={isListening}
            className={`relative w-[96px] h-[96px] rounded-full text-on-secondary shadow-[0_8px_24px_rgba(224,41,40,0.5)] flex items-center justify-center active:scale-90 transition-transform focus-visible:outline-2 focus-visible:outline-primary ${
              isListening
                ? "bg-secondary ring-4 ring-secondary-fixed scale-105"
                : "bg-secondary-container hover:bg-secondary"
            }`}
          >
            <span className="material-symbols-outlined text-5xl font-bold material-symbols-filled">
              {isListening ? "stop" : "mic"}
            </span>
          </button>
        </div>

        <p className="text-[18px] leading-[26px] text-on-surface-variant text-center max-w-xs font-semibold">
          {isListening
            ? currentLang === "te"
              ? "మీరు మాట్లాడిన తర్వాత మైక్ బటన్ మళ్ళీ నొక్కండి"
              : currentLang === "hi"
              ? "बोलने के बाद माइक बटन दोबारा दबाएँ"
              : "Recording your voice... Tap mic again when finished speaking."
            : copy.voiceDockReassurance}
        </p>

        {/* Emergency SOS Reachable Pill */}
        <button
          type="button"
          onClick={onOpenSos}
          className="w-full min-h-[58px] bg-error-container text-on-error-container rounded-xl flex items-center justify-center space-x-2 text-[22px] leading-[30px] font-bold shadow-sm active:scale-[0.98] transition-transform"
        >
          <span className="material-symbols-outlined text-2xl text-error material-symbols-filled">
            emergency
          </span>
          <span>🚨 {copy.emergencySosBtn}</span>
        </button>
      </section>
    </div>
  );
}
