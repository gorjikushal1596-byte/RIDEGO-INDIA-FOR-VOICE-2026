import { useState, useEffect } from "react";
import { LanguageCode } from "../types";
import { TranslationCopy } from "../i18n";
import { RIDEGO_IMAGES } from "../data/rideData";
import { ImageWithFallback } from "./ImageWithFallback";

export interface MedsScheduleViewProps {
  language: LanguageCode;
  copy: TranslationCopy;
  isListening: boolean;
  onLanguageChange: (lang: LanguageCode) => void;
  onBack: () => void;
  onSelectRefill: (medicineId: string, medicineName: string, priceInr: number) => void;
  onToggleListening: () => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
}

export function MedsScheduleView({
  language,
  copy: _copy,
  isListening,
  onLanguageChange,
  onBack,
  onSelectRefill,
  onToggleListening,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
}: MedsScheduleViewProps) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmedMeds, setConfirmedMeds] = useState<{ [id: string]: boolean }>({});

  const heardText =
    language === "te"
      ? "“ఈ నెలకు తాతయ్య గారి బీపీ మరియు షుగర్ మందులను రీఫిల్ చేయండి...”"
      : language === "hi"
        ? "“इस महीने के लिए दादाजी की बीपी और शुगर की दवाइयाँ रीफ़िल करें...”"
        : "“Refill Dadaji’s blood pressure and sugar medicines for this month...”";

  const voiceIntro =
    language === "te"
      ? "మీ ప్రిస్క్రిప్షన్ ఆధారంగా టెల్మిసార్టన్ బీపీ మందులు మరియు మెట్‌ఫార్మిన్ షుగర్ మందులు రీఫిల్ చేయడానికి సిద్ధంగా ఉన్నాయి. క్రింద రీఫిల్ బటన్ నొక్కండి లేదా మైక్ ద్వారా చెప్పండి."
      : language === "hi"
        ? "आपकी पर्ची के अनुसार टेलमिसार्टन बीपी दवा और मेटफॉर्मिन शुगर दवा रीफ़िल के लिए तैयार हैं। नीचे रीफ़िल दबाएँ या बोलकर ऑर्डर करें।"
        : "Based on Dadaji's doctor prescription, Telmisartan BP medicine and Metformin sugar medicine are ready for refill. Tap refill below or speak to order.";

  // Auto-announce on screen entry
  useEffect(() => {
    const timer = setTimeout(() => {
      onToggleSpeech?.(voiceIntro, "meds-schedule-intro");
    }, 450);
    return () => clearTimeout(timer);
  }, [language]);

  const isIntroSpeaking = isSpeaking && speakingKey === "meds-schedule-intro";

  const handleReplay = () => {
    onToggleSpeech?.(heardText, "meds-schedule-intro");
  };

  const handleRefillAction = (
    medId: string,
    medNameEn: string,
    medNameLocal: string,
    price: number
  ) => {
    setConfirmedMeds((prev) => ({ ...prev, [medId]: true }));
    const displayMsg =
      language === "te"
        ? `${medNameLocal} (₹${price}) డెలివరీ కోసం క్యూలో ఉంచబడింది!`
        : language === "hi"
          ? `${medNameLocal} (₹${price}) डिलीवरी के लिए जोड़ दी गई है!`
          : `${medNameEn} (₹${price}) queued for delivery!`;

    setToastMessage(displayMsg);
    onToggleSpeech?.(displayMsg, `meds-confirm-${medId}`);

    setTimeout(() => {
      onSelectRefill(medId, medNameEn, price);
    }, 1200);
  };

  const langButtons: { code: LanguageCode; label: string; aria: string }[] = [
    { code: "en", label: "EN", aria: "English" },
    { code: "te", label: "తె", aria: "Telugu" },
    { code: "hi", label: "हिं", aria: "Hindi" },
  ];

  return (
    <div className="meds-theme bg-surface text-on-surface min-h-screen flex flex-col font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed top-24 inset-x-4 z-50 max-w-md mx-auto bg-[#004532] text-white p-4 rounded-xl shadow-xl flex items-center justify-between gap-3 border border-[#8bd6b7]/50 transition-all transform duration-300"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[24px] text-[#97f5cc] material-symbols-filled">
              check_circle
            </span>
            <span className="text-[16px] font-bold">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-white/80 hover:text-white"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </aside>
      )}

      {/* Top Header - Consistent Medical Green Across All 3 Meds Pages */}
      <header className="fixed top-0 inset-x-0 z-40 bg-[#004532] text-white pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.06)]">
        <div className="h-20 px-4 flex items-center justify-between gap-2 max-w-xl mx-auto w-full">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center text-white bg-[#003828] hover:bg-[#00261b] transition-colors active:scale-95 cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-[26px]">arrow_back</span>
            </button>
            <div className="flex flex-col min-w-0">
              <span className="text-[20px] sm:text-[22px] font-extrabold tracking-tight text-white truncate leading-tight">
                UGO
              </span>
              <span className="text-[13px] font-semibold text-[#8bd6b7] truncate leading-tight">
                {language === "te"
                  ? "నేటి మందుల షెడ్యూల్"
                  : language === "hi"
                    ? "आज का दवा शेड्यूल"
                    : "Today Meds Schedule"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Selector Pills */}
            <div className="flex items-center bg-[#003828] rounded-full p-0.5 border border-[#8bd6b7]/40">
              {langButtons.map((btn) => (
                <button
                  key={btn.code}
                  type="button"
                  onClick={() => onLanguageChange(btn.code)}
                  aria-label={btn.aria}
                  className={`min-w-[32px] h-[32px] px-2 rounded-full text-xs font-bold transition-all ${language === btn.code
                    ? "bg-[#97f5cc] text-[#002116] shadow-xs"
                    : "text-white hover:bg-[#065f46]"
                    }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="hidden xs:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#a6f2d1] text-[#002116] border border-[#8bd6b6]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#004532] animate-pulse" />
              <span className="text-[11px] uppercase tracking-wider font-extrabold">
                {language === "te" ? "మందుల మోడ్" : language === "hi" ? "दवा मोड" : "MEDS MODE"}
              </span>
            </div>

            <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 ring-2 ring-[#97f5cc] ring-offset-2 ring-offset-[#004532] shadow-sm">
              <ImageWithFallback
                src={RIDEGO_IMAGES.profileAvatar}
                alt="Dadaji's Profile"
                className="w-full h-full object-cover"
                fallbackIcon="person"
                fallbackClassName="w-full h-full bg-[#003828] text-white flex items-center justify-center"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area - Clean pb-28 clearance with bottom voice dock */}
      <main className="flex-1 w-full max-w-xl mx-auto px-4 pt-24 pb-28 space-y-4">
        {/* Voice Active Heard Caption Card */}
        <section
          aria-live="polite"
          className="w-full bg-surface-container-low rounded-xl p-4 shadow-xs border border-outline-variant/30"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#a6f2d1] text-[#002116]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#004532] animate-ping" />
              <span className="text-xs font-extrabold tracking-wide uppercase">
                {language === "te" ? "వాయిస్ యాక్టివ్" : language === "hi" ? "आवाज़ सक्रिय" : "Voice Active"}
              </span>
            </div>
            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay recognized speech"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors active:scale-95 text-xs font-bold ${isIntroSpeaking
                ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                : "bg-surface-container-highest text-on-surface hover:bg-surface-dim"
                }`}
            >
              <span className="material-symbols-outlined text-[18px] text-[#004532] material-symbols-filled">
                {isIntroSpeaking ? "stop" : "volume_up"}
              </span>
              <span>{isIntroSpeaking ? "Stop" : "Replay"}</span>
            </button>
          </div>
          <div className="text-xs uppercase tracking-wider text-on-surface-variant font-bold mb-1">
            {language === "te"
              ? "స్పష్టంగా విన్న మాటలు:"
              : language === "hi"
                ? "स्पष्ट सुना गया:"
                : "HEARD CLEARLY:"}
          </div>
          <p className="text-[19px] sm:text-[20px] font-bold text-[#004532] italic leading-snug">
            {heardText}
          </p>
        </section>

        {/* 1-Tap Prompt Chip */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container text-on-surface shadow-xs border border-outline-variant/20">
            <span aria-label="Speaking head" className="text-lg" role="img">
              🗣️
            </span>
            <span className="text-[15px] font-bold text-on-surface">
              {language === "te"
                ? "మందు పేరు చెప్పండి లేదా క్రింద రీఫిల్ నొక్కండి"
                : language === "hi"
                  ? "दवा का नाम बोलें या नीचे रीफ़िल दबाएँ"
                  : "Say medicine name or tap refill below"}
            </span>
          </div>
        </div>

        {/* Medicines Refill Cards List */}
        <div className="flex flex-col gap-4">
          {/* Card 1: Telmisartan 40mg (BP Meds) */}
          <article
            id="card-bp"
            className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-outline-variant/40 flex flex-col gap-3 transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#065f46] text-white">
                <span className="material-symbols-outlined text-[18px]">event_repeat</span>
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  {language === "te"
                    ? "నెలవారీ రొటీన్"
                    : language === "hi"
                      ? "मासिक रूटीन"
                      : "Monthly Routine"}
                </span>
              </span>
              <span className="text-[24px] font-extrabold text-on-surface">₹140</span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span aria-label="Pill" className="text-2xl" role="img">
                  💊
                </span>
                <h2 className="text-[22px] font-bold text-on-surface">
                  Telmisartan 40mg
                </h2>
              </div>
              <span className="text-[16px] font-semibold text-on-surface-variant">
                {language === "te"
                  ? "(30 మాత్రలు • 1 స్ట్రిప్)"
                  : language === "hi"
                    ? "(30 गोलियाँ • 1 स्ट्रिप)"
                    : "(30 Tablets • 1 Strip)"}
              </span>
              <p className="text-[16px] font-medium text-on-surface-variant mt-0.5">
                {language === "te"
                  ? "రక్తపోటు (BP) నియంత్రణ కోసం • అల్పాహారం తర్వాత రోజుకు 1 మాత్ర"
                  : language === "hi"
                    ? "रक्तचाप (BP) नियंत्रण के लिए • नाश्ते के बाद रोजाना 1 गोली"
                    : "For Blood Pressure Control • 1 Tablet Daily After Breakfast"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface text-[14px] font-semibold">
                <span className="material-symbols-outlined text-[18px] text-[#004532] material-symbols-filled">
                  verified
                </span>
                <span>
                  {language === "te"
                    ? "అపోలో ఫార్మసీ ధృవీకరించింది"
                    : language === "hi"
                      ? "अपोलो फार्मेसी सत्यापित"
                      : "Apollo Pharmacy Verified"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#97f5cc] text-[#002115] text-[14px] font-semibold">
                <span className="material-symbols-outlined text-[18px]">schedule</span>
                <span>
                  {language === "te"
                    ? "రేపు ఉదయం 11:00 AM రాక"
                    : language === "hi"
                      ? "कल सुबह 11:00 AM पहुँच"
                      : "Arriving Tomorrow, 11 AM"}
                </span>
              </span>
            </div>

            <button
              type="button"
              disabled={Boolean(confirmedMeds["bp"])}
              onClick={() =>
                handleRefillAction(
                  "bp",
                  "BP Meds (Telmisartan 40mg)",
                  language === "te" ? "బీపీ మందులు" : "बीपी की दवा",
                  140
                )
              }
              aria-label="Refill BP Meds for 140 rupees"
              className={`w-full h-14 min-h-[56px] mt-1 rounded-xl flex items-center justify-between px-5 font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer ${confirmedMeds["bp"]
                ? "bg-[#065f46] text-white opacity-90"
                : "bg-[#004532] text-white hover:bg-[#065f46]"
                }`}
            >
              <span className="text-[17px] font-extrabold">
                {confirmedMeds["bp"]
                  ? language === "te"
                    ? "డెలివరీ నిర్ధారించబడింది! • ₹140"
                    : language === "hi"
                      ? "डिलीवरी सुनिश्चित हो गई! • ₹140"
                      : "Confirmed for Delivery! • ₹140"
                  : language === "te"
                    ? "బీపీ మందులు రీఫిల్ చేయండి • ₹140"
                    : language === "hi"
                      ? "बीपी दवा रीफ़िल करें • ₹140"
                      : "Refill BP Meds • ₹140"}
              </span>
              <span className="material-symbols-outlined text-[24px]">
                {confirmedMeds["bp"] ? "done_all" : "arrow_forward"}
              </span>
            </button>
          </article>

          {/* Card 2: Metformin 500mg (Sugar Meds) */}
          <article
            id="card-sugar"
            className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-outline-variant/40 flex flex-col gap-3 transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#065f46] text-white">
                <span className="material-symbols-outlined text-[18px]">event_repeat</span>
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  {language === "te"
                    ? "నెలవారీ రొటీన్"
                    : language === "hi"
                      ? "मासिक रूटीन"
                      : "Monthly Routine"}
                </span>
              </span>
              <span className="text-[24px] font-extrabold text-on-surface">₹110</span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span aria-label="Pill" className="text-2xl" role="img">
                  💊
                </span>
                <h2 className="text-[22px] font-bold text-on-surface">
                  Metformin 500mg
                </h2>
              </div>
              <span className="text-[16px] font-semibold text-on-surface-variant">
                {language === "te"
                  ? "(60 మాత్రలు • 2 స్ట్రిప్స్)"
                  : language === "hi"
                    ? "(60 गोलियाँ • 2 स्ट्रिप्स)"
                    : "(60 Tablets • 2 Strips)"}
              </span>
              <p className="text-[16px] font-medium text-on-surface-variant mt-0.5">
                {language === "te"
                  ? "షుగర్ / డయాబెటిస్ నియంత్రణ కోసం • ఉదయం మరియు రాత్రి 1 మాత్ర"
                  : language === "hi"
                    ? "शुगर / डायबिटीज नियंत्रण के लिए • सुबह और रात 1-1 गोली"
                    : "For Sugar / Diabetes Maintenance • 1 Tab Morning & Night"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface text-[14px] font-semibold">
                <span className="material-symbols-outlined text-[18px] text-[#004532] material-symbols-filled">
                  verified
                </span>
                <span>
                  {language === "te"
                    ? "ఫార్మ్‌ఈజీ ధృవీకరించింది"
                    : language === "hi"
                      ? "फार्मईज़ी सत्यापित"
                      : "PharmEasy Verified"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#97f5cc] text-[#002115] text-[14px] font-semibold">
                <span className="material-symbols-outlined text-[18px]">schedule</span>
                <span>
                  {language === "te"
                    ? "రేపు మధ్యాహ్నం 2:00 PM రాక"
                    : language === "hi"
                      ? "कल दोपहर 2:00 PM पहुँच"
                      : "Arriving Tomorrow, 2 PM"}
                </span>
              </span>
            </div>

            <button
              type="button"
              disabled={Boolean(confirmedMeds["sugar"])}
              onClick={() =>
                handleRefillAction(
                  "sugar",
                  "Sugar Meds (Metformin 500mg)",
                  language === "te" ? "షుగర్ మందులు" : "शुगर की दवा",
                  110
                )
              }
              aria-label="Refill Sugar Meds for 110 rupees"
              className={`w-full h-14 min-h-[56px] mt-1 rounded-xl flex items-center justify-between px-5 font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer ${confirmedMeds["sugar"]
                ? "bg-[#065f46] text-white opacity-90"
                : "bg-[#004532] text-white hover:bg-[#065f46]"
                }`}
            >
              <span className="text-[17px] font-extrabold">
                {confirmedMeds["sugar"]
                  ? language === "te"
                    ? "డెలివరీ నిర్ధారించబడింది! • ₹110"
                    : language === "hi"
                      ? "डिलीवरी सुनिश्चित हो गई! • ₹110"
                      : "Confirmed for Delivery! • ₹110"
                  : language === "te"
                    ? "షుగర్ మందులు రీఫిల్ చేయండి • ₹110"
                    : language === "hi"
                      ? "शुगर दवा रीफ़िल करें • ₹110"
                      : "Refill Sugar Meds • ₹110"}
              </span>
              <span className="material-symbols-outlined text-[24px]">
                {confirmedMeds["sugar"] ? "done_all" : "arrow_forward"}
              </span>
            </button>
          </article>
        </div>

        {/* Valid Doctor Prescription Aside */}
        <aside className="bg-surface-container-low rounded-xl p-4 shadow-xs flex items-start gap-3 border border-outline-variant/30 mt-2">
          <span className="material-symbols-outlined text-[28px] text-[#004532] shrink-0 material-symbols-filled">
            clinical_notes
          </span>
          <div className="flex flex-col min-w-0">
            <span className="text-[17px] font-bold text-on-surface">
              {language === "te"
                ? "వైద్యుల చెల్లుబాటు అయ్యే ప్రిస్క్రిప్షన్ ఫైల్ చేయబడింది"
                : language === "hi"
                  ? "वैध डॉक्टर प्रिस्क्रिप्शन रिकॉर्ड में दर्ज है"
                  : "Valid Dr. Prescription on File"}
            </span>
            <p className="text-[14px] font-medium text-on-surface-variant mt-0.5">
              {language === "te"
                ? "డాక్టర్ ఎస్. రామనాథన్ (కార్డియాలజిస్ట్) • 12 అక్టోబర్ 2024న పునరుద్ధరించబడింది"
                : language === "hi"
                  ? "डॉ. एस. रामनाथन (कार्डियोलॉजिस्ट) • 12 अक्टूबर 2024 को नवीनीकृत"
                  : "Dr. S. Ramanathan (Cardiologist) • Renewed 12 Oct 2024"}
            </p>
          </div>
        </aside>

        {/* Bottom Senior-Friendly Big Mic Voice Dock */}
        <section
          className="w-full bg-surface-container-low rounded-xl p-5 shadow-[0_4px_0_0_#002115] text-center flex flex-col items-center gap-4 mt-2"
          style={{ border: "2px solid #002115" }}
        >
          <div className="flex items-center justify-center gap-2 px-4 py-2 bg-[#97f5cc]/40 rounded-full border border-[#004532]/20">
            <span className="material-symbols-outlined text-[20px] text-[#004532]">
              south
            </span>
            <span className="text-[15px] font-bold text-on-surface">
              {language === "te"
                ? "“బీపీ మందులు” లేదా “షుగర్ మందులు” అని చెప్పండి"
                : language === "hi"
                ? "“बीपी दवा” या “शुगर दवा” बोलें"
                : "Say “Refill BP Meds” or “Refill Sugar Meds”"}
            </span>
          </div>

          <div className="relative flex items-center justify-center my-1">
            {isListening && (
              <div className="absolute w-28 h-28 rounded-full bg-[#004532]/20 animate-ping" />
            )}
            <button
              type="button"
              onClick={onToggleListening}
              aria-label={isListening ? "Stop listening" : "Tap to speak your medicine refill"}
              className={`w-24 h-24 rounded-full flex items-center justify-center text-white transition-transform duration-200 active:scale-95 shadow-md cursor-pointer z-10 ${
                isListening
                  ? "bg-[#ba1a1a] ring-4 ring-red-300 animate-pulse"
                  : "bg-[#004532] hover:bg-[#065f46]"
              }`}
              style={{ border: "2px solid #002115" }}
            >
              <span className="material-symbols-outlined text-[42px] material-symbols-filled">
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
                ? "మందుల పేరు చెప్పండి"
                : language === "hi"
                ? "दवा का नाम बोलें"
                : "SAY YOUR MEDICINE"}
            </p>
            <p className="text-[16px] text-on-surface-variant font-bold">
              {language === "te"
                ? "ఉదాహరణకు: “బీపీ మందులు రీఫిల్ చేయండి”"
                : language === "hi"
                ? "जैसे: “बीपी की दवा रीफ़िल करो”"
                : "e.g., “Refill BP Meds” or “Metformin”"}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
