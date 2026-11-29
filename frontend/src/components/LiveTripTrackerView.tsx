import { useState } from "react";
import { ActiveRide, LanguageCode, TabId } from "../types";
import { RIDEGO_IMAGES } from "../data/rideData";
import { TranslationCopy } from "../i18n";
import { ImageWithFallback } from "./ImageWithFallback";

interface LiveTripTrackerViewProps {
  ride: ActiveRide;
  language: LanguageCode;
  copy: TranslationCopy;
  onLanguageChange: (lang: LanguageCode) => void;
  onNavigateProfile: (tab: TabId) => void;
  onBack: () => void;
  onReplayAnnouncement: (message: string) => void;
  onShareGuardian: () => void;
  onEmergencyHelp: () => void;
  onCompleteRide: () => void;
  onCancelRide: () => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
}

export function LiveTripTrackerView({
  ride,
  language,
  copy,
  onLanguageChange,
  onNavigateProfile,
  onBack,
  onReplayAnnouncement,
  onShareGuardian,
  onEmergencyHelp,
  onCompleteRide,
  onCancelRide,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
}: LiveTripTrackerViewProps) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmEmergency, setConfirmEmergency] = useState(false);

  const langButtons: { code: LanguageCode; label: string; aria: string }[] = [
    { code: "en", label: "EN", aria: "English" },
    { code: "te", label: "తె", aria: "Telugu" },
    { code: "hi", label: "हिं", aria: "Hindi" },
  ];

  const spacedOtp = ride.otp.split("").join(" ");
  const localizedVehicle =
    language === "te"
      ? ride.vehicleType === "Auto"
        ? "ఆటో"
        : ride.vehicleType === "Prime Sedan"
        ? "ప్రైమ్ సెడాన్"
        : "మినీ ఏసీ క్యాబ్"
      : language === "hi"
      ? ride.vehicleType === "Auto"
        ? "ऑटो"
        : ride.vehicleType === "Prime Sedan"
        ? "प्राइम सेडान"
        : "मिनी एसी कैब"
      : ride.vehicleType === "Auto"
      ? "auto"
      : ride.vehicleType;

  const announcementText =
    language === "te"
      ? `మీ ${localizedVehicle} దారిలో ఉంది. గమ్యం ${ride.destinationName}, ఛార్జ్ ${ride.fareInr} రూపాయలు. డ్రైవర్ రమేష్ కుమార్ ${ride.etaMinutes} నిమిషాల్లో వస్తారు. OTP ${spacedOtp}.`
      : language === "hi"
      ? `आपकी ${localizedVehicle} रास्ते में है। मंजिल ${ride.destinationName}, किराया ${ride.fareInr} रुपये है। ड्राइवर रमेश कुमार ${ride.etaMinutes} मिनट में आ रहे हैं। OTP ${spacedOtp} है।`
      : `Your ${localizedVehicle} is on the way to ${ride.destinationName}. Fare is ${ride.fareInr} rupees, driver arrives in ${ride.etaMinutes} minutes. OTP is ${spacedOtp}.`;

  const trackerKey = "tracker-announcement";
  const isTrackerSpeaking = isSpeaking && speakingKey === trackerKey;

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  const handlePlayVoiceAnnouncement = () => {
    if (onToggleSpeech) {
      onToggleSpeech(announcementText, trackerKey);
      if (!isTrackerSpeaking) {
        triggerToast(`🔊 Speaking announcement...`);
      }
    } else {
      triggerToast(`🔊 Speaking: '${announcementText}'`);
      onReplayAnnouncement(announcementText);
    }
  };

  const handleCallDriver = () => {
    const callSpeech =
      language === "te"
        ? `మీ డ్రైవర్ ${ride.driverName} గారికి కాల్ కలుపుతున్నాం.`
        : language === "hi"
        ? `आपके ड्राइवर ${ride.driverName} को फोन मिलाया जा रहा है।`
        : `Calling your driver ${ride.driverName} now.`;
    triggerToast(
      `Connecting secure call to Driver ${ride.driverName} (${ride.driverPhone})...`
    );
    if (onToggleSpeech) {
      onToggleSpeech(callSpeech, "call-driver");
    } else {
      onReplayAnnouncement(callSpeech);
    }
  };

  const handleShareTrip = () => {
    onShareGuardian();
    triggerToast("Live Trip GPS link shared to Ananya via SMS & WhatsApp!");
  };

  const vehicleIcon =
    ride.vehicleType === "Auto"
      ? "electric_rickshaw"
      : ride.vehicleType === "Prime Sedan"
      ? "directions_car"
      : "local_taxi";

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
                Live Trip Tracker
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
          {/* Ride Confirmed Emerald Banner */}
          <div
            aria-live="assertive"
            role="status"
            className="w-full bg-tertiary-container rounded-xl p-4 shadow-sm"
          >
            <div className="flex items-center gap-2.5 mb-2">
              <span className="material-symbols-outlined text-tertiary-fixed text-[32px] material-symbols-filled">
                check_circle
              </span>
              <h2 className="text-tertiary-fixed text-[28px] leading-[36px] font-bold tracking-tight">
                Ride Confirmed!
              </h2>
            </div>

            <div className="bg-tertiary/70 rounded-lg p-3 flex items-start gap-3">
              <div className="bg-tertiary-fixed text-on-tertiary-fixed rounded-full p-1.5 flex items-center justify-center shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-[24px]">
                  volume_up
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-tertiary-fixed text-[16px] leading-[24px] font-bold uppercase tracking-wider mb-0.5">
                  Voice Announcement
                </p>
                <p className="text-surface text-[20px] leading-[30px] font-medium leading-snug">
                  “{announcementText}”
                </p>
              </div>
              <button
                type="button"
                aria-label={isTrackerSpeaking ? "Stop audio announcement" : "Replay audio announcement"}
                onClick={handlePlayVoiceAnnouncement}
                className={`min-h-[44px] min-w-[44px] rounded-lg flex items-center justify-center active:scale-95 transition-all shrink-0 ${
                  isTrackerSpeaking
                    ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                    : "bg-tertiary-fixed text-on-tertiary-fixed"
                }`}
              >
                <span className="material-symbols-outlined text-[24px] material-symbols-filled">
                  {isTrackerSpeaking ? "stop" : "volume_up"}
                </span>
              </button>
            </div>
          </div>

          {/* 4-Digit Boarding OTP Card */}
          <div className="w-full bg-surface-container-lowest rounded-2xl p-5 shadow-md flex flex-col items-center text-center">
            <span className="inline-flex items-center gap-1.5 text-on-surface-variant text-[16px] font-bold uppercase tracking-wider mb-2">
              <span className="material-symbols-outlined text-secondary text-[20px] material-symbols-filled">
                lock
              </span>
              Share This OTP With Driver Only
            </span>

            <div className="w-full bg-surface-container-low rounded-xl py-3.5 px-4 mb-2">
              <div className="flex items-center justify-center gap-3 sm:gap-4 tracking-widest text-on-surface text-[30px] leading-[38px] font-extrabold select-all tabular-nums">
                {ride.otp.split("").map((digit, index) => (
                  <span
                    key={index}
                    className="bg-surface-container-lowest text-primary px-3.5 py-1.5 rounded-lg shadow-sm"
                  >
                    {digit}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-on-surface-variant text-[18px] leading-[28px] font-medium flex items-center gap-1 text-center justify-center">
              <span className="material-symbols-outlined text-[20px] text-tertiary-container">
                verified_user
              </span>
              Never share payment PIN or password with anyone
            </p>
          </div>

          {/* Driver & Vehicle Details Card */}
          <div className="w-full bg-surface-container-lowest rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-start gap-4">
              <div className="relative shrink-0">
                <ImageWithFallback
                  src={RIDEGO_IMAGES.driverAvatar}
                  alt={`Driver ${ride.driverName}`}
                  className="w-20 h-20 rounded-2xl object-cover shadow-sm"
                  fallbackIcon="person"
                  fallbackClassName="w-20 h-20 rounded-2xl bg-surface-container text-primary"
                />
                <div className="absolute -bottom-2 -right-1 bg-surface-container-lowest rounded-full px-2 py-0.5 shadow-sm flex items-center gap-0.5 text-secondary-container">
                  <span className="material-symbols-outlined text-[16px] material-symbols-filled">
                    star
                  </span>
                  <span className="text-on-surface text-[16px] font-bold tabular-nums">
                    {ride.driverRating}
                  </span>
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h3 className="text-on-surface text-[24px] leading-[32px] font-bold truncate">
                    {ride.driverName}
                  </h3>
                  <span className="bg-surface-container-high text-primary px-2 py-0.5 rounded-md text-[16px] font-bold whitespace-nowrap shrink-0">
                    Verified
                  </span>
                </div>
                <p className="text-on-surface-variant text-[18px] leading-[28px] font-medium truncate mt-0.5">
                  500+ Senior Rides Completed · ₹{ride.fareInr}
                </p>
                <div className="mt-2 inline-flex items-center gap-2 bg-surface-container-high px-3 py-1 rounded-lg">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    {vehicleIcon}
                  </span>
                  <span className="text-primary text-[18px] font-bold tracking-wide uppercase tabular-nums">
                    {ride.vehiclePlate}
                  </span>
                </div>
              </div>
            </div>

            {/* ETA & Live Track Strip */}
            <div className="w-full bg-surface-container-low rounded-xl p-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px]">
                    timer
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-on-surface text-[22px] font-semibold leading-tight tabular-nums">
                    Arriving in {ride.etaMinutes} mins
                  </p>
                  <p className="text-on-surface-variant text-[18px] font-medium leading-tight tabular-nums">
                    Driver is 0.8 km away
                  </p>
                </div>
              </div>
              <div className="h-8 w-2 bg-surface-container-highest rounded-full shrink-0" />
              <div className="text-right shrink-0">
                <span className="text-tertiary-container text-[18px] font-bold flex items-center justify-end gap-1 whitespace-nowrap">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-tertiary animate-pulse" />
                  Live Track
                </span>
              </div>
            </div>

            {/* Live Map Preview */}
            <div className="w-full h-36 rounded-xl relative overflow-hidden shadow-inner flex items-end justify-between p-3 bg-surface-container">
              <ImageWithFallback
                src={RIDEGO_IMAGES.liveTrackerMap}
                alt="Live trip map in Hyderabad"
                className="absolute inset-0 w-full h-full object-cover"
                fallbackIcon="map"
                fallbackClassName="absolute inset-0 w-full h-full bg-surface-container text-primary"
              />
              <div className="relative z-10 bg-surface-container-lowest/95 backdrop-blur-sm rounded-lg p-2 flex items-center gap-2 max-w-[280px] shadow-sm">
                <span className="material-symbols-outlined text-secondary text-[24px] shrink-0">
                  pin_drop
                </span>
                <p className="text-on-surface text-[16px] font-bold leading-tight truncate">
                  Pick up at: {ride.pickupAddress}
                </p>
              </div>
              <span className="relative z-10 bg-primary-container text-on-primary px-2.5 py-1 rounded-md text-[16px] font-bold shadow-sm shrink-0">
                GPS Active
              </span>
            </div>

            {/* Call Driver CTA */}
            <button
              type="button"
              aria-label={`Call Driver ${ride.driverName}`}
              onClick={handleCallDriver}
              className="w-full min-h-[56px] bg-primary-container text-on-primary rounded-xl px-4 py-3 text-[18px] font-bold flex items-center justify-center gap-2.5 shadow-md active:translate-y-0.5 transition-transform"
            >
              <span className="material-symbols-outlined text-[28px] material-symbols-filled">
                call
              </span>
              <span>Call Driver ({ride.driverName.split(" ")[0]})</span>
            </button>
          </div>

          {/* Guardian Protection Active Card */}
          <div className="w-full bg-surface-container-lowest rounded-2xl p-5 shadow-sm space-y-3.5">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[30px] material-symbols-filled">
                  shield
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-on-surface text-[22px] font-semibold leading-tight">
                  Guardian Protection Active
                </h4>
                <p className="text-on-surface-variant text-[18px] font-medium mt-0.5 leading-snug">
                  Trip details &amp; live location automatically shared with your
                  daughter:
                </p>
                <p className="text-on-surface text-[18px] font-bold mt-1 flex items-center gap-1.5 tabular-nums">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    person
                  </span>
                  Ananya (+91 98765 43210)
                </p>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-xl p-3.5 flex items-center gap-3">
              <span className="material-symbols-outlined text-tertiary-container text-[24px] shrink-0">
                verified
              </span>
              <span className="text-on-surface text-[18px] font-medium leading-tight">
                Automatic WhatsApp notification with real-time map link
                dispatched.
              </span>
            </div>

            <button
              type="button"
              aria-label="Share live trip with guardian"
              onClick={handleShareTrip}
              className="w-full min-h-[60px] bg-secondary-container text-on-secondary rounded-xl px-4 py-3 text-[18px] font-bold flex items-center justify-center gap-3 shadow-md active:translate-y-0.5 transition-transform"
            >
              <span className="material-symbols-outlined text-[28px] material-symbols-filled">
                share_location
              </span>
              <span>SHARE LIVE TRIP WITH GUARDIAN</span>
            </button>
          </div>

          {/* Emergency Assistance */}
          <div className="w-full pt-1 space-y-3">
            {!confirmEmergency ? (
              <button
                type="button"
                aria-label="Emergency Assistance 24/7 Helpline"
                onClick={() => setConfirmEmergency(true)}
                className="w-full min-h-[56px] bg-surface-container-lowest text-secondary rounded-xl px-4 py-3 text-[18px] font-bold flex items-center justify-center gap-2.5 shadow-sm active:bg-secondary-fixed transition-colors"
              >
                <span className="material-symbols-outlined text-[28px] material-symbols-filled">
                  emergency
                </span>
                <span>EMERGENCY ASSISTANCE (24/7 HELPLINE)</span>
              </button>
            ) : (
              <div className="bg-error-container text-on-error-container rounded-2xl p-4 space-y-3 shadow-sm">
                <p className="text-[18px] font-bold">
                  Do you need immediate emergency assistance? We will connect you
                  to our 24/7 senior response team and notify Ananya.
                </p>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmEmergency(false);
                      onEmergencyHelp();
                    }}
                    className="flex-1 min-h-[48px] rounded-xl bg-secondary-container text-on-secondary font-bold text-base"
                  >
                    Yes, Connect Help
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmEmergency(false)}
                    className="min-h-[48px] px-4 rounded-xl bg-surface-container-lowest text-on-surface font-bold text-base"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Complete / Cancel Trip Controls */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onCompleteRide}
                className="flex-1 min-h-[48px] rounded-xl bg-tertiary-container text-on-tertiary font-bold text-base hover:bg-tertiary transition-colors"
              >
                {copy.completeRide}
              </button>
              <button
                type="button"
                onClick={onCancelRide}
                className="min-h-[48px] px-5 rounded-xl bg-surface-container text-on-surface font-bold text-base hover:bg-error-container hover:text-on-error-container transition-colors"
              >
                {copy.cancelRide}
              </button>
            </div>
          </div>

          {/* Toast Feedback Banner */}
          {toastMessage && (
            <div
              role="status"
              className="fixed bottom-6 left-4 right-4 max-w-lg mx-auto bg-inverse-surface text-inverse-on-surface p-4 rounded-xl shadow-2xl flex items-center justify-between gap-3 z-50"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-tertiary-fixed text-[28px] shrink-0">
                  task_alt
                </span>
                <span className="text-[18px] leading-[28px] font-medium">
                  {toastMessage}
                </span>
              </div>
              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() => setToastMessage(null)}
                className="text-inverse-on-surface p-1.5 rounded-lg min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
