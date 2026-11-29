import { useState, useEffect } from "react";
import { LanguageCode } from "../types";
import { TranslationCopy } from "../i18n";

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
    <div className="bg-surface text-on-surface min-h-screen flex flex-col font-sans pb-32">
      {/* Toast Notification */}
      {toastMessage && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed top-24 inset-x-4 z-50 max-w-md mx-auto bg-primary-container text-on-primary-container p-4 rounded-xl shadow-xl flex items-center justify-between gap-3 border border-primary-fixed-dim transition-all transform duration-300"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[24px] text-primary-fixed material-symbols-filled">
              check_circle
            </span>
            <span className="text-[16px] font-bold">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-on-primary-container hover:text-white"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </aside>
      )}

      {/* Top Header */}
      <header className="fixed top-0 inset-x-0 z-40 bg-primary-container text-on-primary pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.06)]">
        <div className="h-20 px-4 flex items-center justify-between gap-2 max-w-xl mx-auto">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="w-14 h-14 min-w-[56px] min-h-[56px] rounded-full flex items-center justify-center text-on-primary bg-primary hover:bg-tertiary transition-colors active:scale-95 cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-[28px]">arrow_back</span>
            </button>
            <div className="flex flex-col min-w-0">
              <span className="text-[22px] sm:text-[24px] font-extrabold tracking-tight text-on-primary truncate">
                {language === "te"
                  ? "వాణిగో 💊 మందుల షెడ్యూల్"
                  : language === "hi"
                  ? "वाणीगो 💊 दवाइयाँ और देखभाल"
                  : "VaniGo 💊 Care & Meds"}
              </span>
              <span className="text-[14px] font-semibold text-on-primary-container truncate">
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
            <div className="flex items-center bg-primary/40 rounded-full p-1 border border-primary-fixed/30">
              {langButtons.map((btn) => (
                <button
                  key={btn.code}
                  type="button"
                  onClick={() => onLanguageChange(btn.code)}
                  aria-label={btn.aria}
                  className={`min-w-[34px] h-[34px] px-2 rounded-full text-xs font-bold transition-all ${
                    language === btn.code
                      ? "bg-primary-fixed text-on-primary-fixed shadow-xs"
                      : "text-on-primary hover:bg-primary-fixed/20"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center shrink-0 border-2 border-primary-fixed/40">
              <span className="material-symbols-outlined text-on-primary text-[22px]">person</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-xl mx-auto px-4 pt-24 space-y-4">
        {/* Voice Active Heard Caption Card */}
        <section
          aria-live="polite"
          className="w-full bg-surface-container-low rounded-xl p-4 shadow-xs border border-outline-variant/30"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed">
              <span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping" />
              <span className="text-xs font-extrabold tracking-wide uppercase">
                {language === "te" ? "వాయిస్ యాక్టివ్" : language === "hi" ? "आवाज़ सक्रिय" : "Voice Active"}
              </span>
            </div>
            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay recognized speech"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors active:scale-95 text-xs font-bold ${
                isIntroSpeaking
                  ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                  : "bg-surface-container-highest text-on-surface hover:bg-surface-dim"
              }`}
            >
              <span className="material-symbols-outlined text-[18px] text-primary material-symbols-filled">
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
          <p className="text-[19px] sm:text-[20px] font-bold text-primary italic leading-snug">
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
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary">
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
                <span className="material-symbols-outlined text-[18px] text-primary material-symbols-filled">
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
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed text-[14px] font-semibold">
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
              className={`w-full h-14 min-h-[56px] mt-1 rounded-xl flex items-center justify-between px-5 font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer ${
                confirmedMeds["bp"]
                  ? "bg-tertiary text-on-tertiary opacity-90"
                  : "bg-primary text-on-primary hover:bg-tertiary"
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
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary">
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
                <span className="material-symbols-outlined text-[18px] text-primary material-symbols-filled">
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
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed text-[14px] font-semibold">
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
              className={`w-full h-14 min-h-[56px] mt-1 rounded-xl flex items-center justify-between px-5 font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer ${
                confirmedMeds["sugar"]
                  ? "bg-tertiary text-on-tertiary opacity-90"
                  : "bg-primary text-on-primary hover:bg-tertiary"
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
          <span className="material-symbols-outlined text-[28px] text-primary shrink-0 material-symbols-filled">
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
      </main>

      {/* Floating Bottom Voice Dock */}
      <footer className="fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md px-4 pt-3 pb-safe flex flex-col items-center border-t border-outline-variant/30 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <div className="w-full max-w-xl mx-auto flex flex-col items-center">
          <button
            type="button"
            id="mic-button"
            onClick={onToggleListening}
            aria-label="Tap to speak medicine refill request"
            aria-pressed={isListening}
            className={`w-20 h-20 min-w-[80px] min-h-[80px] rounded-full text-on-secondary shadow-xl flex items-center justify-center active:scale-95 transition-transform mb-2 relative cursor-pointer ${
              isListening
                ? "bg-secondary ring-4 ring-secondary-fixed animate-pulse"
                : "bg-secondary-container hover:bg-secondary"
            }`}
          >
            {isListening && (
              <span
                className="absolute inset-0 rounded-full bg-secondary-container/40 animate-ping pointer-events-none"
              />
            )}
            <span
              id="mic-icon"
              className="material-symbols-outlined text-[38px] relative z-10 material-symbols-filled"
            >
              {isListening ? "graphic_eq" : "mic"}
            </span>
          </button>
          <span className="text-[16px] text-on-surface text-center font-extrabold uppercase tracking-wide">
            {isListening
              ? language === "te"
                ? "వింటున్నాను... చెప్పండి “బీపీ మందులు” లేదా “షుగర్ మందులు”"
                : language === "hi"
                ? "सुन रहा हूँ... बोलिए “बीपी की दवा” या “शुगर की दवा”"
                : "Listening... Say “BP Meds” or “Sugar Meds”"
              : language === "te"
              ? "మందుల పేరు చెప్పడానికి మైక్ నొక్కండి"
              : language === "hi"
              ? "दवाई का नाम बोलने के लिए माइक दबाएँ"
              : "Tap Mic to Speak Medicine Name"}
          </span>
          <span className="text-[13px] text-on-surface-variant font-semibold mt-0.5">
            {language === "te"
              ? "చెప్పండి: “తాతయ్య గారి బీపీ మందులు రీఫిల్ చేయండి”"
              : language === "hi"
              ? "बोलें: “दादाजी की बीपी की दवा रीफ़िल करो”"
              : "Say: “Refill Dadaji’s blood pressure medicines”"}
          </span>
        </div>
      </footer>
    </div>
  );
}
