import { LanguageCode } from "../types";

export type SpeechListener = (isSpeaking: boolean, key: string | null) => void;

let speechListeners: SpeechListener[] = [];
let activeSpeakingKey: string | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;

/** Retains utterance in memory to avoid Chromium GC cancellation */
export function getActiveUtterance(): SpeechSynthesisUtterance | null {
  return activeUtterance;
}

export function subscribeSpeech(listener: SpeechListener): () => void {
  speechListeners.push(listener);
  // Send initial state immediately
  listener(isSpeakingNow(), activeSpeakingKey);
  return () => {
    speechListeners = speechListeners.filter((l) => l !== listener);
  };
}

function notifySpeechListeners(isSpeaking: boolean, key: string | null): void {
  activeSpeakingKey = isSpeaking ? key : null;
  speechListeners.forEach((fn) => {
    try {
      fn(isSpeaking, activeSpeakingKey);
    } catch {
      // Ignore listener error
    }
  });
}

export function isSpeakingNow(): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  return window.speechSynthesis.speaking;
}

export function getActiveSpeakingKey(): string | null {
  return activeSpeakingKey;
}

export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
  activeUtterance = null;
  notifySpeechListeners(false, null);
}

/**
 * Lightweight Web Audio API synthesizer for instant tactile chimes:
 * - "start": Ascending 2-tone chime when mic listening starts.
 * - "success": Harmonious C-major chord when an intent is recognized.
 * - "stop": Soft descending tone when recording stops.
 */
export function playChime(type: "start" | "success" | "stop"): void {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    if (type === "start") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === "success") {
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);
        gain.gain.setValueAtTime(0.1, now + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 0.22);
      });
    } else if (type === "stop") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(560, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.14);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    }
  } catch {
    // Ignore audio context errors
  }
}

/**
 * Toggle speech synthesis:
 * - If already speaking this item (or speaking in general when key omitted): STOPS it immediately.
 * - If not speaking: starts speaking and updates state.
 * - If speaking a different item: stops old one and begins new one.
 */
export function toggleSpeech(
  text: string,
  language: LanguageCode,
  volumePercent: number = 90,
  speed: "slow" | "normal" = "slow",
  key?: string
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }

  const cleanText = text.trim();
  const itemKey = key || cleanText.slice(0, 40);

  // If already speaking:
  if (window.speechSynthesis.speaking) {
    if (!key || activeSpeakingKey === itemKey) {
      // User tapped the active button again -> STOP speaking
      stopSpeaking();
      return false;
    }
    // User tapped a different button -> stop previous, then start new
    stopSpeaking();
  }

  if (volumePercent <= 0 || !cleanText) {
    return false;
  }

  try {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const langTag =
      language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN";
    utterance.lang = langTag;
    utterance.volume = Math.min(1, Math.max(0, volumePercent / 100));
    utterance.rate = speed === "slow" ? 0.88 : 1.0;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith(langTag.toLowerCase())) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(language));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      notifySpeechListeners(true, itemKey);
    };

    utterance.onend = () => {
      activeUtterance = null;
      notifySpeechListeners(false, null);
    };

    utterance.onerror = () => {
      activeUtterance = null;
      notifySpeechListeners(false, null);
    };

    activeUtterance = utterance;
    notifySpeechListeners(true, itemKey);
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    notifySpeechListeners(false, null);
    return false;
  }
}

/**
 * Backward compatibility wrapper.
 */
export function speakText(
  text: string,
  language: LanguageCode,
  volumePercent: number,
  speed: "slow" | "normal" = "slow"
): void {
  toggleSpeech(text, language, volumePercent, speed, text.slice(0, 30));
}

// ═════════════════════════════════════════════════════════════════════════
// Native Browser Audio Recorder (Web Audio API PCM -> 16kHz Mono WAV)
// ═════════════════════════════════════════════════════════════════════════

export class WavAudioRecorder {
  private mediaStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private gainNode: GainNode | null = null;
  private recordedChunks: Float32Array[] = [];
  private sampleRate: number = 16000;
  private isRecording: boolean = false;
  private onLevel?: (level: number) => void;

  async start(onLevel?: (level: number) => void): Promise<boolean> {
    try {
      this.recordedChunks = [];
      this.onLevel = onLevel;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      this.mediaStream = stream;

      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;

      this.audioContext = new AudioContextClass();
      if (this.audioContext.state === "suspended") {
        await this.audioContext.resume();
      }
      this.sampleRate = this.audioContext.sampleRate || 16000;

      this.sourceNode = this.audioContext.createMediaStreamSource(stream);
      // 4096 buffer size gives smooth continuous capture
      this.scriptProcessor = this.audioContext.createScriptProcessor(4096, 1, 1);

      // Zero-gain node prevents mic audio from playing back through speakers while keeping ScriptProcessor active
      this.gainNode = this.audioContext.createGain();
      this.gainNode.gain.value = 0;

      this.scriptProcessor.onaudioprocess = (e) => {
        if (!this.isRecording) return;
        const inputData = e.inputBuffer.getChannelData(0);
        this.recordedChunks.push(new Float32Array(inputData));

        if (this.onLevel) {
          let sum = 0;
          for (let i = 0; i < inputData.length; i += 8) {
            sum += inputData[i] * inputData[i];
          }
          const rms = Math.sqrt(sum / Math.max(1, inputData.length / 8));
          this.onLevel(Math.min(1, rms * 6));
        }
      };

      this.sourceNode.connect(this.scriptProcessor);
      this.scriptProcessor.connect(this.gainNode);
      this.gainNode.connect(this.audioContext.destination);
      this.isRecording = true;
      return true;
    } catch (err) {
      console.warn("WavAudioRecorder could not access microphone:", err);
      this.isRecording = false;
      return false;
    }
  }

  stop(): Blob | null {
    this.isRecording = false;
    this.onLevel = undefined;

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.sourceNode && this.scriptProcessor) {
      try {
        this.sourceNode.disconnect();
        this.scriptProcessor.disconnect();
        this.gainNode?.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    }
    this.gainNode = null;

    if (this.audioContext && this.audioContext.state !== "closed") {
      try {
        this.audioContext.close();
      } catch {
        // Ignore
      }
      this.audioContext = null;
    }

    if (this.recordedChunks.length === 0) {
      return null;
    }

    // Merge chunks
    let totalLength = 0;
    for (const chunk of this.recordedChunks) {
      totalLength += chunk.length;
    }

    const merged = new Float32Array(totalLength);
    let offset = 0;
    for (const chunk of this.recordedChunks) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }

    return encodePcmWav(merged, this.sampleRate);
  }
}

function encodePcmWav(samples: Float32Array, inputSampleRate: number): Blob {
  const targetSampleRate = 16000;
  let finalSamples: Float32Array;

  if (inputSampleRate === targetSampleRate) {
    finalSamples = samples;
  } else {
    // Resample to 16000 Hz
    const ratio = inputSampleRate / targetSampleRate;
    const newLen = Math.round(samples.length / ratio);
    finalSamples = new Float32Array(newLen);
    for (let i = 0; i < newLen; i++) {
      const srcIdx = Math.floor(i * ratio);
      finalSamples[i] = samples[Math.min(srcIdx, samples.length - 1)];
    }
  }

  const buffer = new ArrayBuffer(44 + finalSamples.length * 2);
  const view = new DataView(buffer);

  function writeString(offset: number, str: string) {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  // RIFF header
  writeString(0, "RIFF");
  view.setUint32(4, 36 + finalSamples.length * 2, true);
  writeString(8, "WAVE");

  // "fmt " sub-chunk
  writeString(12, "fmt ");
  view.setUint32(16, 16, true); // 16 for PCM
  view.setUint16(20, 1, true); // Linear quantization (PCM)
  view.setUint16(22, 1, true); // 1 channel (mono)
  view.setUint32(24, targetSampleRate, true);
  view.setUint32(28, targetSampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // 16-bit

  // "data" sub-chunk
  writeString(36, "data");
  view.setUint32(40, finalSamples.length * 2, true);

  // PCM samples
  let sampleOffset = 44;
  for (let i = 0; i < finalSamples.length; i++, sampleOffset += 2) {
    const s = Math.max(-1, Math.min(1, finalSamples[i]));
    view.setInt16(sampleOffset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  return new Blob([view], { type: "audio/wav" });
}

/**
 * Transcribes audio via FastAPI backend. Works in all browsers (including Brave Shields).
 */
export async function transcribeAudioBlob(
  blob: Blob,
  language: LanguageCode
): Promise<{ transcript: string; error: string | null }> {
  try {
    const formData = new FormData();
    formData.append("file", blob, "voice.wav");
    formData.append("language", language);

    const res = await fetch("/api/audio-transcribe", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      return { transcript: "", error: "Transcription request failed." };
    }

    const data = await res.json();
    return {
      transcript: data.transcript || "",
      error: data.error || null,
    };
  } catch (err) {
    return {
      transcript: "",
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

// ═════════════════════════════════════════════════════════════════════════
// Web Speech API Interface Types
// ═════════════════════════════════════════════════════════════════════════

export interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly [index: number]: { readonly transcript: string };
}

export interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    readonly [index: number]: SpeechRecognitionResultLike;
  };
}

export interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export function createSpeechRecognition(
  language: LanguageCode,
  fallback = false
): SpeechRecognitionInstanceLike | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
  };
  const Constructor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Constructor) return null;

  try {
    const recognition = new Constructor();
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;

    if (fallback) {
      recognition.lang =
        language === "te" ? "te" : language === "hi" ? "hi" : "en-IN";
    } else {
      recognition.lang =
        language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN";
    }

    return recognition;
  } catch {
    return null;
  }
}
