import { useState, useEffect } from "react";
import { LanguageCode, MealOption } from "../types";
import { TranslationCopy } from "../i18n";
import { ImageWithFallback } from "./ImageWithFallback";
import { RIDEGO_IMAGES } from "../data/rideData";

interface MealConfirmViewProps {
  meal: MealOption;
  language: LanguageCode;
  copy: TranslationCopy;
  isListening: boolean;
  onLanguageChange: (lang: LanguageCode) => void;
  onBack: () => void;
  onChangeDish: () => void;
  onConfirmOrder: () => void;
  onToggleListening: () => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
}

export function MealConfirmView({
  meal,
  language,
  copy: _copy,
  isListening,
  onLanguageChange,
  onBack,
  onChangeDish,
  onConfirmOrder,
  onToggleListening,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
}: MealConfirmViewProps) {
  const [orderStatus, setOrderStatus] = useState<"idle" | "placing" | "confirmed">("idle");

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

  const mealDesc =
    language === "te"
      ? meal.descriptionTe || "1 గిన్నె పప్పు, 2 పుల్కాలు, కూర, అన్నం మరియు స్వీట్"
      : language === "hi"
        ? meal.descriptionHi || "1 कटोरी दाल, 2 फुल्के, सब्ज़ी, सादे चावल और मिठाई"
        : meal.descriptionEn || "1 Bowl Dal, 2 Phulkas, Sabzi, Steamed Rice & Sweet";

  const homeAddress =
    language === "te"
      ? "బంజారా హిల్స్, రోడ్ నం. 12"
      : language === "hi"
        ? "बंजारा हिल्स, रोड नंबर 12"
        : "Banjara Hills, Road No. 12";

  const transcriptCue =
    language === "te"
      ? `మధ్యాహ్న భోజనానికి ఒక ${mealName} ఆర్డర్ చేయండి.`
      : language === "hi"
        ? `दोपहर के भोजन के लिए एक ${mealName} ऑर्डर करें।`
        : `Order one ${meal.nameEn} for lunch.`;

  const readBackQuestion =
    language === "te"
      ? `${mealRest.split(",")[0]} నుండి ₹${meal.priceInr} కి ${mealName} ఆర్డర్ చేయమంటారా?`
      : language === "hi"
        ? `क्या ${mealRest.split(",")[0]} से ₹${meal.priceInr} में ${mealName} ऑर्डर करें?`
        : `Order ${meal.nameEn} from ${meal.restaurantEn.split(",")[0]} for ₹${meal.priceInr}?`;

  const fullPromptSpeech =
    language === "te"
      ? `మీరు ${mealRest} నుండి ${mealName} ఎంచుకున్నారు. మొత్తం ఛార్జ్ ${meal.priceInr} రూపాయలు, డెలివరీ సమయం దాదాపు ${meal.deliveryMins} నిమిషాలు. అవును లేదా కాదు చెప్పండి.`
      : language === "hi"
        ? `आपने ${mealRest} से ${mealName} चुना है। कुल राशि ${meal.priceInr} रुपये है, डिलीवरी लगभग ${meal.deliveryMins} मिनट में होगी। हाँ या नहीं बोलें।`
        : `You selected ${meal.nameEn} from ${meal.restaurantEn}. Total is ${meal.priceInr} rupees, delivery in about ${meal.deliveryMins} minutes. Please say Yes or No.`;

  // Auto-read verification when entering screen
  useEffect(() => {
    const timer = setTimeout(() => {
      onToggleSpeech?.(fullPromptSpeech, "meal-confirm-readback");
    }, 400);
    return () => clearTimeout(timer);
  }, [language, meal.id]);

  const handleReplaySpeech = () => {
    onToggleSpeech?.(fullPromptSpeech, "meal-confirm-readback");
  };

  const handleConfirm = () => {
    if (orderStatus !== "idle") return;
    setOrderStatus("placing");

    const orderSuccessSpeech =
      language === "te"
        ? `మీ భోజనం ఆర్డర్ ఖరారైంది! ${mealRest} నుండి తాజా ${mealName} ${meal.deliveryMins} నిమిషాల్లో డెలివరీ అవుతుంది. మొత్తం ${meal.priceInr} రూపాయలు.`
        : language === "hi"
          ? `आपका भोजन ऑर्डर स्वीकृत हो गया है! ${mealRest} से गरमा-गरम ${mealName} लगभग ${meal.deliveryMins} मिनट में पहुँचेगा। कुल ${meal.priceInr} रुपये।`
          : `Order placed successfully! Fresh ${meal.nameEn} from ${meal.restaurantEn} will arrive in ${meal.deliveryMins} minutes. Total is ${meal.priceInr} rupees.`;

    setTimeout(() => {
      setOrderStatus("confirmed");
      onToggleSpeech?.(orderSuccessSpeech, "meal-order-success");
      onConfirmOrder();
    }, 1200);
  };

  const isReplaySpeaking =
    isSpeaking && speakingKey === "meal-confirm-readback";

  const langButtons: { code: LanguageCode; label: string; aria: string }[] = [
    { code: "en", label: "EN", aria: "English" },
    { code: "te", label: "తె", aria: "Telugu" },
    { code: "hi", label: "हिं", aria: "Hindi" },
  ];

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased flex flex-col min-h-screen">
      {/* Fixed Header Bar - Stitch Rich Orange */}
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
                  ? "వాయిస్ నిర్ధారణ"
                  : language === "hi"
                  ? "वॉइस पुष्टि"
                  : "Voice Confirmation"}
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
          {/* Step Status Indicator */}
          <div className="flex items-center justify-between px-1">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-high text-on-surface">
              <span className="w-2.5 h-2.5 rounded-full bg-primary-container animate-pulse" />
              <span className="uppercase tracking-wider text-[13px] font-bold">
                {language === "te"
                  ? "దశ 2 / 2 • ఆర్డర్ నిర్ధారణ"
                  : language === "hi"
                  ? "चरण 2 / 2 • ऑर्डर सत्यापन"
                  : "Step 2 of 2 • Order Verification"}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-on-surface-variant text-[14px] font-bold">
              <span className="material-symbols-outlined text-[18px] text-[#065F46] material-symbols-filled">
                verified
              </span>
              <span>
                {language === "te"
                  ? "తుది తనిఖీ"
                  : language === "hi"
                  ? "अंतिम जाँच"
                  : "Final Check"}
              </span>
            </div>
          </div>


            {/* Audio Transcript Cue Box */}
            <div className="rounded-xl bg-surface-container p-4 shadow-sm border border-outline-variant/50">
              <div className="flex items-center justify-between mb-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-[13px] font-bold">
                  <span className="material-symbols-outlined text-[16px]">
                    graphic_eq
                  </span>
                  <span>
                    {language === "te"
                      ? "ధ్వని గుర్తించబడింది • పూర్తి ఖచ్చితత్వం"
                      : language === "hi"
                        ? "आवाज़ पहचानी गई • उच्च विश्वसनीयता"
                        : "Voice Recognized • High Confidence"}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-on-surface-variant text-[13px] font-medium">
                  <span className="material-symbols-outlined text-[16px] text-secondary material-symbols-filled">
                    volume_up
                  </span>
                  <span>
                    {language === "te"
                      ? "ఆటో-రీడ్ ఆన్"
                      : language === "hi"
                        ? "ऑटो-रीड चालू"
                        : "Auto-read on"}
                  </span>
                </div>
              </div>

              <p className="text-[22px] text-on-surface mb-3 leading-snug font-bold">
                “{transcriptCue}”
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="replayBtn"
                  onClick={handleReplaySpeech}
                  aria-label="Replay prompt speech"
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-[15px] shadow-sm active:scale-95 transition-transform cursor-pointer ${isReplaySpeaking
                    ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                    : "bg-surface-container-lowest text-primary hover:bg-surface-container-high"
                    }`}
                >
                  <span className="material-symbols-outlined text-[20px] material-symbols-filled">
                    {isReplaySpeaking ? "stop_circle" : "play_circle"}
                  </span>
                  <span>
                    {isReplaySpeaking
                      ? language === "te"
                        ? "ఆపండి"
                        : language === "hi"
                          ? "रोकें"
                          : "Stop"
                      : language === "te"
                        ? "మళ్ళీ వినండి"
                        : language === "hi"
                          ? "पुनः सुनें"
                          : "Replay Speech"}
                  </span>
                </button>
                <span className="text-on-surface-variant text-[14px]">
                  {language === "te"
                    ? "ఇప్పుడే వినబడింది"
                    : language === "hi"
                      ? "अभी सुना गया"
                      : "Heard clearly just now"}
                </span>
              </div>
            </div>

            {/* Main Confirmation Physical Card */}
            <div className="rounded-2xl bg-surface-container-lowest p-5 shadow-md border-2 border-[#431407]">
              {/* Food Thumbnail & Primary Label */}
              <div className="flex gap-4 items-start mb-4">
                <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 shadow-sm bg-surface-container">
                  <ImageWithFallback
                    src={meal.imageUrl}
                    alt={mealName}
                    className="w-full h-full object-cover"
                    fallbackIcon="restaurant"
                    fallbackClassName="w-full h-full bg-surface-container text-primary flex items-center justify-center"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="inline-block px-2.5 py-0.5 rounded bg-surface-container-high text-on-surface text-[12px] font-bold uppercase mb-1">
                    {language === "te"
                      ? "భోజన ఎంపిక"
                      : language === "hi"
                        ? "लंच चयन"
                        : "Lunch Selection"}
                  </span>
                  <h2 className="text-[22px] sm:text-[24px] text-on-surface leading-tight font-extrabold truncate">
                    {mealName}
                  </h2>
                  <p className="text-[15px] text-on-surface-variant line-clamp-2 mt-0.5 font-medium">
                    {mealDesc}
                  </p>
                </div>
              </div>

              {/* Clear Summary List for Older Adults */}
              <div className="space-y-3 bg-surface-container-low rounded-xl p-3.5 mb-4 border border-outline-variant/40">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      storefront
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-on-surface-variant">
                      {language === "te"
                        ? "తాజాగా తయారు చేయబడింది"
                        : language === "hi"
                          ? "ताज़ा तैयार किया गया"
                          : "Prepared Fresh By"}
                    </p>
                    <p className="text-[18px] text-on-surface font-bold leading-snug truncate">
                      {mealRest}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      location_on
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-on-surface-variant">
                      {language === "te"
                        ? "ఇంటికి డెలివరీ"
                        : language === "hi"
                          ? "घर पर डिलीवरी"
                          : "Delivering To Home"}
                    </p>
                    <p className="text-[18px] text-on-surface font-semibold leading-snug truncate">
                      {homeAddress}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      schedule
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-on-surface-variant">
                      {language === "te"
                        ? "డెలివరీ సమయం"
                        : language === "hi"
                          ? "डिलीवरी समय"
                          : "Expected Delivery"}
                    </p>
                    <p className="text-[18px] text-on-surface font-semibold leading-snug">
                      {language === "te"
                        ? `${meal.deliveryMins} నిమిషాల్లో (~1:15 PM)`
                        : language === "hi"
                          ? `${meal.deliveryMins} मिनट में (~1:15 PM)`
                          : `In ${meal.deliveryMins} mins (Around 1:15 PM)`}
                    </p>
                  </div>
                </div>

                {/* Total Price Highlight */}
                <div className="pt-2 border-t border-outline-variant/30 flex items-baseline justify-between">
                  <div>
                    <p className="text-[13px] font-bold uppercase tracking-wider text-on-surface-variant">
                      {language === "te"
                        ? "మొత్తం ఛార్జ్"
                        : language === "hi"
                          ? "कुल राशि"
                          : "Total All-Inclusive"}
                    </p>
                    <span className="text-[13px] text-on-surface-variant font-medium">
                      {language === "te"
                        ? "అదనపు డెలివరీ ఛార్జీలు లేవు"
                        : language === "hi"
                          ? "कोई छिपा शुल्क नहीं"
                          : "Zero hidden delivery charges"}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[32px] text-primary font-black tabular-nums leading-none">
                      ₹{meal.priceInr}
                    </span>
                  </div>
                </div>
              </div>

              {/* Senior Friendly Callout Read-Back Prompt */}
              <div className="rounded-xl bg-primary-fixed p-3.5 mb-4 text-center shadow-sm border border-primary/20">
                <p className="text-[14px] text-on-primary-fixed mb-1 font-bold">
                  {language === "te"
                    ? "దయచేసి గట్టిగా చెప్పండి:"
                    : language === "hi"
                      ? "कृपया बोलकर पुष्टि करें:"
                      : "Please Confirm Out Loud:"}
                </p>
                <p className="text-[19px] sm:text-[20px] text-on-primary-fixed leading-tight font-extrabold">
                  “{readBackQuestion}”
                </p>
              </div>

              {/* Massive Tactile Touch Buttons */}
              <div className="space-y-3">
                {/* Primary Affirmative Action */}
                <button
                  type="button"
                  id="confirmBtn"
                  onClick={handleConfirm}
                  disabled={orderStatus !== "idle"}
                  className={`w-full min-h-[68px] px-4 rounded-xl font-extrabold text-[20px] flex items-center justify-center gap-3 shadow-md active:translate-y-0.5 transition-all cursor-pointer ${orderStatus === "confirmed"
                    ? "bg-[#065F46] text-surface-container-lowest"
                    : "bg-[#ea580c] hover:bg-[#c2410c] text-white"
                    }`}
                  style={{ border: "2px solid #431407" }}
                >
                  {orderStatus === "placing" ? (
                    <>
                      <span className="material-symbols-outlined text-[30px] animate-spin">
                        refresh
                      </span>
                      <span>
                        {language === "te"
                          ? "ఆర్డర్ జరుగుతోంది..."
                          : language === "hi"
                            ? "ऑर्डर हो रहा है..."
                            : "PLACING YOUR ORDER..."}
                      </span>
                    </>
                  ) : orderStatus === "confirmed" ? (
                    <>
                      <span className="material-symbols-outlined text-[30px] material-symbols-filled">
                        check_circle
                      </span>
                      <span>
                        {language === "te"
                          ? "ఆర్డర్ ఖరారైంది!"
                          : language === "hi"
                            ? "ऑर्डर स्वीकृत!"
                            : "ORDER CONFIRMED!"}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[30px] material-symbols-filled">
                        check_circle
                      </span>
                      <span>
                        {language === "te"
                          ? "అవును, భోజనం ఆర్డర్ చేయండి"
                          : language === "hi"
                            ? "हाँ, भोजन ऑर्डर करें"
                            : "YES, ORDER FOOD"}
                      </span>
                    </>
                  )}
                </button>

                {/* Dismissal / Correction Action */}
                <button
                  type="button"
                  id="cancelBtn"
                  onClick={onChangeDish}
                  className="w-full min-h-[58px] px-4 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-bold text-[18px] flex items-center justify-center gap-2 active:translate-y-0.5 transition-all cursor-pointer"
                  style={{ border: "2px solid #431407" }}
                >
                  <span className="material-symbols-outlined text-[24px]">
                    cancel
                  </span>
                  <span>
                    {language === "te"
                      ? "వంటకం మార్చండి / రద్దు చేయండి"
                      : language === "hi"
                        ? "व्यंजन बदलें / रद्द करें"
                        : "CHANGE DISH / CANCEL"}
                  </span>
                </button>
              </div>
            </div>

          {/* Voice Mic Dock & Listening State */}
          <div className="flex flex-col items-center justify-center text-center pt-2 pb-4">
            <p className="text-[17px] text-on-surface-variant mb-3 font-semibold">
              {language === "te" ? (
                <>
                  పై బటన్ నొక్కండి లేదా <span className="text-on-surface font-extrabold">“అవును”</span> లేదా <span className="text-on-surface font-extrabold">“కాదు”</span> అని చెప్పండి
                </>
              ) : language === "hi" ? (
                <>
                  ऊपर दिया बटन दबाएँ या बस <span className="text-on-surface font-extrabold">“हाँ”</span> లేదా <span className="text-on-surface font-extrabold">“नहीं”</span> बोलें
                </>
              ) : (
                <>
                  Tap button above or simply say <span className="text-on-surface font-extrabold">“Yes”</span> or <span className="text-on-surface font-extrabold">“No”</span>
                </>
              )}
            </p>

            {/* Focal Mic FAB */}
            <div className="relative flex items-center justify-center">
              {isListening && (
                <>
                  <span className="absolute w-28 h-28 rounded-full bg-tertiary-container/40 animate-ping" />
                  <span className="absolute w-24 h-24 rounded-full bg-tertiary/20 animate-pulse" />
                </>
              )}
              <button
                type="button"
                id="voiceMic"
                onClick={onToggleListening}
                aria-label={
                  isListening
                    ? "Stop listening for order confirmation"
                    : "Listening for Voice Confirmation"
                }
                aria-pressed={isListening}
                className={`relative z-10 w-20 h-20 rounded-full text-on-tertiary flex items-center justify-center shadow-lg active:scale-90 transition-transform cursor-pointer ${
                  isListening
                    ? "bg-secondary ring-4 ring-secondary-fixed animate-pulse"
                    : "bg-tertiary hover:bg-tertiary-container"
                }`}
                style={{ border: "2px solid #431407" }}
              >
                <span className="material-symbols-outlined text-[40px] material-symbols-filled">
                  {isListening ? "stop" : "mic"}
                </span>
              </button>
            </div>

            <div className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed shadow-sm">
              <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
              <span className="text-[14px] font-bold">
                {isListening
                  ? language === "te"
                    ? "వింటున్నాం... “అవును” లేదా “కాదు”"
                    : language === "hi"
                    ? "सुन रहे हैं... “हाँ” या “नहीं”"
                    : "Listening... “Yes” or “No”"
                  : language === "te"
                  ? "వాయిస్ మైక్ సిద్ధంగా ఉంది"
                  : language === "hi"
                  ? "वॉइस माइक तैयार है"
                  : "Tap mic to speak ‘Yes’ or ‘No’"}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
