import { useEffect, useRef, useState } from "react";
import {
  ActiveRide,
  BookingStep,
  LanguageCode,
  PendingRideDraft,
  SavedPlace,
  TabId,
  TripRecord,
  UserPreferences,
  VehicleType,
  VoiceIntentResponse,
} from "./types";
import {
  CURRENT_PICKUP_ADDRESS,
  DEFAULT_SAVED_PLACES,
  DEFAULT_USER_PREFERENCES,
  INITIAL_TRIP_HISTORY,
  VEHICLE_OPTIONS,
} from "./data/rideData";
import { TRANSLATIONS } from "./i18n";
import {
  createSpeechRecognition,
  SpeechRecognitionInstanceLike,
  subscribeSpeech,
  toggleSpeech,
  stopSpeaking,
  WavAudioRecorder,
  transcribeAudioBlob,
} from "./utils/speech";
import { TopBar } from "./components/TopBar";
import { BottomNav } from "./components/BottomNav";
import { HomeView } from "./components/HomeView";
import { VoiceTabView } from "./components/VoiceTabView";
import { TripsView } from "./components/TripsView";
import { HelpSosView } from "./components/HelpSosView";
import { AccountView } from "./components/AccountView";
import { RideConfirmView } from "./components/RideConfirmView";
import { RideSelectView } from "./components/RideSelectView";
import { LiveTripTrackerView } from "./components/LiveTripTrackerView";

const STORAGE_KEYS = {
  lang: "ridego_language",
  prefs: "ridego_preferences",
  places: "ridego_saved_places",
  trips: "ridego_trip_history",
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeVehicleType(raw?: string): VehicleType {
  const lower = (raw || "").toLowerCase();
  if (lower.includes("auto")) return "Auto";
  if (lower.includes("sedan") || lower.includes("prime")) return "Prime Sedan";
  return "Mini AC Cab";
}

function localizeVehicleName(vehicleType: VehicleType, lang: LanguageCode): string {
  if (lang === "te") {
    if (vehicleType === "Auto") return "ఆటో";
    if (vehicleType === "Prime Sedan") return "ప్రైమ్ సెడాన్";
    return "మినీ ఏసీ క్యాబ్";
  }
  if (lang === "hi") {
    if (vehicleType === "Auto") return "ऑटो";
    if (vehicleType === "Prime Sedan") return "प्राइम सेडान";
    return "मिनी एसी कैब";
  }
  return vehicleType === "Auto" ? "auto" : vehicleType;
}

function localizeDestinationByHint(
  hint: string,
  lang: LanguageCode
): { name?: string; locality?: string } {
  const lower = hint.toLowerCase();
  if (lower.includes("apollo") || lower.includes("hospital") || hint.includes("అపోలో") || hint.includes("अपोलो") || hint.includes("अस्पताल")) {
    return {
      name: lang === "te" ? "అపోలో హాస్పిటల్" : lang === "hi" ? "अपोलो अस्पताल" : "Apollo Hospital",
      locality: lang === "te" ? "జూబ్లీ హిల్స్, హైదరాబాద్" : lang === "hi" ? "जुबली हिल्स, हैदराबाद" : "Jubilee Hills, Hyderabad",
    };
  }
  if (lower.includes("birla") || lower.includes("temple") || hint.includes("బిర్లా") || hint.includes("మందిర్") || hint.includes("बिड़ला") || hint.includes("मंदिर")) {
    return {
      name: lang === "te" ? "బిర్లా మందిర్" : lang === "hi" ? "बिड़ला मंदिर" : "Birla Mandir",
      locality: lang === "te" ? "నౌబత్ పహాడ్, హైదరాబాద్" : lang === "hi" ? "नौबत पहाड़, हैदराबाद" : "Naubat Pahad, Hyderabad",
    };
  }
  if (lower.includes("rythu") || lower.includes("market") || hint.includes("రైతు") || hint.includes("బజార్") || hint.includes("रैतु") || hint.includes("बाज़ार")) {
    return {
      name: lang === "te" ? "రైతు బజార్" : lang === "hi" ? "रैतु बाज़ार" : "Rythu Bazaar",
      locality: lang === "te" ? "ఎర్రగడ్డ, హైదరాబాద్" : lang === "hi" ? "इर्रागड्डा, हैदराबाद" : "Erragadda, Hyderabad",
    };
  }
  if (lower.includes("secunderabad") || lower.includes("railway") || lower.includes("station") || hint.includes("సికింద్రాబాద్") || hint.includes("రైల్వే") || hint.includes("सिकंदराबाद") || hint.includes("रेलवे")) {
    return {
      name: lang === "te" ? "సికింద్రాబాద్ రైల్వే స్టేషన్" : lang === "hi" ? "सिकंदराबाद रेलवे स्टेशन" : "Secunderabad Railway Station",
      locality: lang === "te" ? "సికింద్రాబాద్, హైదరాబాద్" : lang === "hi" ? "सिकंदराबाद, हैदराबाद" : "Secunderabad, Hyderabad",
    };
  }
  if (lower.includes("home") || lower.includes("banjara") || hint.includes("ఇల్లు") || hint.includes("घर")) {
    return {
      name: lang === "te" ? "ఇల్లు" : lang === "hi" ? "घर" : "Home",
      locality: lang === "te" ? "బంజారా హिल्స్, హైదరాబాద్" : lang === "hi" ? "बंजारा हिल्स, हैदराबाद" : "Banjara Hills, Hyderabad",
    };
  }
  return {};
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(() =>
    loadStored<LanguageCode>(STORAGE_KEYS.lang, "en")
  );
  const [activeTab, setActiveTab] = useState<TabId>("travel-home");
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    loadStored<UserPreferences>(STORAGE_KEYS.prefs, DEFAULT_USER_PREFERENCES)
  );
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>(() =>
    loadStored<SavedPlace[]>(STORAGE_KEYS.places, DEFAULT_SAVED_PLACES)
  );
  const [tripHistory, setTripHistory] = useState<TripRecord[]>(() =>
    loadStored<TripRecord[]>(STORAGE_KEYS.trips, INITIAL_TRIP_HISTORY)
  );

  const [isListening, setIsListening] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [userSpokenText, setUserSpokenText] = useState<string | null>(null);
  const [liveCaption, setLiveCaption] = useState<string>(
    TRANSLATIONS[loadStored<LanguageCode>(STORAGE_KEYS.lang, "en")]
      .listeningPlaceholder
  );
  const [lastAssistantReply, setLastAssistantReply] = useState<string | null>(
    null
  );
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const [pendingDraft, setPendingDraft] = useState<PendingRideDraft | null>(
    null
  );
  const [bookingStep, setBookingStep] = useState<BookingStep>(
    "confirm-destination"
  );
  const [activeRide, setActiveRide] = useState<ActiveRide | null>(null);
  const [showLiveTracker, setShowLiveTracker] = useState(false);

  const wavRecorderRef = useRef<WavAudioRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const browserTranscriptRef = useRef<string>("");

  const copy = TRANSLATIONS[language];

  // Subscribe to speech synthesis state so all buttons know when sound is playing
  useEffect(() => {
    return subscribeSpeech((speaking, key) => {
      setIsSpeaking(speaking);
      setSpeakingKey(key);
    });
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(language));
  }, [language]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.places, JSON.stringify(savedPlaces));
  }, [savedPlaces]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.trips, JSON.stringify(tripHistory));
  }, [tripHistory]);

  const handleLanguageChange = (nextLang: LanguageCode) => {
    stopSpeaking();
    setLanguage(nextLang);
    setLiveCaption(TRANSLATIONS[nextLang].listeningPlaceholder);
    setVoiceError(null);
    if (pendingDraft) {
      const loc = localizeDestinationByHint(
        `${pendingDraft.destinationName} ${pendingDraft.destinationAddress}`,
        nextLang
      );
      if (loc.name) {
        setPendingDraft((prev) =>
          prev
            ? {
                ...prev,
                destinationName: loc.name!,
                destinationLocality: loc.locality || prev.destinationLocality,
              }
            : prev
        );
      }
    }
  };

  /**
   * Universal Speech Toggle:
   * Tap 1 -> speaks text.
   * Tap 2 (on same button) -> cancels speech immediately.
   */
  const handleToggleSpeech = (text: string, key?: string) => {
    toggleSpeech(
      text,
      language,
      preferences.speakerVolume,
      preferences.voiceSpeed,
      key
    );
  };

  const handleSpeak = (text: string) => {
    handleToggleSpeech(text, text.slice(0, 30));
  };

  const buildDraftFromVoice = (
    spokenQuote: string,
    intentData: VoiceIntentResponse
  ): PendingRideDraft => {
    const matchedSaved = savedPlaces.find(
      (p) =>
        intentData.destinationName
          .toLowerCase()
          .includes(p.label.toLowerCase()) ||
        intentData.destinationAddress
          .toLowerCase()
          .includes(p.address.toLowerCase())
    );

    if (matchedSaved) {
      const loc = localizeDestinationByHint(
        `${matchedSaved.key || ""} ${matchedSaved.address}`,
        language
      );
      return {
        spokenQuote,
        destinationName:
          loc.name ||
          (language === "en"
            ? matchedSaved.key === "hospital"
              ? "Apollo Hospital"
              : matchedSaved.address
            : intentData.destinationName),
        destinationLocality:
          loc.locality || matchedSaved.locality || matchedSaved.address,
        destinationNote:
          matchedSaved.gateNote ||
          `${normalizeVehicleType(intentData.vehicleType)} · Assisted Pickup`,
        destinationAddress: intentData.destinationAddress || matchedSaved.address,
        routeShortName:
          matchedSaved.routeShortName || `Home → ${matchedSaved.label}`,
        iconName: matchedSaved.iconName || "location_on",
        distanceKm: matchedSaved.distanceKm || 5.5,
        tripDurationMinutes: matchedSaved.tripDurationMinutes || 18,
        recommendedVehicle: normalizeVehicleType(intentData.vehicleType),
        baseFareInr: intentData.estimatedFareInr || matchedSaved.estimatedFareInr,
        baseEtaMinutes: intentData.etaMinutes || matchedSaved.etaMinutes,
      };
    }

    return {
      spokenQuote,
      destinationName: intentData.destinationName,
      destinationLocality: intentData.destinationAddress || "Hyderabad",
      destinationNote: `Verified ${normalizeVehicleType(
        intentData.vehicleType
      )} · Doorstep Drop-off`,
      destinationAddress:
        intentData.destinationAddress || intentData.destinationName,
      routeShortName: `Home → ${intentData.destinationName}`,
      iconName: "location_on",
      distanceKm: 6.4,
      tripDurationMinutes: 20,
      recommendedVehicle: normalizeVehicleType(intentData.vehicleType),
      baseFareInr: intentData.estimatedFareInr || 180,
      baseEtaMinutes: intentData.etaMinutes || 4,
    };
  };

  const processVoiceTranscript = async (transcript: string) => {
    const cleaned = transcript.trim();
    if (!cleaned) return;

    setIsProcessingVoice(true);
    setVoiceError(null);
    setUserSpokenText(cleaned);
    setLiveCaption(`“${cleaned}”`);

    try {
      const res = await fetch("/api/voice-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: cleaned,
          language,
          currentLocation: CURRENT_PICKUP_ADDRESS,
          savedPlaces: savedPlaces.map((p) => ({
            label: p.label,
            address: p.address,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to process voice request.");
      }

      const intentData = data as VoiceIntentResponse;
      setLastAssistantReply(intentData.spokenReply);
      setLiveCaption(`“${intentData.spokenReply}”`);
      handleToggleSpeech(intentData.spokenReply, "assistant-reply");

      if (intentData.intent === "book_ride" && intentData.destinationName) {
        setPendingDraft(buildDraftFromVoice(cleaned, intentData));
        setBookingStep("confirm-destination");
      } else if (
        intentData.intent === "emergency" ||
        intentData.intent === "call_family"
      ) {
        setPendingDraft(null);
        setShowLiveTracker(false);
        setActiveTab("emergency-assistance");
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Voice assistant could not connect right now.";
      setVoiceError(message);
    } finally {
      setIsProcessingVoice(false);
    }
  };

  /**
   * Start Listening & Recording:
   * - Uses Web Audio API (WavAudioRecorder) so it works 100% locally in Brave / Chrome without cloud blocks.
   * - Simultaneously initializes Web Speech API if supported.
   */
  const startListening = async (
    mode: "normal" | "confirm" | "select" = "normal"
  ) => {
    setVoiceError(null);
    setUserSpokenText(null);
    setMicLevel(0);
    browserTranscriptRef.current = "";

    // Silence any ongoing speech so it doesn't get picked up by mic
    stopSpeaking();

    // 1. Start browser audio recorder
    try {
      if (!wavRecorderRef.current) {
        wavRecorderRef.current = new WavAudioRecorder();
      }
      const ok = await wavRecorderRef.current.start((lvl) => setMicLevel(lvl));
      if (!ok) {
        setVoiceError(
          language === "te"
            ? "మైక్రోఫోన్ అనుమతి ఇవ్వండి లేదా క్రింది ఆప్షన్లను ఎంచుకోండి."
            : language === "hi"
            ? "कृपया माइक्रोफ़ोन की अनुमति दें या नीचे दिए विकल्प चुनें।"
            : "Please allow microphone permission or choose a quick option below."
        );
        return;
      }
    } catch {
      // Ignore
    }

    setIsListening(true);
    setLiveCaption(
      language === "te"
        ? "“మాట్లాడండి, మీ వాయిస్ రికార్డ్ అవుతోంది... (ఆపడానికి మైక్ మళ్ళీ నొక్కండి)”"
        : language === "hi"
        ? "“बोलिए, आवाज़ रिकॉर्ड हो रही है... (रोकने के लिए दोबारा दबाएँ)”"
        : "“Listening... Please speak now (Tap mic again to finish)”"
    );

    // 2. Also start Web Speech API if supported for real-time live captions
    try {
      const recognition = createSpeechRecognition(language);
      if (recognition) {
        recognition.onresult = (event) => {
          let finalStr = "";
          let interimStr = "";
          for (let i = 0; i < event.results.length; i++) {
            const chunk = event.results[i][0]?.transcript ?? "";
            if (event.results[i].isFinal) {
              finalStr += chunk + " ";
            } else {
              interimStr += chunk;
            }
          }
          const combined = (finalStr + interimStr).trim();
          if (combined) {
            browserTranscriptRef.current = combined;
            setUserSpokenText(combined);
            if (mode === "normal") {
              setLiveCaption(`“${combined}”`);
            }
          }
        };

        recognition.onerror = () => {
          // If browser throws network error (like Brave Shields), we ignore it
          // because our WavAudioRecorder captures audio directly for backend transcription!
        };

        recognition.onend = () => {
          recognitionRef.current = null;
        };

        recognitionRef.current = recognition;
        recognition.start();
      }
    } catch {
      // Fallback is handled by WavAudioRecorder
    }
  };

  /**
   * Stop Listening & Process:
   * - Called when the user taps the mic button again!
   * - Grabs browser transcript or recorded audio WAV blob.
   * - Sends to backend if needed and executes the booking intent.
   */
  const stopListeningAndProcess = async (
    mode: "normal" | "confirm" | "select" = "normal"
  ) => {
    setIsListening(false);
    setMicLevel(0);
    setIsProcessingVoice(true);
    setLiveCaption(
      language === "te"
        ? "“మీ మాటలను అర్థం చేసుకుంటున్నాం...”"
        : language === "hi"
        ? "“आपकी बात समझ रहे हैं...”"
        : "“Understanding what you said...”"
    );

    // Stop web speech recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }

    // Stop wav recorder and get blob
    let wavBlob: Blob | null = null;
    if (wavRecorderRef.current) {
      wavBlob = wavRecorderRef.current.stop();
    }

    let spoken = browserTranscriptRef.current.trim();

    // If browser Web Speech didn't produce text (e.g. Brave Shields blocked it),
    // transcribe the recorded WAV blob via backend Python speech_recognition!
    if (!spoken && wavBlob && wavBlob.size > 200) {
      try {
        const transResult = await transcribeAudioBlob(wavBlob, language);
        if (transResult.transcript) {
          spoken = transResult.transcript.trim();
        }
      } catch (err) {
        console.warn("Audio transcribe error:", err);
      }
    }

    if (!spoken) {
      setIsProcessingVoice(false);
      setLiveCaption(TRANSLATIONS[language].listeningPlaceholder);
      setVoiceError(
        language === "te"
          ? "మాటలు స్పష్టంగా వినపడలేదు. మళ్ళీ మాట్లాడటానికి మైక్ నొక్కండి లేదా క్రింది ఆప్షన్ ఎంచుకోండి."
          : language === "hi"
          ? "आवाज़ सही से नहीं आई। दोबारा बोलने के लिए माइक दबाएँ या नीचे विकल्प चुनें।"
          : "Could not hear any words clearly. Tap the mic to try speaking again, or pick a destination below."
      );
      return;
    }

    // Always display what the user spoke visibly on screen
    setUserSpokenText(spoken);
    setLiveCaption(`“${spoken}”`);

    // Process spoken response based on current view mode
    if (mode === "confirm" && pendingDraft) {
      const lower = spoken.toLowerCase();
      const isYes =
        /\b(yes|yeah|yep|correct|confirm|book|ok|okay|sure|proceed|haan|ha|avunu|sare)\b/i.test(
          lower
        ) ||
        /(అవును|సరే|సరైనదే|ఓకే|బుక్|నిర్ధారించండి|हाँ|हां|जी|सही|ठीक|बुक|कन्फर्म)/.test(
          spoken
        );
      const isNo =
        /\b(no|nope|cancel|wrong|change|nahi|nahin|kaadu|kadu|vaddu)\b/i.test(
          lower
        ) ||
        /(కాదు|వద్దు|రద్దు|తప్పు|మార్చండి|नहीं|नही|ना|मत|गलत|रद्द|बदलो)/.test(
          spoken
        );
      if (isYes) {
        handleProceedToVehicleSelect();
        setIsProcessingVoice(false);
        return;
      }
      if (isNo) {
        handleReSpeakFromConfirm();
        setIsProcessingVoice(false);
        return;
      }
    }

    if (mode === "select" && pendingDraft) {
      const lower = spoken.toLowerCase();
      const fareRatio = Math.max(
        0.75,
        Math.min(1.5, pendingDraft.baseFareInr / 180)
      );
      const pickOption = (id: VehicleType) => {
        const opt =
          VEHICLE_OPTIONS.find((v) => v.id === id) || VEHICLE_OPTIONS[0];
        const fare = Math.round((opt.baseFareInr * fareRatio) / 5) * 5;
        handleConfirmBooking(opt.id, fare, opt.etaMinutes);
      };
      if (
        /\b(auto|rickshaw|cheap|sasti)\b/i.test(lower) ||
        /(ఆటో|రిక్షా|తక్కువ|ऑटो|रिक्शा|सस्ता|सस्ती)/.test(spoken)
      ) {
        pickOption("Auto");
        setIsProcessingVoice(false);
        return;
      }
      if (
        /\b(sedan|prime|big|spacious|comfort)\b/i.test(lower) ||
        /(సెడాన్|ప్రైమ్|పెద్ద|సుఖంగా|सेडान|प्राइम|बड़ी|आराम)/.test(spoken)
      ) {
        pickOption("Prime Sedan");
        setIsProcessingVoice(false);
        return;
      }
      if (
        /\b(mini|cab|car|ac)\b/i.test(lower) ||
        /(మినీ|క్యాబ్|కారు|ఏసీ|मिनी|कैब|कार|एसी)/.test(spoken)
      ) {
        pickOption("Mini AC Cab");
        setIsProcessingVoice(false);
        return;
      }
    }

    // Normal mode: process intent
    await processVoiceTranscript(spoken);
    setIsProcessingVoice(false);
  };

  /**
   * Mic Button Toggle:
   * Tap 1 -> starts recording.
   * Tap 2 -> stops recording and processes immediately.
   */
  const handleToggleListening = (
    mode: "normal" | "confirm" | "select" = "normal"
  ) => {
    if (isListening) {
      void stopListeningAndProcess(mode);
    } else {
      void startListening(mode);
    }
  };

  const stopListeningImmediately = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    if (wavRecorderRef.current) {
      wavRecorderRef.current.stop();
    }
    setIsListening(false);
    setIsProcessingVoice(false);
  };

  const handleSpeakTabAction = () => {
    setActiveTab("voice-assistant-active");
    if (!isListening && preferences.autoListen) {
      void startListening("normal");
    }
  };

  const handleSelectPlace = (place: SavedPlace) => {
    const localizedLabel =
      place.key && copy.placeLabels[place.key]
        ? copy.placeLabels[place.key]
        : place.label;

    const spokenQuote =
      place.key === "hospital"
        ? "Take me to Apollo Hospital Jubilee Hills please."
        : `Take me to ${place.address} please.`;

    const loc = localizeDestinationByHint(
      `${place.key || ""} ${place.address}`,
      language
    );
    const destinationName =
      loc.name ||
      (place.key === "hospital" ? "Apollo Hospital" : localizedLabel);
    const destinationLocality =
      loc.locality || place.locality || place.address;

    setLiveCaption(
      language === "te"
        ? `“${destinationName} కు రైడ్ బుక్ చేస్తున్నాం...”`
        : language === "hi"
        ? `“${destinationName} के लिए राइड बुक कर रहे हैं...”`
        : `“Booking ride to ${place.address}...”`
    );
    handleToggleSpeech(
      language === "te"
        ? `మీరు ${destinationName}, ${destinationLocality} వెళ్లాలని చెప్పారా? అవును లేదా కాదు చెప్పండి.`
        : language === "hi"
        ? `क्या आपने ${destinationName}, ${destinationLocality} जाने के लिए कहा? हाँ या नहीं बोलें।`
        : `Did you say ${destinationName}, ${destinationLocality}? Tap Yes or No.`,
      "select-place"
    );

    setPendingDraft({
      spokenQuote,
      destinationName,
      destinationLocality,
      destinationNote: place.gateNote || place.address,
      destinationAddress: place.address,
      routeShortName: place.routeShortName || `Home → ${localizedLabel}`,
      iconName: place.iconName || "location_on",
      distanceKm: place.distanceKm || 5.0,
      tripDurationMinutes: place.tripDurationMinutes || 18,
      recommendedVehicle: "Mini AC Cab",
      baseFareInr: place.estimatedFareInr,
      baseEtaMinutes: place.etaMinutes,
    });
    setBookingStep("confirm-destination");
  };

  const handleProceedToVehicleSelect = () => {
    stopListeningImmediately();
    setBookingStep("select-vehicle");
    handleToggleSpeech(copy.threeRidesReply, "select-overview");
  };

  const handleConfirmBooking = (
    vehicleType: VehicleType,
    fareInr: number,
    etaMinutes: number
  ) => {
    if (!pendingDraft) return;
    const otp = "5821";
    const driver = {
      name: "Ramesh Kumar",
      rating: "4.9",
      model:
        vehicleType === "Auto"
          ? "Bajaj RE Green Auto"
          : vehicleType === "Prime Sedan"
          ? "White Honda City"
          : "White Swift Dzire",
      plate: "TS 09 EQ 4321",
      phone: "+91 98765 43210",
    };

    const newRide: ActiveRide = {
      id: `ride-${Date.now()}`,
      pickupAddress: "Gate No. 2, Community Park",
      destinationName: `${pendingDraft.destinationName}, ${pendingDraft.destinationLocality}`,
      destinationAddress: pendingDraft.destinationAddress,
      vehicleType,
      fareInr,
      etaMinutes,
      otp,
      driverName: driver.name,
      driverRating: driver.rating,
      vehicleModel: driver.model,
      vehiclePlate: driver.plate,
      driverPhone: driver.phone,
      sharedWithFamily: true,
      bookedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setActiveRide(newRide);
    setPendingDraft(null);
    setBookingStep("confirm-destination");
    setShowLiveTracker(true);

    const spacedOtp = otp.split("").join(" ");
    const localizedVeh = localizeVehicleName(vehicleType, language);
    const confirmMsg =
      language === "te"
        ? `మీ ${localizedVeh} ${etaMinutes} నిమిషాల్లో వస్తుంది. ఛార్జ్ ${fareInr} రూపాయలు. OTP ${spacedOtp}.`
        : language === "hi"
        ? `आपकी ${localizedVeh} ${etaMinutes} मिनट में आ रही है। किराया ${fareInr} रुपये है। OTP ${spacedOtp} है।`
        : `Your ${localizedVeh} is arriving in ${etaMinutes} minutes. Fare is ${fareInr} rupees. OTP is ${spacedOtp}.`;

    setLiveCaption(`“${confirmMsg}”`);
    handleToggleSpeech(confirmMsg, "ride-booked");
  };

  const handleReSpeakFromConfirm = () => {
    stopListeningImmediately();
    setPendingDraft(null);
    setBookingStep("confirm-destination");
    setActiveTab("voice-assistant-active");
    void startListening("normal");
  };

  const handleFinishOrCancelRide = (status: "Completed" | "Cancelled") => {
    if (!activeRide) return;
    const record: TripRecord = {
      id: activeRide.id,
      destinationName: activeRide.destinationName,
      destinationAddress: activeRide.destinationAddress,
      vehicleType: activeRide.vehicleType,
      fareInr: activeRide.fareInr,
      dateLabel: `Today · ${activeRide.bookedAt}`,
      driverName: activeRide.driverName,
      status,
    };
    setTripHistory((prev) => [record, ...prev]);
    setActiveRide(null);
    setShowLiveTracker(false);
    setActiveTab("travel-home");
    setLiveCaption(copy.listeningPlaceholder);
  };

  const handleAddPlace = (label: string, address: string, emoji: string) => {
    const newPlace: SavedPlace = {
      id: `place-${Date.now()}`,
      label,
      address,
      locality: "Hyderabad",
      gateNote: "Verified Safe Drop-off",
      routeShortName: `Home → ${label}`,
      iconName: "location_on",
      emoji,
      tileBgClass: "bg-primary-fixed",
      tileTextClass: "text-primary",
      estimatedFareInr: 175,
      etaMinutes: 4,
      distanceKm: 3.8,
      tripDurationMinutes: 14,
    };
    setSavedPlaces((prev) => [...prev, newPlace]);
  };

  const handleDeletePlace = (id: string) => {
    setSavedPlaces((prev) => prev.filter((p) => p.id !== id));
  };

  const handleBookAgain = (trip: TripRecord) => {
    setPendingDraft({
      spokenQuote: `Book my usual ride to ${trip.destinationName}.`,
      destinationName: trip.destinationName,
      destinationLocality: trip.destinationAddress,
      destinationNote: `${trip.vehicleType} · Repeat Trip`,
      destinationAddress: trip.destinationAddress,
      routeShortName: `Home → ${trip.destinationName}`,
      iconName: "replay",
      distanceKm: 5.4,
      tripDurationMinutes: 18,
      recommendedVehicle: trip.vehicleType,
      baseFareInr: trip.fareInr,
      baseEtaMinutes: 4,
    });
    setBookingStep("confirm-destination");
  };

  if (pendingDraft && bookingStep === "confirm-destination") {
    return (
      <RideConfirmView
        draft={pendingDraft}
        language={language}
        copy={copy}
        isListeningConfirm={isListening}
        onLanguageChange={handleLanguageChange}
        onNavigateProfile={(tab) => {
          setPendingDraft(null);
          setActiveTab(tab);
        }}
        onBack={() => {
          stopListeningImmediately();
          setPendingDraft(null);
        }}
        onReplaySpeech={(text) => handleToggleSpeech(text, "confirm-details")}
        onConfirmRide={handleProceedToVehicleSelect}
        onReSpeak={handleReSpeakFromConfirm}
        onToggleVoiceConfirm={() => handleToggleListening("confirm")}
        onToggleSpeech={handleToggleSpeech}
        isSpeaking={isSpeaking}
        speakingKey={speakingKey}
      />
    );
  }

  if (pendingDraft && bookingStep === "select-vehicle") {
    return (
      <RideSelectView
        draft={pendingDraft}
        language={language}
        copy={copy}
        isListeningSelect={isListening}
        onLanguageChange={handleLanguageChange}
        onNavigateProfile={(tab) => {
          setPendingDraft(null);
          setBookingStep("confirm-destination");
          setActiveTab(tab);
        }}
        onBack={() => {
          stopListeningImmediately();
          setBookingStep("confirm-destination");
        }}
        onReplaySpeech={(text) => handleToggleSpeech(text, "select-overview")}
        onToggleVoiceSelect={() => handleToggleListening("select")}
        onSelectRide={handleConfirmBooking}
        onToggleSpeech={handleToggleSpeech}
        isSpeaking={isSpeaking}
        speakingKey={speakingKey}
      />
    );
  }

  if (activeRide && showLiveTracker) {
    return (
      <LiveTripTrackerView
        ride={activeRide}
        language={language}
        copy={copy}
        onLanguageChange={handleLanguageChange}
        onNavigateProfile={(tab) => {
          setShowLiveTracker(false);
          setActiveTab(tab);
        }}
        onBack={() => {
          setShowLiveTracker(false);
          setActiveTab("travel-home");
        }}
        onReplayAnnouncement={(msg) => handleToggleSpeech(msg, "tracker-announcement")}
        onShareGuardian={() => {
          setActiveRide((prev) =>
            prev ? { ...prev, sharedWithFamily: true } : prev
          );
          if (activeRide) {
            void fetch("/api/guardian/share", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                sessionId: activeRide.id,
                guardian_name: "Priya (Daughter)",
                contact: "+91 98765 43210",
                consent: true,
              }),
            }).catch(() => {});
          }
        }}
        onEmergencyHelp={() => {
          setShowLiveTracker(false);
          setActiveTab("emergency-assistance");
        }}
        onCompleteRide={() => handleFinishOrCancelRide("Completed")}
        onCancelRide={() => handleFinishOrCancelRide("Cancelled")}
        onToggleSpeech={handleToggleSpeech}
        isSpeaking={isSpeaking}
        speakingKey={speakingKey}
      />
    );
  }

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <TopBar
        language={language}
        onLanguageChange={handleLanguageChange}
        onNavigate={setActiveTab}
        copy={copy}
      />

      <main className="flex-1 flex flex-col relative w-full max-w-xl mx-auto px-4 pt-24 pb-36 bg-surface">
        {activeTab === "travel-home" && (
          <HomeView
            language={language}
            copy={copy}
            preferences={preferences}
            savedPlaces={savedPlaces}
            activeRide={activeRide}
            isListening={isListening}
            isProcessingVoice={isProcessingVoice}
            micLevel={micLevel}
            userSpokenText={userSpokenText}
            liveCaption={liveCaption}
            voiceError={voiceError}
            onToggleListening={() => handleToggleListening("normal")}
            onReadCaptionAloud={() =>
              handleToggleSpeech(liveCaption.replace(/[“”]/g, ""), "home-caption")
            }
            onSelectPlace={handleSelectPlace}
            onToggleVolumeMute={() =>
              setPreferences((prev) => ({
                ...prev,
                speakerVolume: prev.speakerVolume > 0 ? 0 : 100,
              }))
            }
            onToggleAutoListen={() =>
              setPreferences((prev) => ({
                ...prev,
                autoListen: !prev.autoListen,
              }))
            }
            onSubmitVoiceText={(text) => void processVoiceTranscript(text)}
            onOpenSos={() => setActiveTab("emergency-assistance")}
            onToggleShareFamily={() =>
              setActiveRide((prev) =>
                prev
                  ? { ...prev, sharedWithFamily: !prev.sharedWithFamily }
                  : prev
              )
            }
            onCompleteRide={() => handleFinishOrCancelRide("Completed")}
            onCancelRide={() => handleFinishOrCancelRide("Cancelled")}
            onSpeakRideStatus={() => {
              if (!activeRide) return;
              const localizedVeh = localizeVehicleName(activeRide.vehicleType, language);
              const spacedOtp = activeRide.otp.split("").join(" ");
              const statusSpeech =
                language === "te"
                  ? `మీ డ్రైవర్ ${activeRide.driverName}, ${localizedVeh} లో ${activeRide.etaMinutes} నిమిషాల్లో వస్తున్నారు. OTP ${spacedOtp}.`
                  : language === "hi"
                  ? `आपके ड्राइवर ${activeRide.driverName}, ${localizedVeh} में ${activeRide.etaMinutes} मिनट में आ रहे हैं। OTP ${spacedOtp} है।`
                  : `Your driver ${activeRide.driverName} in ${activeRide.vehicleModel} is ${activeRide.etaMinutes} minutes away. Boarding OTP is ${spacedOtp}.`;
              handleToggleSpeech(statusSpeech, "active-ride-status");
            }}
            onOpenTracker={() => setShowLiveTracker(true)}
            onToggleSpeech={handleToggleSpeech}
            isSpeaking={isSpeaking}
            speakingKey={speakingKey}
          />
        )}

        {activeTab === "voice-assistant-active" && (
          <VoiceTabView
            language={language}
            copy={copy}
            isListening={isListening}
            isProcessingVoice={isProcessingVoice}
            micLevel={micLevel}
            userSpokenText={userSpokenText}
            liveCaption={liveCaption}
            lastAssistantReply={lastAssistantReply}
            voiceError={voiceError}
            onToggleListening={() => handleToggleListening("normal")}
            onSubmitVoiceText={(text) => void processVoiceTranscript(text)}
            onReadReplyAloud={(text) => handleToggleSpeech(text, "assistant-reply")}
            onToggleSpeech={handleToggleSpeech}
            isSpeaking={isSpeaking}
            speakingKey={speakingKey}
          />
        )}

        {activeTab === "saved-trips" && (
          <TripsView
            copy={copy}
            savedPlaces={savedPlaces}
            tripHistory={tripHistory}
            onSelectPlace={handleSelectPlace}
            onAddPlace={handleAddPlace}
            onDeletePlace={handleDeletePlace}
            onBookAgain={handleBookAgain}
          />
        )}

        {activeTab === "emergency-assistance" && (
          <HelpSosView
            copy={copy}
            onSpeakConfirmation={(msg) => handleToggleSpeech(msg, "help-sos")}
            onToggleSpeech={handleToggleSpeech}
            isSpeaking={isSpeaking}
            speakingKey={speakingKey}
          />
        )}

        {activeTab === "senior-profile" && (
          <AccountView
            copy={copy}
            language={language}
            preferences={preferences}
            onLanguageChange={handleLanguageChange}
            onUpdatePreferences={(patch) =>
              setPreferences((prev) => ({ ...prev, ...patch }))
            }
            onTestVoice={() => handleToggleSpeech(copy.greetingSubtitle, "test-voice")}
            onToggleSpeech={handleToggleSpeech}
            isSpeaking={isSpeaking}
            speakingKey={speakingKey}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab !== "voice-assistant-active" && isListening) {
            stopListeningImmediately();
          }
          setActiveTab(tab);
        }}
        onSpeakAction={handleSpeakTabAction}
        isListening={isListening}
        copy={copy}
      />
    </div>
  );
}
