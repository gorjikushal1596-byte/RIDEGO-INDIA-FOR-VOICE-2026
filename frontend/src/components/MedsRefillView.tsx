import { useState, useEffect } from "react";
import { LanguageCode } from "../types";
import { TranslationCopy } from "../i18n";
import { RIDEGO_IMAGES } from "../data/rideData";
import { ImageWithFallback } from "./ImageWithFallback";

interface MedsRefillViewProps {
  language: LanguageCode;
  copy: TranslationCopy;
  isListening: boolean;
  onLanguageChange: (lang: LanguageCode) => void;
  onBack: () => void;
  onToggleListening: () => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
  selectedMedName?: string;
  selectedPrice?: number;
}

export function MedsRefillView({
  language,
  copy: _copy,
  isListening,
  onLanguageChange,
  onBack,
  onToggleListening,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
  selectedMedName = "Telmisartan 40mg",
  selectedPrice = 140,
}: MedsRefillViewProps) {
  const [sharedToast, setSharedToast] = useState(false);
  const [voiceQueryStatus, setVoiceQueryStatus] = useState<string | null>(null);

  const langButtons: { code: LanguageCode; label: string; aria: string }[] = [
    { code: "en", label: "EN", aria: "English" },
    { code: "te", label: "తె", aria: "Telugu" },
    { code: "hi", label: "हिं", aria: "Hindi" },
  ];

  const audioAnnouncementText =
    language === "te"
      ? "మీ టెల్మిసార్టన్ 40ఎంజీ మందులు అపోలో ఫార్మసీ ఫార్మసిస్ట్ ద్వారా ప్యాక్ చేయబడి ధృవీకరించబడ్డాయి. డెలివరీ రేపు ఉదయం 11:00 గంటలకు షెడ్యూల్ చేయబడింది."
      : language === "hi"
      ? "आपकी टेलमिसार्टन 40mg अपोलो फार्मेसी के फार्मासिस्ट द्वारा जाँची और पैक की गई है। डिलीवरी कल सुबह 11:00 बजे निर्धारित है।"
      : "Your Telmisartan 40mg is packed and verified by pharmacist at Apollo Pharmacy. Delivery scheduled for tomorrow at 11:00 AM.";

  // Auto-announce on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      onToggleSpeech?.(audioAnnouncementText, "meds-audio-update");
    }, 450);
    return () => clearTimeout(timer);
  }, [language]);

  const isAudioSpeaking =
    isSpeaking && speakingKey === "meds-audio-update";

  const handleToggleAudioSpeech = () => {
    onToggleSpeech?.(audioAnnouncementText, "meds-audio-update");
  };

  const handleGuardianShare = () => {
    const shareText =
      language === "te"
        ? "నమస్కారం అనన్య! తాతయ్య గారి టెల్మిసార్టన్ 40mg మందులు అపోలో ఫార్మసీలో రీఫిల్ చేయబడ్డాయి. రేపు ఉదయం 11:00 గంటలకు రాజేష్ వి. గారు డెలివరీ చేస్తారు."
        : language === "hi"
        ? "नमस्ते अनन्या! दादाजी की टेलमिसार्टन 40mg दवा अपोलो फार्मेसी से रीफ़िल हो गई है। कल सुबह 11:00 बजे राजेश वी. द्वारा डिलीवरी होगी।"
        : "Hello Ananya! Grandpa's Telmisartan 40mg prescription is confirmed at Apollo Pharmacy. Rajesh V. will deliver tomorrow at 11:00 AM.";

    if (navigator.share) {
      navigator
        .share({
          title: "VaniGo Meds Refill Update",
          text: shareText,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      const waUrl = `https://api.whatsapp.com/send?phone=919876543210&text=${encodeURIComponent(
        shareText
      )}`;
      window.open(waUrl, "_blank");
    }

    setSharedToast(true);
    setTimeout(() => setSharedToast(false), 3800);
  };

  const handleMicQuestion = () => {
    onToggleListening();
    if (!isListening) {
      setVoiceQueryStatus(
        language === "te"
          ? "వింటున్నాం... డెలివరీ లేదా మందుల గురించి అడగండి"
          : language === "hi"
          ? "सुन रहे हैं... डिलीवरी या खुराक के बारे में पूछें"
          : "Listening... Ask anything about your refill"
      );
      setTimeout(() => {
        const reply =
          language === "te"
            ? "రాజేష్ గారు మీ ఇంటికి 4 కిలోమీటర్ల దూరంలో ఉన్నారు, షెడ్యూల్ ప్రకారం రేపు ఉదయం 11 గంటలకు చేరుకుంటారు!"
            : language === "hi"
            ? "राजेश जी 4 किमी दूर हैं, निर्धारित समय पर कल सुबह 11 बजे पहुँचेंगे!"
            : "Rajesh is 4 km away, arriving on schedule tomorrow at 11:00 AM!";
        setVoiceQueryStatus(reply);
        onToggleSpeech?.(reply, "meds-voice-reply");
      }, 3500);
    } else {
      setVoiceQueryStatus(null);
    }
  };

  return (
    <div className="meds-theme bg-surface font-body-lg text-body-lg text-on-surface flex flex-col min-h-screen antialiased">
      {/* Fixed Header Bar - Consistent Medical Green Across All 3 Meds Pages */}
      <header className="fixed top-0 inset-x-0 z-50 bg-[#004532] text-white pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.08)]">
        <div className="h-20 px-4 max-w-xl mx-auto flex items-center justify-between gap-2 w-full">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              aria-label="Go back"
              onClick={onBack}
              className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center text-white bg-[#003828] hover:bg-[#00261b] transition-colors active:scale-95 shrink-0 cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-[26px]">
                arrow_back
              </span>
            </button>
            <div className="flex flex-col min-w-0">
              <span className="text-[20px] sm:text-[22px] font-extrabold tracking-tight text-white truncate leading-tight">
                {language === "te"
                  ? "వాణిగో 💊 మందుల షెడ్యూల్"
                  : language === "hi"
                  ? "वाणीगो 💊 दवाइयाँ और देखभाल"
                  : "VaniGo 💊 Care & Meds"}
              </span>
              <span className="text-[13px] text-[#8bd6b7] truncate font-semibold leading-tight">
                {language === "te"
                  ? "నేటి మందుల షెడ్యూల్"
                  : language === "hi"
                  ? "आज का दवा शेड्यूल"
                  : "Today Meds Schedule"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Switcher */}
            <div className="flex items-center bg-[#003828] rounded-full p-0.5 border border-[#8bd6b7]/40">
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
                        ? "bg-[#97f5cc] text-[#002116] shadow-xs"
                        : "text-white hover:bg-[#065f46]"
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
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

      {/* Main Content Area - Clean pb-16 clearance, no overlapping bottom nav */}
      <main className="flex-1 flex flex-col relative w-full max-w-xl mx-auto px-4 pt-24 pb-16 bg-surface">
        <div className="flex flex-col w-full pb-8 space-y-4">
          {/* Top Success Confirmation Banner */}
          <section className="bg-[#004532] text-white p-4 rounded-xl shadow-md border-2 border-[#003828]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="material-symbols-outlined text-[32px] text-[#97f5cc] shrink-0 material-symbols-filled"
                >
                  check_circle
                </span>
                <h2 className="text-[20px] sm:text-[22px] font-bold text-white tracking-tight truncate">
                  {language === "te"
                    ? "మందుల రీఫిల్ ఖరారైంది!"
                    : language === "hi"
                    ? "दवा रीफ़िल स्वीकृत!"
                    : "Medicine Refill Confirmed!"}
                </h2>
              </div>
              <span className="bg-[#003828] border border-[#8bd6b7]/30 px-3 py-1 rounded-full text-white text-[13px] font-bold shrink-0">
                #AP-88421
              </span>
            </div>

            {/* Spoken Voice Update Box */}
            <div className="bg-[#003828] text-white p-3 rounded-lg mt-2 flex items-start gap-3 border border-[#8bd6b7]/20">
              <button
                type="button"
                id="voicePlayBtn"
                onClick={handleToggleAudioSpeech}
                aria-label="Listen to prescription update"
                className={`w-12 h-12 min-w-[48px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-transform cursor-pointer ${
                  isAudioSpeaking
                    ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                    : "bg-primary-fixed text-on-primary-fixed hover:bg-tertiary-fixed"
                }`}
              >
                <span
                  className="material-symbols-outlined text-[26px] material-symbols-filled"
                  id="speechIcon"
                >
                  {isAudioSpeaking ? "stop" : "volume_up"}
                </span>
              </button>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[12px] text-primary-fixed font-bold uppercase tracking-wider">
                    {language === "te"
                      ? "ధ్వని నవీకరణ (ఆడియో)"
                      : language === "hi"
                      ? "ध्वनि संदेश (ऑडियो)"
                      : "Spoken Audio Update"}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-tertiary-fixed animate-ping" />
                </div>
                <p className="text-[15px] sm:text-[16px] text-on-primary leading-snug font-medium">
                  “{audioAnnouncementText}”
                </p>
              </div>
            </div>
          </section>

          {/* Step Progress Tracker Card */}
          <section className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/40">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[17px] text-[#004532] font-bold">
                {language === "te"
                  ? "ప్రిస్క్రిప్షన్ స్థితి"
                  : language === "hi"
                  ? "प्रिस्क्रिप्शन स्थिति"
                  : "Prescription Status"}
              </span>
              <span className="text-[13px] px-2.5 py-1 rounded-full bg-[#97f5cc] text-[#002116] font-bold">
                {language === "te"
                  ? "దశ 3 / 4: పంపిణీకి సిద్ధంగా ఉంది"
                  : language === "hi"
                  ? "चरण 3 / 4: डिलीवरी हेतु रवाना"
                  : "Step 3 of 4: Out for Dispatch"}
              </span>
            </div>

            {/* Progress Meter */}
            <div className="w-full bg-surface-container-high h-4 rounded-full overflow-hidden mb-4">
              <div
                className="bg-[#004532] h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: "75%" }}
              />
            </div>

            {/* 4 Milestones */}
            <div className="grid grid-cols-4 gap-1 text-center">
              <div className="flex flex-col items-center">
                <div className="w-9 h-9 rounded-full bg-[#004532] text-white flex items-center justify-center mb-1">
                  <span className="material-symbols-outlined text-[20px] material-symbols-filled">
                    check
                  </span>
                </div>
                <span className="text-[13px] text-[#004532] font-bold">
                  {language === "te" ? "ధృవీకరించబడింది" : language === "hi" ? "जाँचा गया" : "Rx Verified"}
                </span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-9 h-9 rounded-full bg-[#004532] text-white flex items-center justify-center mb-1">
                  <span className="material-symbols-outlined text-[20px] material-symbols-filled">
                    check
                  </span>
                </div>
                <span className="text-[13px] text-[#004532] font-bold">
                  {language === "te" ? "ప్యాక్ అయింది" : language === "hi" ? "पैक हुआ" : "Packed"}
                </span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center mb-1 animate-pulse">
                  <span className="material-symbols-outlined text-[20px]">
                    local_shipping
                  </span>
                </div>
                <span className="text-[13px] text-on-surface font-bold">
                  {language === "te" ? "డిస్పాచ్" : language === "hi" ? "रवाना" : "Dispatched"}
                </span>
              </div>
              <div className="flex flex-col items-center opacity-45">
                <div className="w-9 h-9 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center mb-1">
                  <span className="material-symbols-outlined text-[20px]">
                    home_pin
                  </span>
                </div>
                <span className="text-[13px] text-outline font-medium">
                  {language === "te" ? "అందింది" : language === "hi" ? "पहुँच गया" : "Delivered"}
                </span>
              </div>
            </div>
          </section>

          {/* Order & Pharmacy Details Card */}
          <section className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/40 space-y-3.5">
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 rounded-xl bg-[#d1f7eb] text-[#004532] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[32px]">
                  medication
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <h3 className="text-[20px] text-on-surface font-bold leading-tight truncate">
                  1x {selectedMedName}
                </h3>
                <p className="text-[15px] text-on-surface-variant font-medium">
                  {language === "te"
                    ? "30 మాత్రలు • రోజూ ఉదయం డోస్"
                    : language === "hi"
                    ? "30 गोलियाँ • प्रतिदिन सुबह की खुराक"
                    : "30 Tablets • Daily Morning Dose"}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[13px] font-bold text-[#004532] bg-[#ddf8f1] px-2 py-0.5 rounded">
                    {language === "te"
                      ? `చెల్లించారు ₹${selectedPrice} (క్యాష్ ఆన్ డెలివరీ / UPI)`
                      : language === "hi"
                      ? `भुगतान ₹${selectedPrice} (कैश ऑन डिलीवरी / UPI)`
                      : `Paid ₹${selectedPrice} (Cash on Delivery / UPI)`}
                  </span>
                </div>
              </div>
            </div>

            {/* Certified Pharmacy Badge */}
            <div className="bg-surface-container-low px-3 py-2 rounded-lg flex items-center gap-2 border border-outline-variant/30">
              <span
                className="material-symbols-outlined text-[#004532] text-[24px] material-symbols-filled"
              >
                local_pharmacy
              </span>
              <span className="text-[14px] text-on-surface font-bold">
                {language === "te"
                  ? "అపోలో ఫార్మసీ ధృవీకరించిన డిస్పెన్సర్"
                  : language === "hi"
                  ? "अपोलो फार्मेसी प्रमाणित केंद्र"
                  : "Apollo Pharmacy Certified Dispenser"}
              </span>
            </div>

            {/* Scheduled Delivery Slot Highlight */}
            <div className="bg-surface-container p-3 rounded-xl flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#004532] text-white flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[28px]">
                  schedule
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[13px] text-on-surface-variant font-semibold">
                  {language === "te"
                    ? "డెలివరీ సమయం"
                    : language === "hi"
                    ? "पहुँचने का समय"
                    : "Arrival Window"}
                </span>
                <span className="text-[19px] font-bold text-on-surface">
                  {language === "te"
                    ? "రేపు ఉదయం, 11:00 AM"
                    : language === "hi"
                    ? "कल सुबह, 11:00 AM"
                    : "Tomorrow, 11:00 AM"}
                </span>
              </div>
            </div>

            {/* Assigned Delivery Health Partner */}
            <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/30">
              <div className="flex items-center gap-3.5 mb-3">
                <div className="w-16 h-16 min-w-[64px] min-h-[64px] rounded-full overflow-hidden bg-surface-container-high shrink-0 shadow-sm">
                  <ImageWithFallback
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCJBQaRQ865erwIDq1EwmdM4-8HqfmN3syv-e35YjFZDk21OdjmjA1IDDwiobTAqDz79SbF4HwVt4ibYSgbpCHyuQGOazRK51asUabhUKANLA7TnH7MYeO8KIolajIv_mxsyeBsDCjpxOhFjmWPybV0IgcjmP84DB24emmqyqY84VjmDcmLI4ACwligWD9QdKcyoV0Mio-_ZDjJdZxzJXEs9cV9v1AuoWw12X_SiXCc"
                    alt="Rajesh V. - Apollo Delivery Partner"
                    className="w-full h-full object-cover"
                    fallbackIcon="person"
                    fallbackClassName="w-full h-full bg-surface-container text-[#004532] flex items-center justify-center"
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1">
                    <h4 className="text-[19px] font-bold text-on-surface truncate">
                      Rajesh V.
                    </h4>
                    <span
                      className="material-symbols-outlined text-[#004532] text-[20px] material-symbols-filled"
                    >
                      verified
                    </span>
                  </div>
                  <p className="text-[13px] text-on-surface-variant font-medium">
                    {language === "te"
                      ? "అపోలో 24/7 ధృవీకరించిన భాగస్వామి"
                      : language === "hi"
                      ? "अपोलो 24/7 सत्यापित पार्टनर"
                      : "Apollo 24/7 Verified Partner"}
                  </p>
                  <div className="flex items-center gap-1 text-on-surface text-[13px] font-bold mt-0.5">
                    <span
                      className="material-symbols-outlined text-[17px] text-secondary material-symbols-filled"
                    >
                      star
                    </span>
                    <span>
                      4.9 • {language === "te"
                        ? "సీనియర్ కేర్ సర్టిఫైడ్"
                        : language === "hi"
                        ? "सीनियर केयर प्रमाणित"
                        : "Senior Care Certified"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Senior Delivery Instruction Note */}
              <div className="bg-surface-container-lowest p-2.5 rounded-lg mb-3 border border-outline-variant/30">
                <div className="flex items-center gap-1 text-on-surface-variant mb-0.5">
                  <span className="material-symbols-outlined text-[17px]">
                    notes
                  </span>
                  <span className="text-[13px] font-bold">
                    {language === "te"
                      ? "రాజేష్‌కి డెలివరీ సూచన:"
                      : language === "hi"
                      ? "राजेश के लिए निर्देश:"
                      : "Delivery Note for Rajesh:"}
                  </span>
                </div>
                <p className="text-[14px] text-on-surface italic font-medium">
                  {language === "te"
                    ? "“నేరుగా తాతయ్య చేతికి ఇవ్వండి, దయచేసి రెండుసార్లు కాలింగ్ బెల్ కొట్టండి.”"
                    : language === "hi"
                    ? "“सीधे दादाजी को दें, कृपया दो बार घंटी बजाएँ।”"
                    : "“Handover directly to Dadaji, please ring bell twice.”"}
                </p>
              </div>

              {/* High-Affordance Call Button */}
              <a
                className="w-full min-h-[54px] bg-[#004532] hover:bg-[#065f46] text-white rounded-xl flex items-center justify-center gap-2 font-bold text-[17px] shadow-sm active:scale-95 transition-transform"
                href="tel:+919876543210"
              >
                <span className="material-symbols-outlined text-[24px]">
                  call
                </span>
                <span>
                  {language === "te"
                    ? "డెలివరీ పార్ట్‌నర్‌కు కాల్ చేయండి (రాజేష్)"
                    : language === "hi"
                    ? "डिलीवरी पार्टनर को कॉल करें (राजेश)"
                    : "Call Delivery Partner (Rajesh)"}
                </span>
              </a>
            </div>
          </section>

          {/* Guardian Healthcare Safety Alert Card */}
          <section className="bg-[#ddf8f1] p-4 rounded-xl shadow-sm border-2 border-[#97f5cc] space-y-3">
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[#004532] text-[30px] material-symbols-filled"
              >
                shield_person
              </span>
              <h3 className="text-[19px] text-on-surface font-extrabold tracking-tight">
                {language === "te"
                  ? "గార్డియన్ కేర్ అలర్ట్ యాక్టివ్"
                  : language === "hi"
                  ? "गार्डियन केयर अलर्ट सक्रिय"
                  : "Guardian Care Alert Active"}
              </h3>
            </div>
            <p className="text-[15px] sm:text-[16px] text-on-surface leading-snug font-medium">
              {language === "te" ? (
                <>
                  ప్రిస్క్రిప్షన్ వివరాలు మరియు డెలివరీ సమయం మీ కుమార్తెకు ఆటోమేటిక్‌గా పంపబడ్డాయి:{" "}
                  <strong className="text-[#004532] font-bold">
                    అనన్య (+91 98765 43210)
                  </strong>.
                </>
              ) : language === "hi" ? (
                <>
                  दवा की पुष्टि और डिलीवरी का समय आपकी बेटी को भेज दिया गया है:{" "}
                  <strong className="text-[#004532] font-bold">
                    अनन्या (+91 98765 43210)
                  </strong>.
                </>
              ) : (
                <>
                  Prescription confirmation and delivery schedule automatically sent via WhatsApp to your daughter:{" "}
                  <strong className="text-[#004532] font-bold">
                    Ananya (+91 98765 43210)
                  </strong>.
                </>
              )}
            </p>

            {/* Coral Crimson Share Button */}
            <button
              type="button"
              id="shareGuardianBtn"
              onClick={handleGuardianShare}
              className="w-full min-h-[56px] bg-secondary-container hover:bg-secondary text-on-secondary-container rounded-xl flex items-center justify-center gap-2 font-bold text-[17px] shadow-md active:scale-95 transition-transform cursor-pointer"
            >
              <span className="material-symbols-outlined text-[26px]">
                share
              </span>
              <span>
                {language === "te"
                  ? "కుమార్తెతో ఆర్డర్ వివరాలు షేర్ చేయండి"
                  : language === "hi"
                  ? "बेटी के साथ ऑर्डर साझा करें"
                  : "SHARE PHARMACY ORDER WITH GUARDIAN"}
              </span>
            </button>

            {sharedToast && (
              <p className="text-primary font-bold text-center text-[14px] animate-bounce">
                {language === "te"
                  ? "✓ వాట్సాప్ ద్వారా అనన్యకు వివరాలు పంపబడ్డాయి!"
                  : language === "hi"
                  ? "✓ व्हाट्सएप पर अनन्या को सूचना भेजी गई!"
                  : "✓ Link shared to Ananya via WhatsApp!"}
              </p>
            )}
          </section>

          {/* Senior Medical Helpline */}
          <section className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/40 flex items-start gap-3">
            <div className="w-13 h-13 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[28px]">
                support_agent
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <h4 className="text-[18px] font-bold text-on-surface leading-snug">
                {language === "te"
                  ? "సీనియర్ ఫార్మసిస్ట్ హెల్ప్‌లైన్"
                  : language === "hi"
                  ? "सीनियर फार्मासिस्ट हेल्पलाइन"
                  : "Senior Pharmacist Helpline"}
              </h4>
              <p className="text-[13px] text-secondary font-bold mb-1">
                {language === "te"
                  ? "24/7 ఉచిత తక్షణ సహాయం"
                  : language === "hi"
                  ? "24/7 मुफ़्त तत्काल सहायता"
                  : "24/7 Free Immediate Support"}
              </p>
              <p className="text-[14px] text-on-surface-variant leading-relaxed font-medium">
                {language === "te"
                  ? "మందుల డోస్ లేదా సమయాలపై సందేహం ఉందా? అపోలో క్లినికల్ ఫార్మసిస్ట్‌తో ఎప్పుడైనా మాట్లాడండి."
                  : language === "hi"
                  ? "खुराक या समय से संबंधित कोई सवाल? अपोलो के फार्मासिस्ट से कभी भी बात करें।"
                  : "Have questions about dosage or timings? Speak to an Apollo clinical pharmacist anytime."}
              </p>
              <div className="mt-2.5">
                <a
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-lg text-[14px] font-bold active:scale-95 transition-transform"
                  href="tel:1800123456"
                >
                  <span className="material-symbols-outlined text-[20px] text-primary">
                    phone_in_talk
                  </span>
                  <span>1800-123-456 (Toll Free)</span>
                </a>
              </div>
            </div>
          </section>

          {/* Pharmacist Voice Interaction Callout */}
          <section className="bg-surface-container rounded-xl p-4 flex flex-col items-center border border-outline-variant/30 shadow-sm mt-2">
            <div className="w-full flex flex-col items-center">
              {/* Coral Crimson Mic Button */}
              <button
                type="button"
                id="floatingVoiceTrigger"
                onClick={handleMicQuestion}
                aria-label="Tap to speak or track"
                aria-pressed={isListening}
                className="w-16 h-16 min-w-[64px] min-h-[64px] rounded-full bg-secondary-container hover:bg-secondary text-on-secondary-container shadow-lg flex items-center justify-center active:scale-95 transition-transform mb-2 relative cursor-pointer"
              >
                {isListening && (
                  <span
                    className="absolute inset-0 rounded-full bg-secondary-container/40 animate-ping"
                    id="voicePulseRing"
                  />
                )}
                <span className="material-symbols-outlined text-[32px] relative z-10 material-symbols-filled">
                  {isListening ? "stop" : "mic"}
                </span>
              </button>
              <span className="text-[16px] text-on-surface text-center font-extrabold tracking-wide uppercase">
                {language === "te"
                  ? "ఫార్మసిస్ట్‌ను అడగండి లేదా ఆర్డర్ ట్రాక్ చేయండి"
                  : language === "hi"
                  ? "फार्मासिस्ट से पूछें या ऑर्डर ट्रैक करें"
                  : "Tap to Ask Pharmacist or Track Order"}
              </span>
              <span
                className={`text-[14px] mt-0.5 font-bold ${
                  voiceQueryStatus ? "text-secondary animate-pulse" : "text-on-surface-variant"
                }`}
                id="voiceStatusHint"
              >
                {voiceQueryStatus
                  ? voiceQueryStatus
                  : language === "te"
                  ? "చెప్పండి: “రాజేష్ ఇప్పుడు ఎక్కడ ఉన్నాడు?”"
                  : language === "hi"
                  ? "बोलें: “राजेश अभी कहाँ हैं?”"
                  : "Say: “Where is Rajesh now?”"}
              </span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
