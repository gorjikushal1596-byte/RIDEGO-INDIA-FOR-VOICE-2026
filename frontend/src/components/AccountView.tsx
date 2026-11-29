import { LanguageCode, UserPreferences } from "../types";
import { RIDEGO_IMAGES } from "../data/rideData";
import { TranslationCopy } from "../i18n";
import { ImageWithFallback } from "./ImageWithFallback";

interface AccountViewProps {
  copy: TranslationCopy;
  language: LanguageCode;
  preferences: UserPreferences;
  onLanguageChange: (lang: LanguageCode) => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onTestVoice: () => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
}

export function AccountView({
  copy,
  language,
  preferences,
  onLanguageChange,
  onUpdatePreferences,
  onTestVoice,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
}: AccountViewProps) {
  const isTestVoiceSpeaking = isSpeaking && speakingKey === "test-voice";

  const handleTestVoiceClick = () => {
    if (onToggleSpeech) {
      const sample =
        language === "te"
          ? "నమస్కారం, ఇది RideGo వాయిస్ సహాయం. మీ ప్రయాణం సురక్షితంగా ఉంటుంది."
          : language === "hi"
          ? "नमस्ते, यह RideGo आवाज़ सेवा है। आपकी यात्रा सुरक्षित और सुखद होगी।"
          : "Hello, this is RideGo senior travel assistance. Your ride will be safe and comfortable.";
      onToggleSpeech(sample, "test-voice");
    } else {
      onTestVoice();
    }
  };
  const languages: { code: LanguageCode; label: string; native: string }[] = [
    { code: "en", label: "English", native: "English" },
    { code: "te", label: "Telugu", native: "తెలుగు" },
    { code: "hi", label: "Hindi", native: "हिन्दी" },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-64">
      <h1 className="text-[26px] font-bold text-on-surface">
        {copy.accountTitle}
      </h1>

      {/* Profile Header Card */}
      <section className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm flex items-center gap-4">
        <ImageWithFallback
          src={RIDEGO_IMAGES.dadajiPortrait}
          alt="Raghavendra Rao"
          className="w-18 h-18 rounded-full object-cover shrink-0 ring-2 ring-primary-fixed"
          fallbackIcon="person"
          fallbackClassName="w-18 h-18 rounded-full bg-surface-container text-primary shrink-0"
        />
        <div className="min-w-0">
          <h2 className="text-[22px] font-bold text-on-surface truncate">
            Raghavendra Rao (Dadaji)
          </h2>
          <p className="text-base text-on-surface-variant font-medium tabular-nums">
            +91 98490 00172 · Banjara Hills, Hyderabad
          </p>
          <p className="text-sm font-bold text-tertiary-container mt-0.5">
            Senior Care Verified Account · Family Guard Active
          </p>
        </div>
      </section>

      {/* Language Selection */}
      <section className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm space-y-3">
        <h2 className="text-[20px] font-bold text-on-surface">
          {copy.languageTitle}
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {languages.map((lang) => {
            const active = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onLanguageChange(lang.code)}
                className={`min-h-[60px] px-3 py-2 rounded-xl border-2 flex flex-col items-center justify-center transition-colors ${
                  active
                    ? "bg-primary text-on-primary border-primary"
                    : "bg-surface-container-low text-on-surface border-transparent hover:bg-surface-container"
                }`}
              >
                <span className="text-[19px] font-bold">{lang.native}</span>
                <span
                  className={`text-xs font-semibold ${
                    active ? "text-on-primary-container" : "text-on-surface-variant"
                  }`}
                >
                  {lang.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Accessibility & Voice Comfort */}
      <section className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[20px] font-bold text-on-surface">
            {copy.accessibilityTitle}
          </h2>
          <button
            type="button"
            onClick={handleTestVoiceClick}
            aria-label={isTestVoiceSpeaking ? "Stop test voice speech" : "Test voice volume and speed"}
            className={`min-h-[44px] px-4 rounded-xl font-bold text-sm flex items-center gap-1.5 transition-all ${
              isTestVoiceSpeaking
                ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                : "bg-surface-container text-primary hover:bg-primary-fixed"
            }`}
          >
            <span className="material-symbols-outlined text-lg material-symbols-filled">
              {isTestVoiceSpeaking ? "stop" : "volume_up"}
            </span>
            <span>{isTestVoiceSpeaking ? "Stop Voice" : "Test Voice"}</span>
          </button>
        </div>

        {/* Speaker Volume */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="speaker-volume-slider"
              className="text-[17px] font-bold text-on-surface"
            >
              {copy.speakerVolume}
            </label>
            <span className="text-[18px] font-extrabold text-primary tabular-nums">
              {preferences.speakerVolume}%
            </span>
          </div>
          <input
            id="speaker-volume-slider"
            type="range"
            min={0}
            max={100}
            step={10}
            value={preferences.speakerVolume}
            onChange={(e) =>
              onUpdatePreferences({ speakerVolume: Number(e.target.value) })
            }
            className="w-full h-3 accent-primary cursor-pointer"
          />
        </div>

        {/* Voice Speed */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div>
            <div className="text-[17px] font-bold text-on-surface">
              Voice Readout Speed
            </div>
            <div className="text-sm text-on-surface-variant">
              Slow speed speaks calmly and pauses between words
            </div>
          </div>
          <div className="flex items-center gap-1.5 p-1 bg-surface-container-low rounded-xl">
            <button
              type="button"
              onClick={() => onUpdatePreferences({ voiceSpeed: "slow" })}
              className={`min-h-[44px] px-4 rounded-lg text-sm font-bold transition-colors ${
                preferences.voiceSpeed === "slow"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant"
              }`}
            >
              Slow & Clear
            </button>
            <button
              type="button"
              onClick={() => onUpdatePreferences({ voiceSpeed: "normal" })}
              className={`min-h-[44px] px-4 rounded-lg text-sm font-bold transition-colors ${
                preferences.voiceSpeed === "normal"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant"
              }`}
            >
              Normal
            </button>
          </div>
        </div>

        {/* Auto-Listening Toggle */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-outline-variant/30">
          <div>
            <div className="text-[17px] font-bold text-on-surface">
              {copy.autoListening}
            </div>
            <div className="text-sm text-on-surface-variant">
              Show active listening prompt when opening Speak tab
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.autoListen}
            onClick={() =>
              onUpdatePreferences({ autoListen: !preferences.autoListen })
            }
            className={`min-h-[44px] min-w-[72px] px-4 rounded-full font-bold text-sm transition-colors ${
              preferences.autoListen
                ? "bg-tertiary-container text-on-tertiary"
                : "bg-surface-container text-on-surface-variant"
            }`}
          >
            {preferences.autoListen ? "ON" : "OFF"}
          </button>
        </div>

        {/* Extra Large Text Toggle */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-outline-variant/30">
          <div>
            <div className="text-[17px] font-bold text-on-surface">
              Extra-Large Greeting Text
            </div>
            <div className="text-sm text-on-surface-variant">
              Increases headline size for easier reading
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.largeText}
            onClick={() =>
              onUpdatePreferences({ largeText: !preferences.largeText })
            }
            className={`min-h-[44px] min-w-[72px] px-4 rounded-full font-bold text-sm transition-colors ${
              preferences.largeText
                ? "bg-tertiary-container text-on-tertiary"
                : "bg-surface-container text-on-surface-variant"
            }`}
          >
            {preferences.largeText ? "ON" : "OFF"}
          </button>
        </div>
      </section>

      {/* Payment Preference */}
      <section className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm space-y-3">
        <h2 className="text-[20px] font-bold text-on-surface">
          {copy.paymentTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(["Family UPI Auto-Pay", "Cash to Driver"] as const).map((method) => {
            const active = preferences.paymentMethod === method;
            return (
              <button
                key={method}
                type="button"
                onClick={() => onUpdatePreferences({ paymentMethod: method })}
                className={`min-h-[60px] p-4 rounded-xl border-2 text-left flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? "bg-primary-fixed/50 border-primary text-primary"
                    : "bg-surface-container-low border-transparent text-on-surface"
                }`}
              >
                <span className="text-[17px] font-bold">{method}</span>
                {active && (
                  <span className="material-symbols-outlined text-primary material-symbols-filled">
                    check_circle
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
