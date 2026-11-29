import { useState } from "react";
import { LanguageCode, MealOption } from "../types";
import { TranslationCopy } from "../i18n";
import { ImageWithFallback } from "./ImageWithFallback";
import { RIDEGO_IMAGES } from "../data/rideData";

export const MEAL_OPTIONS: MealOption[] = [
  {
    id: "veg-thali",
    nameEn: "Classic Veg Thali",
    nameTe: "క్లాసిక్ వెజ్ తాలి",
    nameHi: "क्लासिक वेज थाली",
    restaurantEn: "Annapurna Hotel • 100% Pure Veg",
    restaurantTe: "అన్నపూర్ణ హోటల్ • 100% స్వచ్ఛమైన శాకాహారం",
    restaurantHi: "अन्नपूर्णा होटल • 100% शुद्ध शाकाहारी",
    priceInr: 140,
    deliveryMins: 25,
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBN-vP_gu4dSpCJo8Jy0ZjAp5IE49JsU7Lcs7e65ErQ6OScCnDpgR_yuzcuHdVWTUoad9XeJQKlxWVOSwkz5cSwKGV-FHXm_Vl0hqQeihLbTej4vk6bD88xUejqCxyvE2EHeA907-8W1LXzeIvf9hu1WC7iV9civhfuLHPjJKsnIA_jfBkrTupFwkNnfvFCCE2tMr2XSKcmyo8xRHmNRzRiuH4lSSRyHhzgWflYYT__",
    emoji: "🍲",
    tagsEn: ["Mild Spice", "Low Salt", "25 mins"],
    tagsTe: ["తక్కువ కారం", "తక్కువ ఉప్పు", "25 నిమిషాలు"],
    tagsHi: ["कम मिर्च", "कम नमक", "25 मिनट"],
  },
  {
    id: "curd-rice",
    nameEn: "Home-Style Curd Rice",
    nameTe: "ఇంటి శైలి పెరుగు అన్నం",
    nameHi: "घर जैसा दही चावल",
    restaurantEn: "Shanti Tiffin Center • Pure Vegetarian",
    restaurantTe: "శాంతి టిఫిన్ సెంటర్ • స్వచ్ఛమైన శాకాహారం",
    restaurantHi: "शांति टिफिन सेंटर • शुद्ध शाकाहारी",
    priceInr: 90,
    deliveryMins: 20,
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBjrIe4G8C5HGj_MPMaGomvgdjzLN4nwSCR58u7P-TB0HNFA49DmNyYzrjlipXncHYqi91n90wBDwjlvbcCzjBVOvS-XgOg8Sc-zxURlUa8__51bpm6gKm8PM-Lf-zsTGW-XSZ4WnR8Hb906eqsTKKXQ11T2LiXMXagrUJRJ9OJqPmWYydlct-92h_UakmibC2-pNK9-y9BEGcXyL9PNO_K1KQfnIYwvlgmaW6nJXT2",
    emoji: "🥣",
    tagsEn: ["Easy Digest", "Cooling", "20 mins"],
    tagsTe: ["సులభ జీర్ణం", "శరీరానికి చలువ", "20 నిమిషాలు"],
    tagsHi: ["पाचन में आसान", "शीतल", "20 मिनट"],
  },
  {
    id: "moong-khichdi",
    nameEn: "Moong Dal Khichdi",
    nameTe: "పెసరపప్పు ఖిచ్డీ",
    nameHi: "मूँग दाल खिचड़ी",
    restaurantEn: "Satvik Kitchen • Mild & Nourishing",
    restaurantTe: "సాత్విక్ కిచెన్ • తేలికైన & బలవర్ధకమైనది",
    restaurantHi: "सात्विक किचन • हल्का और पौष्टिक",
    priceInr: 110,
    deliveryMins: 20,
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBmdzukLy3_12hnawuo32Cj0KM5NWkvid7ggByTn-tgtYbbgPwVv2njiglyevRkxd42QlGPGyFFTbrKUZI4yJvS8pIVxdZb_aCnizflPPU6gVOddphDn0sdjZbHYu6g9Tsy54DAXas745wlfs0iy7bEkZqdKNJkXA4SC6tJtzskwVE_rVZNFVUGuUEouab0yf0q76NbLlkf-147yA7AbIP3xJbZATP_yWmSmXIPixix",
    emoji: "🍲",
    tagsEn: ["Soft Meal", "Desi Ghee", "20 mins"],
    tagsTe: ["మృదువైన భోజనం", "స్వచ్ఛమైన నెయ్యి", "20 నిమిషాలు"],
    tagsHi: ["मुलायम आहार", "देसी घी", "20 मिनट"],
  },
];

interface MealSelectViewProps {
  language: LanguageCode;
  copy: TranslationCopy;
  isListening: boolean;
  onLanguageChange: (lang: LanguageCode) => void;
  onBack: () => void;
  onToggleListening: () => void;
  onSelectMeal?: (meal: MealOption) => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
}

export function MealSelectView({
  language,
  copy: _copy,
  isListening,
  onLanguageChange,
  onBack,
  onToggleListening,
  onSelectMeal,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
}: MealSelectViewProps) {
  const [orderedToast, setOrderedToast] = useState<{
    name: string;
    price: number;
    eta: number;
  } | null>(null);

  const langButtons: { code: LanguageCode; label: string; aria: string }[] = [
    { code: "en", label: "EN", aria: "English" },
    { code: "te", label: "తె", aria: "Telugu" },
    { code: "hi", label: "हिं", aria: "Hindi" },
  ];

  const heardText =
    language === "te"
      ? "తాతయ్య కోసం మృదువైన, తేలికైన భోజనం చూస్తున్నాం..."
      : language === "hi"
      ? "दादाजी के लिए हल्का और सुपाच्य भोजन खोज रहे हैं..."
      : "Looking for soft, mild lunch options for Dadaji…";

  const replayKey = "meal-replay-transcript";
  const isTranscriptSpeaking = isSpeaking && speakingKey === replayKey;

  const handleReplayTranscript = () => {
    onToggleSpeech?.(heardText, replayKey);
  };

  const handleOrderMeal = (meal: MealOption) => {
    if (onSelectMeal) {
      onSelectMeal(meal);
      return;
    }

    const mealName =
      language === "te"
        ? meal.nameTe
        : language === "hi"
        ? meal.nameHi
        : meal.nameEn;

    setOrderedToast({
      name: mealName,
      price: meal.priceInr,
      eta: meal.deliveryMins,
    });

    const confirmationSpeech =
      language === "te"
        ? `${mealName} ఆర్డర్ చేయబడింది! ధర ${meal.priceInr} రూపాయలు. దాదాపు ${meal.deliveryMins} నిమిషాల్లో వేడిగా డెలివరీ అవుతుంది.`
        : language === "hi"
        ? `${mealName} का ऑर्डर हो गया है! कीमत ${meal.priceInr} रुपये है। लगभग ${meal.deliveryMins} मिनट में गरमा-गरम डिलीवरी होगी।`
        : `Order confirmed for ${mealName}! Total is ${meal.priceInr} rupees. Fresh and hot delivery in about ${meal.deliveryMins} minutes.`;

    onToggleSpeech?.(confirmationSpeech, `meal-order-${meal.id}`);

    window.setTimeout(() => {
      setOrderedToast(null);
    }, 5000);
  };

  const handleSpeakMealDetails = (meal: MealOption) => {
    const mealName =
      language === "te"
        ? meal.nameTe
        : language === "hi"
        ? meal.nameHi
        : meal.nameEn;
    const rest =
      language === "te"
        ? meal.restaurantTe
        : language === "hi"
        ? meal.restaurantHi
        : meal.restaurantEn;

    const speech =
      language === "te"
        ? `${mealName}. ${rest}. ధర ${meal.priceInr} రూపాయలు, డెలివరీ సమయం ${meal.deliveryMins} నిమిషాలు.`
        : language === "hi"
        ? `${mealName}। ${rest}। कीमत ${meal.priceInr} रुपये, डिलीवरी समय ${meal.deliveryMins} मिनट।`
        : `${mealName} from ${rest}. Price is ${meal.priceInr} rupees, delivery time ${meal.deliveryMins} minutes.`;

    onToggleSpeech?.(speech, `meal-detail-${meal.id}`);
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col antialiased">
      {/* Top Header Bar - Stitch Rich Orange */}
      <header className="fixed top-0 inset-x-0 z-50 bg-[#c2410c] text-white pt-safe shadow-[0_4px_16px_rgba(194,65,12,0.25)]">
        <div className="h-20 px-4 max-w-xl mx-auto flex items-center justify-between gap-2 w-full">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              aria-label="Go Back"
              onClick={onBack}
              className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#9a3412] hover:bg-[#7c2d12] text-white flex items-center justify-center active:scale-95 transition-transform shrink-0 shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[26px]">
                arrow_back
              </span>
            </button>
            <div className="flex flex-col min-w-0">
              <span className="text-[20px] sm:text-[22px] font-extrabold tracking-tight text-white truncate leading-tight">
                UGO
              </span>
              <span className="text-[13px] font-semibold text-orange-200 truncate leading-tight">
                {language === "te"
                  ? "తాతయ్య భోజనం"
                  : language === "hi"
                  ? "दादाजी का भोजन"
                  : "Meal Selection"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Switcher */}
            <div className="flex items-center bg-[#9a3412] rounded-full p-0.5 border border-orange-300/40">
              {langButtons.map((btn) => {
                const active = language === btn.code;
                return (
                  <button
                    key={btn.code}
                    type="button"
                    aria-label={btn.aria}
                    aria-pressed={active}
                    onClick={() => onLanguageChange(btn.code)}
                    className={`min-h-[32px] px-2 rounded-full text-xs font-bold transition-all ${
                      active
                        ? "bg-white text-[#c2410c] shadow-xs"
                        : "text-white hover:bg-orange-700"
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden xs:flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 shadow-xs">
              <span className="text-[11px] uppercase font-extrabold text-white">
                {language === "te" ? "భోజనం" : language === "hi" ? "भोजन" : "MEALS"}
              </span>
            </div>

            {/* Dadaji's Photo Avatar with matching orange ring */}
            <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 ring-2 ring-orange-200 ring-offset-2 ring-offset-[#c2410c] shadow-sm">
              <ImageWithFallback
                src={RIDEGO_IMAGES.profileAvatar}
                alt="Dadaji's Profile"
                className="w-full h-full object-cover"
                fallbackIcon="person"
                fallbackClassName="w-full h-full bg-[#9a3412] text-white flex items-center justify-center"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area - Clean pb-16, no overlapping bottom nav */}
      <main className="flex-1 flex flex-col relative w-full max-w-xl mx-auto pt-24 pb-16 px-4 bg-surface">
        <div className="flex flex-col w-full pb-8 space-y-4">
          {/* Live Voice Transcript & Assistant Status Card */}
          <section
            className="w-full bg-surface-container-lowest rounded-xl p-4 shadow-[0_4px_0_0_#431407] relative overflow-hidden"
            style={{ border: "2px solid #431407" }}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-primary">
                <span className="inline-block w-3 h-3 rounded-full bg-primary animate-ping" />
                <span className="text-[15px] text-primary font-bold">
                  {language === "te"
                    ? "వాయిస్ యాక్టివ్"
                    : language === "hi"
                    ? "वॉइस चालू"
                    : "Voice Active"}
                </span>
              </div>

              {/* Audio Replay Trigger */}
              <button
                type="button"
                aria-label="Listen to transcript aloud"
                onClick={handleReplayTranscript}
                className={`h-11 px-3.5 rounded-lg text-on-surface flex items-center gap-2 active:translate-y-0.5 shadow-[0_2px_0_0_#431407] transition-all ${
                  isTranscriptSpeaking
                    ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                    : "bg-surface-container-low"
                }`}
                style={{ border: "2px solid #431407" }}
              >
                <span
                  className="material-symbols-outlined text-[24px] text-primary material-symbols-filled"
                >
                  {isTranscriptSpeaking ? "stop" : "volume_up"}
                </span>
                <span className="text-[16px] font-bold">
                  {isTranscriptSpeaking
                    ? language === "te" ? "ఆపండి" : language === "hi" ? "रोकें" : "Stop"
                    : language === "te" ? "వినండి" : language === "hi" ? "सुनें" : "Replay"}
                </span>
              </button>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-lg bg-primary-fixed text-primary shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-[28px]">
                  graphic_eq
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-on-surface-variant text-[14px] font-semibold uppercase tracking-wider mb-0.5">
                  {language === "te"
                    ? "స్పష్టంగా విన్నది:"
                    : language === "hi"
                    ? "स्पष्ट सुना गया:"
                    : "Heard clearly:"}
                </p>
                <p className="text-[20px] leading-snug text-on-surface font-bold">
                  “{heardText}”
                </p>
              </div>
            </div>
          </section>

          {/* Friendly Guidance Banner */}
          <div className="w-full flex items-center justify-center">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-fixed text-on-primary-fixed text-[16px] font-bold shadow-[0_2px_0_0_#431407]"
              style={{ border: "2px solid #431407" }}
            >
              <span className="material-symbols-outlined text-[22px]">
                record_voice_over
              </span>
              <span>
                {language === "te"
                  ? "వంటకం పేరు చెప్పండి లేదా క్రింద ఎంచుకోండి"
                  : language === "hi"
                  ? "व्यंजन का नाम बोलें या नीचे चुनें"
                  : "Say dish name or tap below"}
              </span>
            </div>
          </div>

          {/* Meal Choice Cards Grid */}
          <div className="w-full flex flex-col gap-5">
            {MEAL_OPTIONS.map((meal, index) => {
              const mealName =
                language === "te"
                  ? meal.nameTe
                  : language === "hi"
                  ? meal.nameHi
                  : meal.nameEn;
              const mealRest =
                language === "te"
                  ? meal.restaurantTe
                  : language === "hi"
                  ? meal.restaurantHi
                  : meal.restaurantEn;
              const tags =
                language === "te"
                  ? meal.tagsTe
                  : language === "hi"
                  ? meal.tagsHi
                  : meal.tagsEn;

              const isDetailSpeaking =
                isSpeaking && speakingKey === `meal-detail-${meal.id}`;

              return (
                <article
                  key={meal.id}
                  className="w-full bg-surface-container-lowest rounded-xl overflow-hidden shadow-[0_4px_0_0_#431407] transition-transform"
                  style={{ border: "2px solid #431407" }}
                >
                  <div className="relative w-full h-48 bg-surface-container">
                    <ImageWithFallback
                      src={meal.imageUrl}
                      alt={mealName}
                      className="w-full h-full object-cover"
                      fallbackIcon="restaurant"
                      fallbackClassName="w-full h-full bg-surface-container text-primary flex items-center justify-center"
                    />
                    <div
                      className="absolute top-3 left-3 bg-surface-container-lowest px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-[0_2px_0_0_#431407]"
                      style={{ border: "2px solid #431407" }}
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-[#065F46] inline-block" />
                      <span className="text-[15px] text-on-surface font-extrabold">
                        {language === "te"
                          ? `ఆప్షన్ ${index + 1}`
                          : language === "hi"
                          ? `विकल्प ${index + 1}`
                          : `Option ${index + 1}`}
                      </span>
                    </div>
                    <div
                      className="absolute top-3 right-3 bg-surface-container-lowest px-3.5 py-1.5 rounded-lg shadow-[0_2px_0_0_#431407]"
                      style={{ border: "2px solid #431407" }}
                    >
                      <span className="text-[22px] text-primary font-black tabular-nums">
                        ₹{meal.priceInr}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex flex-col gap-3 bg-surface-container-lowest">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col min-w-0">
                        <h2 className="text-[22px] text-on-surface font-extrabold flex items-center gap-2">
                          <span>{meal.emoji}</span>
                          <span className="truncate">{mealName}</span>
                        </h2>
                        <p className="text-[16px] text-on-surface-variant font-bold mt-1">
                          {mealRest}
                        </p>
                      </div>

                      {/* Speaker Button on Dish */}
                      <button
                        type="button"
                        onClick={() => handleSpeakMealDetails(meal)}
                        aria-label={`Listen to details for ${mealName}`}
                        className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 shadow-[0_2px_0_0_#431407] transition-all ${
                          isDetailSpeaking
                            ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                            : "bg-surface-container-low text-primary hover:bg-surface-container-high"
                        }`}
                        style={{ border: "2px solid #431407" }}
                      >
                        <span className="material-symbols-outlined text-[24px] material-symbols-filled">
                          {isDetailSpeaking ? "stop" : "volume_up"}
                        </span>
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1 pb-1">
                      {tags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface text-[15px] font-bold"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOrderMeal(meal)}
                      className="w-full h-14 mt-1 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] text-white text-[18px] font-bold flex items-center justify-between px-4 shadow-[0_3px_0_0_#431407] active:translate-y-1 transition-all cursor-pointer"
                      style={{ border: "2px solid #431407" }}
                    >
                      <span>
                        {language === "te"
                          ? `ఆర్డర్ చేయండి • ₹${meal.priceInr}`
                          : language === "hi"
                          ? `ऑर्डर करें • ₹${meal.priceInr}`
                          : `Order ${meal.nameEn.split(" ").slice(-1)[0]} • ₹${meal.priceInr}`}
                      </span>
                      <span className="material-symbols-outlined text-[28px]">
                        arrow_forward
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Docked Voice Command Console */}
          <section
            className="w-full bg-surface-container-lowest rounded-xl p-5 shadow-[0_4px_0_0_#431407] flex flex-col items-center text-center gap-3"
            style={{ border: "2px solid #431407" }}
          >
            {/* Instructions Pill */}
            <div className="px-4 py-2 rounded-full bg-surface-container-high text-on-surface text-[16px] font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">
                mic_none
              </span>
              <span>
                {language === "te"
                  ? "“తాలి” లేదా “పెరుగు అన్నం” చెప్పండి"
                  : language === "hi"
                  ? "“वेज थाली” या “दही चावल” बोलें"
                  : "Say “Order Thali” or “Order Curd Rice”"}
              </span>
            </div>

            {/* Oversized Tactile Mic Button */}
            <div className="relative my-2 flex items-center justify-center">
              {isListening && (
                <>
                  <div className="absolute w-28 h-28 rounded-full bg-tertiary/25 animate-ping" />
                  <div className="absolute w-24 h-24 rounded-full bg-tertiary-container/30 animate-pulse" />
                </>
              )}
              <button
                type="button"
                onClick={onToggleListening}
                aria-label={
                  isListening
                    ? "Stop recording meal choice"
                    : "Tap to speak your meal choice"
                }
                className={`relative w-20 h-20 rounded-full text-on-tertiary flex items-center justify-center shadow-[0_4px_0_0_#431407] active:translate-y-1 transition-all ${
                  isListening
                    ? "bg-secondary ring-4 ring-secondary-fixed animate-pulse"
                    : "bg-tertiary hover:bg-tertiary-container"
                }`}
                style={{ border: "2px solid #431407" }}
              >
                <span
                  className="material-symbols-outlined text-[42px] material-symbols-filled"
                >
                  {isListening ? "stop" : "mic"}
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-0.5">
              <p className="text-[20px] text-on-surface font-extrabold tracking-tight uppercase">
                {isListening
                  ? language === "te"
                    ? "● వింటున్నాం... చెప్పండి"
                    : language === "hi"
                    ? "● सुन रहे हैं... बोलें"
                    : "● Listening... Speak Now"
                  : language === "te"
                  ? "మీ వంటకం పేరు చెప్పండి"
                  : language === "hi"
                  ? "अपना व्यंजन बोलें"
                  : "SAY YOUR DISH"}
              </p>
              <p className="text-[16px] text-on-surface-variant font-bold">
                {language === "te"
                  ? "ఉదాహరణకు: “పెరుగు అన్నం” లేదా “వెజ్ తాలి”"
                  : language === "hi"
                  ? "जैसे: “दही चावल” या “वेज थाली”"
                  : "e.g., “Curd Rice” or “Veg Thali”"}
              </p>
            </div>

            {/* Active Confirmation Feedback Modal / Toast */}
            {orderedToast && (
              <div
                className="w-full mt-2 p-3.5 rounded-lg bg-[#065F46] text-surface-container-lowest text-[18px] font-bold flex items-center justify-center gap-2 animate-bounce"
                style={{ border: "2px solid #431407" }}
              >
                <span className="material-symbols-outlined text-[28px] material-symbols-filled">
                  check_circle
                </span>
                <span>
                  {language === "te"
                    ? `ఎంపిక పూర్తయింది: ${orderedToast.name} (₹${orderedToast.price}) • ~${orderedToast.eta} నిమిషాల్లో డెలివరీ!`
                    : language === "hi"
                    ? `चुना गया: ${orderedToast.name} (₹${orderedToast.price}) • ~${orderedToast.eta} मिनट में डिलीवरी!`
                    : `Selected: ${orderedToast.name} (₹${orderedToast.price}) • ~${orderedToast.eta} mins delivery!`}
                </span>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
