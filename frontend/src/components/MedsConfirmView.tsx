import { useEffect } from "react";
import { LanguageCode } from "../types";
import { TranslationCopy } from "../i18n";
import { RIDEGO_IMAGES } from "../data/rideData";
import { ImageWithFallback } from "./ImageWithFallback";

export interface MedsConfirmViewProps {
  language: LanguageCode;
  copy: TranslationCopy;
  isListening: boolean;
  onLanguageChange: (lang: LanguageCode) => void;
  onBack: () => void;
  onConfirmRefill: () => void;
  onCancelRefill: () => void;
  onToggleListening: () => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
  medicineId?: string;
  medicineName?: string;
  priceInr?: number;
}

export function MedsConfirmView({
  language,
  copy: _copy,
  isListening,
  onLanguageChange,
  onBack,
  onConfirmRefill,
  onCancelRefill,
  onToggleListening,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
  medicineId = "bp",
  medicineName = "Telmisartan 40mg",
  priceInr = 140,
}: MedsConfirmViewProps) {
  const isSugar = medicineId === "sugar";

  const pillTitle = isSugar ? "Metformin 500mg" : "Telmisartan 40mg";
  const pillDosage = isSugar
    ? language === "te"
      ? "60 మాత్రలు (2 స్ట్రిప్స్)"
      : language === "hi"
      ? "60 गोलियाँ (2 स्ट्रिप्स)"
      : "60 Tablets (2 Strips)"
    : language === "te"
    ? "30 మాత్రలు (1 స్ట్రిప్)"
    : language === "hi"
    ? "30 गोलियाँ (1 स्ट्रिप)"
    : "30 Tablets (1 Strip)";

  const pillIndication = isSugar
    ? language === "te"
      ? "రోజువారీ ఉదయం & రాత్రి మోతాదు • షుగర్ / డయాబెటిస్ నియంత్రణ"
      : language === "hi"
      ? "दैनिक सुबह और रात की खुराक • शुगर / डायबिटीज नियंत्रण"
      : "Daily Morning & Night Dosage • Blood Sugar / Diabetes Control"
    : language === "te"
    ? "రోజువారీ ఉదయం మోతాదు • అధిక రక్తపోటు (బీపీ) నియంత్రణ"
    : language === "hi"
    ? "दैनिक सुबह की खुराक • उच्च रक्तचाप (बीपी) नियंत्रण"
    : "Daily Morning Dosage • High Blood Pressure / Hypertension";

  const pharmacyName = isSugar ? "PharmEasy Direct" : "Apollo Pharmacy, Jubilee Hills";
  const deliveryEta = isSugar
    ? language === "te"
      ? "రేపు మధ్యాహ్నం 2:00 PM లోపు"
      : language === "hi"
      ? "कल दोपहर 2:00 PM तक"
      : "Tomorrow by 2:00 PM"
    : language === "te"
    ? "రేపు ఉదయం 11:00 AM లోపు"
    : language === "hi"
    ? "कल सुबह 11:00 AM तक"
    : "Tomorrow by 11:00 AM";

  const heardText = isSugar
    ? language === "te"
      ? "“ఫార్మ్‌ఈజీ నుండి తాతయ్య గారి కోసం మెట్‌ఫార్మిన్ 500ఎంజీ మందులు రీఫిల్ చేయండి.”"
      : language === "hi"
      ? "“फार्मईज़ी से दादाजी के लिए मेटफॉर्मिन 500mg दवा रीफ़िल करें।”"
      : "“Refill Metformin 500mg for Dadaji from PharmEasy.”"
    : language === "te"
    ? "“అపోలో ఫార్మసీ నుండి తాతయ్య గారి కోసం టెల్మిసార్టన్ 40ఎంజీ మందులు రీఫిల్ చేయండి.”"
    : language === "hi"
    ? "“अपोलो फार्मेसी से दादाजी के लिए टेलमिसार्टन 40mg दवा रीफ़िल करें।”"
    : "“Refill Telmisartan 40mg for Dadaji from Apollo Pharmacy.”";

  const spokenPrompt = isSugar
    ? language === "te"
      ? `ఫార్మ్‌ఈజీ నుండి ₹${priceInr} కు మెట్‌ఫార్మిన్ 500ఎంజీ మందులు రీఫిల్ చేయమంటారా? అవును లేదా రద్దు చెప్పండి.`
      : language === "hi"
      ? `क्या फार्मईज़ी से ₹${priceInr} में मेटफॉर्मिन 500mg रीफ़िल करूँ? हाँ या रद्द बोलें।`
      : `Refill Metformin 500mg from PharmEasy for ${priceInr} rupees? Say Yes to confirm or Cancel.`
    : language === "te"
    ? `అపోలో ఫార్మసీ నుండి ₹${priceInr} కు టెల్మిసార్టన్ 40ఎంజీ రీఫిల్ చేయమంటారా? అవును లేదా రద్దు చెప్పండి.`
    : language === "hi"
    ? `क्या अपोलो फार्मेसी से ₹${priceInr} में टेलमिसार्टन 40mg रीफ़िल करूँ? हाँ या रद्द बोलें।`
    : `Refill Telmisartan 40mg from Apollo Pharmacy for ${priceInr} rupees? Say Yes to confirm or Cancel.`;

  // Auto-announce verification question on screen mount
  useEffect(() => {
    const timer = setTimeout(() => {
      onToggleSpeech?.(spokenPrompt, "meds-confirm-question");
    }, 450);
    return () => clearTimeout(timer);
  }, [language, medicineId]);

  const isQuestionSpeaking = isSpeaking && speakingKey === "meds-confirm-question";

  const handleReplay = () => {
    onToggleSpeech?.(spokenPrompt, "meds-confirm-question");
  };

  const langButtons: { code: LanguageCode; label: string; aria: string }[] = [
    { code: "en", label: "EN", aria: "English" },
    { code: "te", label: "తె", aria: "Telugu" },
    { code: "hi", label: "हिं", aria: "Hindi" },
  ];

  return (
    <div className="meds-theme bg-surface font-sans text-on-surface flex flex-col min-h-screen pb-24">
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
                {language === "te"
                  ? "వాణిగో 💊 మందుల షెడ్యూల్"
                  : language === "hi"
                  ? "वाणीगो 💊 दवाइयाँ और देखभाल"
                  : "VaniGo 💊 Care & Meds"}
              </span>
              <span className="text-[13px] font-semibold text-[#8bd6b7] truncate leading-tight">
                {language === "te"
                  ? "1-ట్యాప్ రీఫిల్"
                  : language === "hi"
                  ? "1-टैप रीफ़िल"
                  : "One Tap Refill"}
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
                  className={`min-w-[32px] h-[32px] px-2 rounded-full text-xs font-bold transition-all ${
                    language === btn.code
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

      {/* Main Container - Clean pb-16 clearance, no overlapping bottom nav */}
      <main className="flex-1 w-full max-w-xl mx-auto px-4 pt-24 pb-16 space-y-4">
        {/* Progress Header */}
        <div className="w-full bg-surface-container-high rounded-xl p-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#004532] text-[26px] material-symbols-filled">
                task_alt
              </span>
              <div className="flex flex-col">
                <span className="text-[13px] font-extrabold text-[#004532] uppercase tracking-wider">
                  {language === "te" ? "దశ 2 / 2" : language === "hi" ? "चरण 2 का 2" : "Step 2 of 2"}
                </span>
                <span className="text-[17px] font-bold text-on-surface">
                  {language === "te"
                    ? "ప్రిస్క్రిప్షన్ ధృవీకరణ"
                    : language === "hi"
                    ? "प्रिस्क्रिप्शन सत्यापन"
                    : "Prescription Verification"}
                </span>
              </div>
            </div>
            <div className="bg-[#97f5cc] text-[#002116] px-3 py-1 rounded-full flex items-center gap-1.5 shadow-xs">
              <span className="material-symbols-outlined text-[18px] material-symbols-filled">
                verified_user
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wide">
                {language === "te" ? "భద్రతా తనిఖీ" : language === "hi" ? "सुरक्षा जाँच" : "Safety Check"}
              </span>
            </div>
          </div>
        </div>

        {/* Voice Recognition Review HUD */}
        <div className="w-full bg-[#d1f7eb] rounded-2xl p-4 shadow-xs border border-[#97f5cc]">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-1.5 bg-[#065f46] text-white px-3 py-1 rounded-full shadow-xs">
              <span className="material-symbols-outlined text-[18px] animate-pulse">graphic_eq</span>
              <span className="text-xs font-extrabold tracking-wide">
                {language === "te"
                  ? "వాయిస్ గుర్తించబడింది • 99% మ్యాచ్"
                  : language === "hi"
                  ? "आवाज़ पहचानी गई • 99% मेल"
                  : "Voice Recognized • 99% Match"}
              </span>
            </div>
            <div className="flex items-center gap-1 bg-surface-container-highest text-on-surface-variant px-2.5 py-1 rounded-full text-xs font-bold">
              <span className="material-symbols-outlined text-[16px] text-[#004532] material-symbols-filled">
                volume_up
              </span>
              <span>{language === "te" ? "ఆటో-రీడ్" : language === "hi" ? "ऑटो-रीड" : "Auto-read"}</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-3.5 rounded-xl shadow-xs mb-2.5 border border-outline-variant/30">
            <span className="text-xs font-bold text-outline uppercase tracking-wider block mb-1">
              {language === "te" ? "మీరు చెప్పిన మాటలు:" : language === "hi" ? "आपने कहा:" : "What you said:"}
            </span>
            <p className="text-[18px] font-bold text-on-surface leading-snug italic">
              {heardText}
            </p>
          </div>

          <button
            type="button"
            id="replayBtn"
            onClick={handleReplay}
            aria-label="Replay voice order summary"
            className={`h-12 w-full rounded-xl text-[15px] font-extrabold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer ${
              isQuestionSpeaking
                ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                : "bg-surface-container-lowest text-primary hover:bg-surface-container-high"
            }`}
          >
            <span className="material-symbols-outlined text-[24px] material-symbols-filled">
              {isQuestionSpeaking ? "stop" : "play_circle"}
            </span>
            <span>
              {isQuestionSpeaking
                ? language === "te"
                  ? "ఆడియో ఆపండి"
                  : language === "hi"
                  ? "ऑडियो रोकें"
                  : "Stop Audio"
                : language === "te"
                ? "వాయిస్ ఆర్డర్ మళ్ళీ వినండి"
                : language === "hi"
                ? "वॉयस ऑर्डर फिर सुनें"
                : "Replay Voice Order"}
            </span>
          </button>
        </div>

        {/* Central Prescription Refill Card */}
        <div className="w-full bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-outline-variant/40 space-y-4">
          {/* Card Header */}
          <div className="flex items-center justify-between p-2.5 bg-surface-container-low rounded-xl border border-outline-variant/20">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-lg">
                ℞
              </div>
              <span className="text-[15px] font-extrabold text-primary tracking-wider uppercase">
                {language === "te" ? "రీఫిల్ సారాంశం" : language === "hi" ? "रीफ़िल विवरण" : "REFILL SUMMARY"}
              </span>
            </div>
            <span className="bg-primary-fixed text-on-primary-fixed text-xs px-2.5 py-1 rounded-full font-extrabold tracking-wide uppercase">
              {language === "te" ? "ప్రాధాన్యత సంరక్షణ" : language === "hi" ? "प्राथमिकता सेवा" : "Priority Care"}
            </span>
          </div>

          {/* Main Pill Spec Details */}
          <div>
            <h2 className="text-[24px] font-extrabold text-on-surface mb-0.5">
              {pillTitle}
            </h2>
            <p className="text-[17px] font-bold text-primary mb-1">{pillDosage}</p>
            <p className="text-[15px] font-medium text-on-surface-variant leading-relaxed">
              {pillIndication}
            </p>
          </div>

          {/* Fulfillment Breakdown Rows */}
          <div className="space-y-2.5">
            {/* Pharmacy Row */}
            <div className="flex items-start gap-3 bg-surface-container-low p-3 rounded-xl border border-outline-variant/20">
              <span className="material-symbols-outlined text-primary text-[28px] mt-0.5 material-symbols-filled">
                local_pharmacy
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-outline uppercase tracking-wider">
                  {language === "te" ? "పంపిణీ చేసే ఫార్మసీ" : language === "hi" ? "फार्मेसी" : "Dispensing Pharmacy"}
                </span>
                <span className="text-[16px] font-bold text-on-surface">{pharmacyName}</span>
                <span className="text-[14px] font-medium text-on-surface-variant">
                  {language === "te"
                    ? "అధికారిక ప్రాంతీయ భాగస్వామి"
                    : language === "hi"
                    ? "अधिकृत क्षेत्रीय सीधा भागीदार"
                    : "Authorized Regional Direct Partner"}
                </span>
              </div>
            </div>

            {/* Address Row */}
            <div className="flex items-start gap-3 bg-surface-container-low p-3 rounded-xl border border-outline-variant/20">
              <span className="material-symbols-outlined text-primary text-[28px] mt-0.5 material-symbols-filled">
                home_pin
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-outline uppercase tracking-wider">
                  {language === "te" ? "డెలివరీ గమ్యస్థానం" : language === "hi" ? "डिलीवरी का पता" : "Delivery Destination"}
                </span>
                <span className="text-[16px] font-bold text-on-surface">
                  {language === "te"
                    ? "ఇల్లు (తాతయ్య గారి గది)"
                    : language === "hi"
                    ? "घर (दादाजी का कमरा)"
                    : "Home (Dadaji's Room)"}
                </span>
                <span className="text-[14px] font-medium text-on-surface-variant truncate">
                  Road No. 12, Banjara Hills, Hyderabad
                </span>
              </div>
            </div>

            {/* Delivery Schedule Row */}
            <div className="flex items-start gap-3 bg-surface-container-low p-3 rounded-xl border border-outline-variant/20">
              <span className="material-symbols-outlined text-primary text-[28px] mt-0.5 material-symbols-filled">
                schedule
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-outline uppercase tracking-wider">
                  {language === "te" ? "అంచనా డెలివరీ సమయం" : language === "hi" ? "अनुमानित समय" : "Estimated Drop-Off"}
                </span>
                <span className="text-[16px] font-bold text-on-surface">{deliveryEta}</span>
                <span className="text-[14px] font-medium text-on-surface-variant">
                  {language === "te"
                    ? "ఇంటి వద్ద నేరుగా అందజేయబడును"
                    : language === "hi"
                    ? "सुरक्षित कॉल के साथ घर पर डिलीवरी"
                    : "Direct doorstep handover with safe call"}
                </span>
              </div>
            </div>
          </div>

          {/* Doctor Verification Stamp */}
          <div className="bg-[#d1f7eb] p-3 rounded-xl flex items-center gap-3 border border-[#97f5cc]">
            <span className="material-symbols-outlined text-[#004532] text-[26px] material-symbols-filled">
              verified
            </span>
            <div className="flex flex-col min-w-0">
              <span className="text-[15px] font-bold text-[#004532]">
                {language === "te"
                  ? "యాక్టివ్ డాక్టర్ ప్రిస్క్రిప్షన్ ధృవీకరించబడింది"
                  : language === "hi"
                  ? "सक्रिय डॉक्टर पर्ची सत्यापित"
                  : "Active Doctor Rx Verified"}
              </span>
              <span className="text-[14px] font-medium text-on-surface-variant">
                Dr. K. Ramanathan, MD (Cardiology)
              </span>
            </div>
          </div>

          {/* Pricing Summary Section */}
          <div className="bg-surface-container p-4 rounded-xl space-y-2 border border-outline-variant/30">
            <div className="flex justify-between items-center text-[15px] text-on-surface-variant">
              <span>{language === "te" ? "మందుల మొత్తం:" : language === "hi" ? "दवा उप-योग:" : "Medication Subtotal:"}</span>
              <span className="font-bold text-on-surface">₹{priceInr}.00</span>
            </div>
            <div className="flex justify-between items-center text-[15px] text-on-surface-variant">
              <span>{language === "te" ? "సీనియర్ కేర్ డెలివరీ:" : language === "hi" ? "वरिष्ठ नागरिक डिलीवरी:" : "Elderly Priority Delivery:"}</span>
              <span className="font-bold text-[#004532]">
                {language === "te" ? "ఉచితం (₹0)" : language === "hi" ? "मुफ़्त (₹0)" : "FREE (₹0)"}
              </span>
            </div>
            <div className="flex justify-between items-center text-[15px] text-on-surface-variant">
              <span>{language === "te" ? "పన్నులు & ప్యాకింగ్:" : language === "hi" ? "टैक्स व पैकेजिंग:" : "Taxes & Safety Seals:"}</span>
              <span className="font-bold text-on-surface">
                {language === "te" ? "కలిపి ఉంది" : language === "hi" ? "शामिल है" : "Included"}
              </span>
            </div>

            <div className="h-[1px] bg-outline-variant/30 my-2" />

            <div className="flex justify-between items-baseline pt-1">
              <div className="flex flex-col">
                <span className="text-[15px] font-extrabold text-on-surface uppercase tracking-wide">
                  {language === "te" ? "మొత్తం చెల్లించవలసినది" : language === "hi" ? "कुल राशि" : "Total Amount"}
                </span>
                <span className="text-[13px] text-outline font-medium">
                  {language === "te" ? "దాచిన ఛార్జీలు లేవు" : language === "hi" ? "कोई छुपा शुल्क नहीं" : "Zero hidden packing costs"}
                </span>
              </div>
              <span className="text-[34px] text-[#004532] font-extrabold leading-none">
                ₹{priceInr}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1 text-[#004532] text-[14px] font-bold">
              <span className="material-symbols-outlined text-[20px] material-symbols-filled">
                payments
              </span>
              <span>
                {language === "te"
                  ? "డెలివరీ సమయంలో నగదు లేదా UPI చెల్లింపు"
                  : language === "hi"
                  ? "डिलीवरी के समय नकद या UPI से भुगतान"
                  : "Pay with Cash or UPI upon delivery"}
              </span>
            </div>
          </div>
        </div>

        {/* Spoken Confirmation Prompt Callout */}
        <div className="w-full bg-secondary-fixed/50 rounded-2xl p-4 shadow-xs border border-secondary-fixed-dim">
          <div className="flex items-center gap-2 mb-1.5 text-on-secondary-fixed">
            <span className="material-symbols-outlined text-[24px] material-symbols-filled">
              record_voice_over
            </span>
            <span className="text-xs font-extrabold uppercase tracking-wide">
              {language === "te"
                ? "దయచేసి స్పష్టంగా చెప్పండి"
                : language === "hi"
                ? "कृपया ज़ोर से बोलें"
                : "Please Say Aloud"}
            </span>
          </div>
          <p className="text-[17px] sm:text-[18px] font-bold text-on-secondary-fixed text-center bg-surface-container-lowest p-3 rounded-xl shadow-xs border border-outline-variant/20 leading-snug">
            “{spokenPrompt}”
          </p>
        </div>

        {/* Primary Decision Buttons Stack */}
        <div className="w-full space-y-3 pt-1">
          {/* Affirmative Action Button */}
          <button
            type="button"
            id="confirmRefillBtn"
            onClick={onConfirmRefill}
            aria-label="Confirm medicine refill order"
            className="w-full min-h-[64px] bg-[#004532] text-white rounded-xl px-5 flex items-center justify-center gap-3 shadow-md hover:bg-[#065f46] active:scale-[0.98] transition-all cursor-pointer font-extrabold text-[18px] tracking-wide uppercase"
          >
            <span className="material-symbols-outlined text-[32px] material-symbols-filled">
              check_circle
            </span>
            <span>
              {language === "te"
                ? "అవును, రీఫిల్ నిర్ధారించండి"
                : language === "hi"
                ? "हाँ, रीफ़िल स्वीकृत करें"
                : "YES, CONFIRM REFILL"}
            </span>
          </button>

          {/* Cancellation / Amendment Button */}
          <button
            type="button"
            id="cancelRefillBtn"
            onClick={onCancelRefill}
            aria-label="Cancel or change medicine"
            className="w-full min-h-[60px] bg-surface-container-highest text-on-surface hover:bg-surface-dim rounded-xl px-5 flex items-center justify-center gap-3 shadow-xs active:scale-[0.98] transition-all cursor-pointer font-bold text-[16px] tracking-wide uppercase"
          >
            <span className="material-symbols-outlined text-secondary text-[28px]">
              cancel
            </span>
            <span>
              {language === "te"
                ? "రద్దు చేయండి / వేరొక మందు ఎంచుకోండి"
                : language === "hi"
                ? "रद्द करें / दूसरी दवा चुनें"
                : "CANCEL / CHANGE MEDICINE"}
            </span>
          </button>
        </div>

        {/* Bottom Voice Guidance Floating Surface */}
        <div className="w-full bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-outline-variant/30 flex flex-col items-center justify-center space-y-3">
          <p className="text-[15px] text-on-surface-variant text-center font-medium">
            {language === "te"
              ? "పైన ఉన్న బటన్ నొక్కండి లేదా మీ ఫోన్ లో మాట్లాడండి:"
              : language === "hi"
              ? "ऊपर दिया बटन दबाएँ या अपने फ़ोन में बोलें:"
              : "Tap the button above, or simply speak into your phone:"}
          </p>

          {/* Animated Mic Circle */}
          <div className="relative flex items-center justify-center">
            {isListening && (
              <>
                <span className="absolute w-28 h-28 rounded-full bg-secondary-container/20 animate-ping pointer-events-none" />
                <span className="absolute w-22 h-22 rounded-full bg-secondary-container/30 pointer-events-none" />
              </>
            )}
            <button
              type="button"
              onClick={onToggleListening}
              aria-label="Microphone listening toggle"
              className={`relative w-16 h-16 rounded-full text-on-secondary flex items-center justify-center shadow-lg active:scale-95 transition-transform cursor-pointer ${
                isListening
                  ? "bg-secondary ring-4 ring-secondary-fixed animate-pulse"
                  : "bg-secondary-container hover:bg-secondary"
              }`}
            >
              <span className="material-symbols-outlined text-[32px] material-symbols-filled">
                {isListening ? "stop" : "mic"}
              </span>
            </button>
          </div>

          {/* Active Speech Status */}
          <div className="bg-secondary-fixed text-on-secondary-fixed px-4 py-1.5 rounded-full flex items-center gap-2 shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse" />
            <span className="text-[14px] font-extrabold tracking-wide">
              {language === "te"
                ? "వింటున్నాను: “అవును” లేదా “రద్దు” చెప్పండి"
                : language === "hi"
                ? "सुन रहा हूँ: “हाँ” या “रद्द” बोलें"
                : "Listening for: “Yes” or “Cancel”"}
            </span>
          </div>

          {/* Audio Level Simulation Bars */}
          <div className="flex items-center gap-1.5 h-6">
            <div className={`w-1.5 bg-secondary rounded-full transition-all duration-75 ${isListening ? "h-3 animate-bounce" : "h-2"}`} />
            <div className={`w-1.5 bg-secondary rounded-full transition-all duration-75 ${isListening ? "h-5 animate-pulse" : "h-3"}`} />
            <div className={`w-1.5 bg-secondary rounded-full transition-all duration-75 ${isListening ? "h-6 animate-bounce" : "h-4"}`} />
            <div className={`w-1.5 bg-secondary rounded-full transition-all duration-75 ${isListening ? "h-4 animate-pulse" : "h-2"}`} />
            <div className={`w-1.5 bg-secondary rounded-full transition-all duration-75 ${isListening ? "h-2 animate-bounce" : "h-1.5"}`} />
          </div>
        </div>
      </main>
    </div>
  );
}
