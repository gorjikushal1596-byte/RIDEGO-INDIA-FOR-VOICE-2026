import { useState, useEffect } from "react";
import { ActiveMealOrder, LanguageCode } from "../types";
import { TranslationCopy } from "../i18n";
import { ImageWithFallback } from "./ImageWithFallback";
import { RIDEGO_IMAGES } from "../data/rideData";

interface LiveMealTrackerViewProps {
  order: ActiveMealOrder;
  language: LanguageCode;
  copy: TranslationCopy;
  onLanguageChange: (lang: LanguageCode) => void;
  onBack: () => void;
  onShareFamily: () => void;
  onCompleteDelivery: () => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
}

export function LiveMealTrackerView({
  order,
  language,
  copy: _copy,
  onLanguageChange,
  onBack,
  onShareFamily,
  onCompleteDelivery,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
}: LiveMealTrackerViewProps) {
  const [shareToast, setShareToast] = useState(false);
  const meal = order.meal;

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

  const spokenUpdateText =
    language === "te"
      ? `మీ ${mealName} ${mealRest} వద్ద తాజాగా తయారవుతోంది. డెలివరీ ఏజెంట్ సురేశ్ గారు ${order.etaMinutes} నిమిషాల్లో మీ ఇంటికి చేరుకుంటారు.`
      : language === "hi"
        ? `आपका ${mealName} ${mealRest} में ताज़ा तैयार हो रहा है। डिलीवरी पार्टनर सुरेश जी ${order.etaMinutes} मिनट में आपके घर पहुँचेंगे।`
        : `Your ${meal.nameEn} is being prepared fresh at ${meal.restaurantEn}. Arriving in ${order.etaMinutes} minutes.`;

  // Auto-speak arrival update on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      onToggleSpeech?.(spokenUpdateText, "meal-tracker-announcement");
    }, 450);
    return () => clearTimeout(timer);
  }, [language, order.id]);

  const isAnnouncementSpeaking =
    isSpeaking && speakingKey === "meal-tracker-announcement";

  const handleToggleAnnouncement = () => {
    onToggleSpeech?.(spokenUpdateText, "meal-tracker-announcement");
  };

  const handleNativeShare = () => {
    const shareText =
      language === "te"
        ? `నమస్కారం! తాతయ్య గారి కోసం ${mealRest} నుండి ${mealName} ఆర్డర్ చేయబడింది. డెలివరీ ఏజెంట్ సురేశ్ గారు ${order.etaMinutes} నిమిషాల్లో వస్తున్నారు.`
        : language === "hi"
          ? `नमस्ते! दादाजी के लिए ${mealRest} से ${mealName} ऑर्डर किया गया है। डिलीवरी एजेंट सुरेश जी ${order.etaMinutes} मिनट में पहुँच रहे हैं।`
          : `Hello! Food order placed for Dadaji from ${mealRest}: ${meal.nameEn}. Delivery partner Suresh M. arrives in ${order.etaMinutes} mins.`;

    if (navigator.share) {
      navigator
        .share({
          title: "Senior Meal Delivery Update",
          text: shareText,
          url: window.location.href,
        })
        .catch(() => { });
    } else {
      const waUrl = `https://api.whatsapp.com/send?phone=${order.guardianPhone.replace(
        /[^0-9]/g,
        ""
      )}&text=${encodeURIComponent(shareText)}`;
      window.open(waUrl, "_blank");
    }

    onShareFamily();
    setShareToast(true);
    setTimeout(() => setShareToast(false), 4000);
  };

  const langButtons: { code: LanguageCode; label: string; aria: string }[] = [
    { code: "en", label: "EN", aria: "English" },
    { code: "te", label: "తె", aria: "Telugu" },
    { code: "hi", label: "हिं", aria: "Hindi" },
  ];

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased flex flex-col min-h-screen">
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
                  ? "లైవ్ డెలివరీ ట్రాకింగ్"
                  : language === "hi"
                  ? "लाइव डिलीवरी ट्रैकिंग"
                  : "Live Delivery Tracking"}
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
          {/* Top Audio & Confirmation Announcement Banner */}
          <section className="bg-[#065F46] text-surface-container-lowest rounded-xl p-5 shadow-md flex flex-col space-y-3 border-2 border-[#043e2e]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  className="material-symbols-outlined text-[32px] text-surface-container-lowest material-symbols-filled"
                >
                  check_circle
                </span>
                <h2 className="text-[22px] sm:text-[24px] text-surface-container-lowest font-bold">
                  {language === "te"
                    ? "భోజనం ఆర్డర్ ఖరారైంది!"
                    : language === "hi"
                      ? "भोजन ऑर्डर हो गया!"
                      : "Food Order Placed!"}
                </h2>
              </div>
              <span className="bg-surface-container-lowest/20 px-3 py-1 rounded-full text-[14px] font-bold text-surface-container-lowest">
                #{order.orderNumber}
              </span>
            </div>

            {/* Audio Announcement Box */}
            <div
              className="bg-black/25 rounded-lg p-3.5 flex items-start gap-3 border border-surface-container-lowest/15"
              id="audioAnnouncement"
            >
              <button
                type="button"
                aria-label="Replay announcement aloud"
                onClick={handleToggleAnnouncement}
                className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm active:scale-95 transition-transform cursor-pointer ${isAnnouncementSpeaking
                  ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                  : "bg-surface-container-lowest text-[#065F46] hover:bg-surface-container-high"
                  }`}
              >
                <span
                  className="material-symbols-outlined text-[28px] material-symbols-filled"
                  id="speakerIcon"
                >
                  {isAnnouncementSpeaking ? "stop" : "volume_up"}
                </span>
              </button>
              <div className="flex flex-col min-w-0">
                <span className="text-[13px] uppercase tracking-wide text-surface-container-lowest/90 font-bold">
                  {language === "te"
                    ? "వాయిస్ అప్‌డేట్ (వినండి):"
                    : language === "hi"
                      ? "वॉइस अपडेट (सुनें):"
                      : "Spoken Voice Update"}
                </span>
                <p className="text-[16px] text-surface-container-lowest font-medium leading-snug mt-0.5">
                  “{spokenUpdateText}”
                </p>
              </div>
            </div>
          </section>

          {/* Live Progress Strip */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-2 border border-outline-variant/40">
            <div className="flex items-center justify-between">
              <span className="text-primary font-bold text-[16px] flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-primary animate-ping" />
                {language === "te"
                  ? "వంటశాలలో తాజా భోజనం తయారవుతోంది"
                  : language === "hi"
                    ? "रसोई में ताज़ा भोजन तैयार हो रहा है"
                    : "Fresh Meal Being Cooked"}
              </span>
              <span className="text-on-surface-variant text-[14px] font-bold">
                {language === "te"
                  ? "దశ 2 / 4"
                  : language === "hi"
                    ? "चरण 2 / 4"
                    : "Step 2 of 4"}
              </span>
            </div>

            <div className="w-full bg-surface-container-highest rounded-full h-3.5 overflow-hidden flex">
              <div className="bg-[#065F46] h-full w-1/2 rounded-full transition-all duration-500" />
            </div>

            <div className="flex justify-between text-[13px] text-on-surface-variant font-bold pt-0.5">
              <span className="text-[#065F46]">
                {language === "te" ? "ఖరారైంది" : language === "hi" ? "स्वीकृत" : "Confirmed"}
              </span>
              <span className="text-[#065F46]">
                {language === "te" ? "వంటశాల" : language === "hi" ? "रसोई" : "Kitchen"}
              </span>
              <span>
                {language === "te" ? "దారిలో" : language === "hi" ? "रास्ते में" : "On Way"}
              </span>
              <span>
                {language === "te" ? "ఇంటి వద్ద" : language === "hi" ? "द्वार पर" : "At Door"}
              </span>
            </div>
          </div>

          {/* Order Details Summary Pill */}
          <div className="bg-surface-container-high text-on-surface rounded-xl p-3 px-4 shadow-sm flex items-center justify-between gap-2 border border-outline-variant/30">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="material-symbols-outlined text-primary text-[28px] shrink-0 material-symbols-filled"
              >
                restaurant
              </span>
              <p className="font-bold truncate text-[16px] text-on-surface">
                1× {mealName} ({meal.tagsEn[0] || "Mild Spice"})
              </p>
            </div>
            <span className="text-[#065F46] font-extrabold text-[15px] shrink-0 bg-surface-container-lowest px-2.5 py-1 rounded-lg shadow-xs">
              {language === "te"
                ? `చెల్లించారు ₹${meal.priceInr}`
                : language === "hi"
                  ? `भुगतान ₹${meal.priceInr}`
                  : `Paid ₹${meal.priceInr}`}
            </span>
          </div>

          {/* Delivery Agent & Restaurant Status Card */}
          <section className="bg-surface-container-lowest rounded-xl p-5 shadow-md flex flex-col space-y-4 border-2 border-[#431407]">
            {/* ETA Banner */}
            <div className="bg-surface-container-high rounded-xl p-3.5 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[30px]">
                  schedule
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-[20px] text-on-surface font-extrabold leading-tight">
                  {language === "te"
                    ? `${order.etaMinutes} నిమిషాల్లో రాక`
                    : language === "hi"
                      ? `${order.etaMinutes} मिनट में पहुँच`
                      : `Arriving in ${order.etaMinutes} mins`}
                </p>
                <p className="text-[15px] text-primary font-bold truncate">
                  {language === "te"
                    ? `దారిలో ఉంది • ${mealRest}`
                    : language === "hi"
                      ? `रास्ते में • ${mealRest}`
                      : `On the way • ${meal.restaurantEn}`}
                </p>
              </div>
            </div>

            {/* Agent Profile Details */}
            <div className="flex items-start gap-4 pt-1">
              <div className="relative shrink-0">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-variant shadow-inner">
                  <ImageWithFallback
                    src={order.driverPhotoUrl}
                    alt={order.driverName}
                    className="w-full h-full object-cover"
                    fallbackIcon="person"
                    fallbackClassName="w-full h-full bg-surface-variant text-primary flex items-center justify-center"
                  />
                </div>
                <span className="absolute -bottom-1.5 -right-1.5 bg-[#065F46] text-surface-container-lowest w-7 h-7 rounded-full flex items-center justify-center shadow-sm">
                  <span className="material-symbols-outlined text-[18px]">
                    verified
                  </span>
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-[20px] text-on-surface font-bold truncate">
                  {order.driverName}
                </h3>
                <p className="text-[14px] text-on-surface-variant leading-tight">
                  {language === "te"
                    ? "జొమాటో & స్విగ్గీ ధృవీకరించిన భాగస్వామి"
                    : language === "hi"
                      ? "ज़ोमैटो व स्विगी सत्यापित पार्टनर"
                      : "Zomato & Swiggy Verified Partner"}
                </p>
                <div className="inline-flex items-center gap-1.5 bg-[#e8f5e9] text-[#065F46] px-2.5 py-1 rounded-lg mt-1.5 text-[14px]">
                  <span
                    className="material-symbols-outlined text-[18px] material-symbols-filled"
                  >
                    star
                  </span>
                  <span className="font-bold">{order.driverRating}</span>
                  <span className="text-[12px] text-on-surface-variant font-medium">
                    • {language === "te"
                      ? "సీనియర్ కేర్ సర్టిఫైడ్"
                      : language === "hi"
                        ? "सीनियर केयर प्रमाणित"
                        : "Senior Care Certified"}
                  </span>
                </div>
              </div>
            </div>

            {/* Instructions Given to Driver */}
            <div className="bg-surface-container-low rounded-xl p-3 flex items-start gap-2.5 border border-outline-variant/30">
              <span
                className="material-symbols-outlined text-secondary text-[24px] shrink-0 mt-0.5 material-symbols-filled"
              >
                notifications_active
              </span>
              <div>
                <span className="text-[14px] text-on-surface font-bold">
                  {language === "te"
                    ? "డ్రైవర్‌కు ఇచ్చిన సూచన:"
                    : language === "hi"
                      ? "ड्राइवर को दिया निर्देश:"
                      : "Delivery Driver Note:"}
                </span>
                <p className="text-[15px] text-on-surface-variant font-semibold">
                  {language === "te"
                    ? "“దయచేసి రెండుసార్లు కాలింగ్ బెల్ కొట్టి గట్టిగా మాట్లాడండి.”"
                    : language === "hi"
                      ? "“कृपया दो बार घंटी बजाएँ और ज़ोर से बोलें।”"
                      : "“Please ring bell twice & speak loudly.”"}
                </p>
              </div>
            </div>

            {/* Call Driver Button */}
            <a
              aria-label={`Call Delivery Agent ${order.driverName} on Phone`}
              className="w-full h-14 bg-inverse-surface hover:bg-inverse-surface/90 text-inverse-on-surface rounded-xl font-bold text-[18px] flex items-center justify-center gap-2 shadow-md active:translate-y-0.5 transition-all"
              href={`tel:${order.driverPhone}`}
            >
              <span className="material-symbols-outlined text-[26px]">
                call
              </span>
              <span>
                {language === "te"
                  ? `డ్రైవర్‌కి కాల్ చేయండి (${order.driverName.split(" ")[0]})`
                  : language === "hi"
                    ? `डिलीवरी पार्टनर को कॉल करें (${order.driverName.split(" ")[0]})`
                    : `Call Delivery Agent (${order.driverName.split(" ")[0]})`}
              </span>
            </a>
          </section>

          {/* Guardian Protection & Family Sharing Module */}
          <section className="bg-[#e6f4ea] text-on-surface rounded-xl p-5 shadow-md flex flex-col space-y-3.5 border-2 border-[#065F46]/30">
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[#065F46] text-[32px] material-symbols-filled"
              >
                shield_person
              </span>
              <h3 className="text-[20px] text-[#065F46] font-extrabold leading-tight">
                {language === "te"
                  ? "గార్డియన్ ఫుడ్ అలర్ట్ యాక్టివ్"
                  : language === "hi"
                    ? "गार्डियन फ़ूड अलर्ट सक्रिय"
                    : "Guardian Food Alert Active"}
              </h3>
            </div>
            <p className="text-[16px] text-on-surface leading-snug font-medium">
              {language === "te" ? (
                <>
                  డెలివరీ ట్రాకింగ్ సమాచారం మీ కుటుంబ సభ్యులకు ఆటోమేటిక్‌గా పంపబడింది:{" "}
                  <strong className="font-bold text-[#065F46]">
                    {order.guardianName} ({order.guardianPhone})
                  </strong>.
                </>
              ) : language === "hi" ? (
                <>
                  डिलीवरी ट्रैकिंग सूचना आपके परिवार के सदस्य को भेज दी गई है:{" "}
                  <strong className="font-bold text-[#065F46]">
                    {order.guardianName} ({order.guardianPhone})
                  </strong>.
                </>
              ) : (
                <>
                  Delivery tracking and arrival notification automatically sent to your family member:{" "}
                  <strong className="font-bold text-[#065F46]">
                    {order.guardianName} ({order.guardianPhone})
                  </strong>.
                </>
              )}
            </p>

            {/* Share Delivery Action Button */}
            <button
              type="button"
              aria-label="Share current delivery location with family on WhatsApp or SMS"
              onClick={handleNativeShare}
              className="w-full h-[58px] bg-tertiary-container hover:bg-tertiary-container/90 text-on-tertiary rounded-xl font-bold text-[18px] flex items-center justify-center gap-2 shadow-md active:translate-y-0.5 transition-all cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-[28px] material-symbols-filled"
              >
                share
              </span>
              <span>
                {language === "te"
                  ? "కుటుంబంతో డెలివరీ షేర్ చేయండి"
                  : language === "hi"
                    ? "परिवार के साथ साझा करें"
                    : "SHARE DELIVERY WITH FAMILY"}
              </span>
            </button>

            {shareToast && (
              <p className="text-[#065F46] font-bold text-center text-[15px] animate-bounce">
                {language === "te"
                  ? "✓ కుటుంబ సభ్యులకు మెసేజ్ షేర్ చేయబడింది!"
                  : language === "hi"
                    ? "✓ परिवार के सदस्य को संदेश भेजा गया!"
                    : "✓ Delivery update shared with family member!"}
              </p>
            )}
          </section>

          {/* Senior Care 24/7 Helpline Pill */}
          <div className="pt-2 flex flex-col items-center space-y-2">
            <a
              aria-label="Call 24/7 Senior Care Food Helpline"
              className="w-full bg-surface-container-lowest hover:bg-surface-container text-primary rounded-full py-3.5 px-4 flex items-center justify-center gap-2 shadow-sm active:scale-98 transition-all border border-primary/20"
              href="tel:18002008888"
            >
              <span className="material-symbols-outlined text-primary text-[26px]">
                support_agent
              </span>
              <span className="text-[17px] font-bold text-center">
                {language === "te"
                  ? "సీనియర్ కేర్ హెల్ప్‌లైన్ (24/7 సహాయం)"
                  : language === "hi"
                    ? "सीनियर केयर हेल्पलाइन (24/7 सहायता)"
                    : "Senior Care Helpline (24/7 Support)"}
              </span>
            </a>
            <p className="text-[14px] text-on-surface-variant text-center font-medium">
              {language === "te"
                ? "ఏదైనా సందేహం ఉంటే పై ఫోన్ నంబర్‌కు కాల్ చేయండి లేదా మైక్ ద్వారా అడగండి."
                : language === "hi"
                  ? "कोई भी सवाल पूछने के लिए ऊपर दिए नंबर पर कॉल करें या माइक से बोलें।"
                  : "Speak any question or tap the phone icon anytime for human support."}
            </p>
          </div>

          {/* Return / Finish Order Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={onCompleteDelivery}
              className="w-full min-h-[54px] rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-bold text-[17px] flex items-center justify-center gap-2 shadow-sm active:translate-y-0.5 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[24px]">
                check
              </span>
              <span>
                {language === "te"
                  ? "భోజనం అందింది / హోమ్‌కి వెళ్ళండి"
                  : language === "hi"
                    ? "भोजन प्राप्त हुआ / होम पर जाएँ"
                    : "Food Delivered / Return to Home"}
              </span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
