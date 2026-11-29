import { useState } from "react";
import { TranslationCopy } from "../i18n";
import { LanguageCode } from "../types";

interface VoiceTabViewProps {
  language?: LanguageCode;
  copy: TranslationCopy;
  isListening: boolean;
  isProcessingVoice: boolean;
  micLevel?: number;
  userSpokenText?: string | null;
  liveCaption: string;
  lastAssistantReply: string | null;
  voiceError: string | null;
  onToggleListening: () => void;
  onSubmitVoiceText: (text: string) => void;
  onReadReplyAloud: (text: string) => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
}

export function VoiceTabView({
  language,
  copy,
  isListening,
  isProcessingVoice,
  micLevel = 0,
  userSpokenText = null,
  liveCaption,
  lastAssistantReply,
  voiceError,
  onToggleListening,
  onSubmitVoiceText,
  onReadReplyAloud,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
}: VoiceTabViewProps) {
  const [inputValue, setInputValue] = useState("");
  const currentLang = language || "en";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    onSubmitVoiceText(inputValue.trim());
    setInputValue("");
  };

  const isReplySpeaking = isSpeaking && speakingKey === "assistant-reply";

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-64">
      <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-md space-y-5 text-center">
        <div className="flex items-center justify-center gap-2">
          <span
            className={`w-3.5 h-3.5 rounded-full ${
              isListening
                ? "bg-secondary-container animate-ping"
                : "bg-primary"
            }`}
          />
          <h1 className="text-[24px] font-bold text-on-surface">
            {isProcessingVoice
              ? currentLang === "te"
                ? "మీ మాటలను అర్థం చేసుకుంటున్నాం..."
                : currentLang === "hi"
                ? "आपकी बात समझ रहे हैं..."
                : "Understanding your voice..."
              : isListening
              ? currentLang === "te"
                ? "● రికార్డింగ్ జరుగుతోంది... (ఆపడానికి నొక్కండి)"
                : currentLang === "hi"
                ? "● आवाज़ रिकॉर्ड हो रही है... (रोकने के लिए दबाएँ)"
                : "● Recording... Tap mic again to finish"
              : copy.tapToSpeakAnytime}
          </h1>
        </div>

        {/* Interactive Mic Orb: Tap 1 to record, Tap 2 to stop & process */}
        <div className="relative flex flex-col items-center justify-center py-4 space-y-3">
          <div className="relative flex items-center justify-center">
            {isListening && (
              <>
                <div className="absolute w-36 h-36 rounded-full bg-secondary-fixed opacity-70 animate-ping" />
                <div className="absolute w-28 h-28 rounded-full bg-secondary-fixed-dim opacity-90 animate-pulse" />
              </>
            )}
            <button
              type="button"
              onClick={onToggleListening}
              aria-label={
                isListening ? "Stop recording voice" : "Start recording voice"
              }
              className={`relative w-24 h-24 rounded-full text-on-secondary shadow-[0_8px_24px_rgba(224,41,40,0.45)] flex items-center justify-center active:scale-90 transition-transform ${
                isListening
                  ? "bg-secondary ring-4 ring-secondary-fixed scale-105"
                  : "bg-secondary-container hover:bg-secondary"
              }`}
            >
              <span className="material-symbols-outlined text-5xl material-symbols-filled">
                {isListening ? "stop" : "mic"}
              </span>
            </button>
          </div>

          <p className="text-[17px] font-semibold text-on-surface-variant max-w-sm">
            {isListening
              ? currentLang === "te"
                ? "మీరు మాట్లాడిన తర్వాత మైక్ బటన్ మళ్ళీ నొక్కండి"
                : currentLang === "hi"
                ? "बोलने के बाद माइक बटन दोबारा दबाएँ"
                : "Recording your voice... Tap mic again when finished speaking."
              : currentLang === "te"
              ? "ఎక్కడికి వెళ్ళాలో మాట్లాడండి. మాట్లాడిన తర్వాత మైక్ మళ్ళీ నొక్కండి."
              : currentLang === "hi"
              ? "बताएँ आप कहाँ जाना चाहते हैं। बोलने के बाद माइक दोबारा दबाएँ।"
              : "Speak your ride destination clearly. Tap mic again when finished."}
          </p>
        </div>

        {/* Live Waveform & Transcript */}
        <div className="bg-surface-container-low rounded-xl p-4 space-y-3">
          <div
            className="flex items-center justify-center space-x-2 h-9"
            aria-hidden="true"
          >
            {[0.6, 1.0, 1.2, 0.8, 1.1, 0.7].map((mult, idx) => {
              const barHeightPx = isListening
                ? Math.max(10, Math.round(12 + micLevel * 28 * mult))
                : isProcessingVoice
                ? 24
                : 12;
              return (
                <span
                  key={idx}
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
          <p className="text-[20px] font-bold text-primary">{liveCaption}</p>
        </div>

        {/* Assistant Reply Card with Toggle Speech Button */}
        {lastAssistantReply && (
          <div className="bg-primary-fixed/50 border border-primary/20 rounded-xl p-4 text-left flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="text-xs font-bold text-primary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm">smart_toy</span>
                <span>RideGo Assistant</span>
              </div>
              <p className="text-[18px] font-semibold text-on-surface leading-snug">
                {lastAssistantReply}
              </p>
            </div>
            {/* Tap once to speak, tap again to stop */}
            <button
              type="button"
              onClick={() => {
                if (onToggleSpeech) {
                  onToggleSpeech(lastAssistantReply, "assistant-reply");
                } else {
                  onReadReplyAloud(lastAssistantReply);
                }
              }}
              aria-label={
                isReplySpeaking
                  ? "Stop speaking assistant reply"
                  : "Play assistant voice reply"
              }
              className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-all ${
                isReplySpeaking
                  ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
                  : "bg-primary text-on-primary hover:bg-primary-container"
              }`}
            >
              <span className="material-symbols-outlined text-2xl material-symbols-filled">
                {isReplySpeaking ? "stop" : "volume_up"}
              </span>
            </button>
          </div>
        )}

        {voiceError && (
          <div
            role="status"
            className="bg-primary-fixed/40 border border-primary/20 text-on-surface rounded-xl p-3.5 text-[15px] font-semibold flex flex-col sm:flex-row items-center justify-between gap-2.5 shadow-sm text-left"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-xl shrink-0 material-symbols-filled">
                info
              </span>
              <span>{voiceError}</span>
            </div>
            <button
              type="button"
              onClick={onToggleListening}
              className="px-3.5 py-1.5 bg-secondary-container text-on-secondary rounded-lg text-sm font-bold shadow-sm hover:bg-secondary active:scale-95 transition-all shrink-0"
            >
              {currentLang === "te"
                ? "మళ్ళీ మైక్ నొక్కండి"
                : currentLang === "hi"
                ? "फिर बोलें"
                : "Try Mic"}
            </button>
          </div>
        )}

        {/* Keyboard fallback */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-2.5 pt-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={copy.typePlaceholder}
            aria-label={copy.typeRequestLabel}
            className="flex-1 min-h-[52px] px-4 rounded-xl bg-surface-container-low border border-outline-variant text-[17px] font-medium text-on-surface focus:outline-2 focus:outline-primary"
          />
          <button
            type="submit"
            disabled={isProcessingVoice || !inputValue.trim()}
            className="min-h-[52px] px-6 rounded-xl bg-primary text-on-primary text-[17px] font-bold disabled:opacity-50 hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            {copy.sendVoiceBtn}
          </button>
        </form>
      </section>

      {/* Quick Spoken Prompts with Listen / Speak Toggle */}
      <section className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm space-y-3">
        <h2 className="text-[19px] font-bold text-on-surface">
          {copy.quickCommandsLabel}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {copy.quickCommands.map((cmd) => {
            const cmdKey = `cmd-${cmd}`;
            const isCmdSpeaking = isSpeaking && speakingKey === cmdKey;
            return (
              <div
                key={cmd}
                className="rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-center justify-between overflow-hidden shadow-sm hover:bg-surface-container transition-colors"
              >
                <button
                  type="button"
                  disabled={isProcessingVoice}
                  onClick={() => onSubmitVoiceText(cmd)}
                  className="flex-1 px-4 py-3 text-left text-[16px] font-bold text-primary leading-snug"
                >
                  “{cmd}”
                </button>
                {/* Speaker button on quick prompt: tap to speak, tap again to stop */}
                <button
                  type="button"
                  onClick={() => onToggleSpeech?.(cmd, cmdKey)}
                  aria-label={`Listen: ${cmd}`}
                  className={`w-12 h-12 flex items-center justify-center border-l border-outline-variant/40 transition-all ${
                    isCmdSpeaking
                      ? "bg-secondary text-on-secondary ring-1 ring-secondary animate-pulse"
                      : "text-primary hover:bg-surface-container-high"
                  }`}
                >
                  <span className="material-symbols-outlined text-xl material-symbols-filled">
                    {isCmdSpeaking ? "stop" : "volume_up"}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
