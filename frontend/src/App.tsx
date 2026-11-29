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
  playChime,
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
import { MealSelectView, MEAL_OPTIONS } from "./components/MealSelectView";
import { MealConfirmView } from "./components/MealConfirmView";
import { LiveMealTrackerView } from "./components/LiveMealTrackerView";
import { MedsRefillView } from "./components/MedsRefillView";
import { MedsScheduleView } from "./components/MedsScheduleView";
import { MedsConfirmView } from "./components/MedsConfirmView";
import { ActiveMealOrder, MealOption } from "./types";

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
  const [activeDomain, setActiveDomain] = useState<"RIDES" | "MEALS" | "CARE_MEDS">("RIDES");
  const [activeRide, setActiveRide] = useState<ActiveRide | null>(null);
  const [showLiveTracker, setShowLiveTracker] = useState(false);
  const [showMealSelection, setShowMealSelection] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<MealOption | null>(null);
  const [activeMealOrder, setActiveMealOrder] = useState<ActiveMealOrder | null>(null);
  const [showLiveMealTracker, setShowLiveMealTracker] = useState(false);
  const [showMedsSchedule, setShowMedsSchedule] = useState(false);
  const [showMedsConfirm, setShowMedsConfirm] = useState(false);
  const [showMedsRefill, setShowMedsRefill] = useState(false);
  const [selectedMedsData, setSelectedMedsData] = useState<{ id: string; name: string; price: number } | null>(null);

  const wavRecorderRef = useRef<WavAudioRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const browserTranscriptRef = useRef<string>("");
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  /**
   * Multilingual Cab & Trip Details Announcer:
   * Ensures that when switching language or reviewing travel options,
   * all details (cab name, price, fare, distance, duration, OTP) are
   * spoken completely in the selected language (Telugu, Hindi, or English).
   */
  const speakLanguageCabDetails = (
    targetLang: LanguageCode,
    draftData: PendingRideDraft | null,
    step: "confirm-destination" | "select-vehicle",
    currentActiveRide: ActiveRide | null
  ) => {
    if (draftData) {
      const loc = localizeDestinationByHint(
        `${draftData.destinationName} ${draftData.destinationAddress}`,
        targetLang
      );
      const dest = loc.name || draftData.destinationName;
      const locality = loc.locality || draftData.destinationLocality;
      const dist = draftData.distanceKm;

      if (step === "confirm-destination") {
        const textToSpeak =
          targetLang === "te"
            ? `మీరు ${dest}, ${locality} వెళ్లాలని చెప్పారా? ప్రయాణ దూరం ${dist} కిలోమీటర్లు, ఛార్జ్ సుమారు ${draftData.baseFareInr} రూపాయలు. అవును లేదా కాదు చెప్పండి.`
            : targetLang === "hi"
            ? `क्या आप ${dest}, ${locality} जाना चाहते हैं? यात्रा दूरी ${dist} किलोमीटर, अनुमानित किराया ${draftData.baseFareInr} रुपये है। हाँ या नहीं बोलें।`
            : `Did you say ${dest}, ${locality}? Distance is ${dist} km, estimated fare is ${draftData.baseFareInr} rupees. Please tap or say Yes or No.`;
        setLiveCaption(`“${textToSpeak}”`);
        toggleSpeech(
          textToSpeak,
          targetLang,
          preferences.speakerVolume,
          preferences.voiceSpeed,
          "confirm-replay"
        );
      } else if (step === "select-vehicle") {
        const fareRatio = Math.max(
          0.75,
          Math.min(1.5, draftData.baseFareInr / 180)
        );
        const autoFare = Math.round((120 * fareRatio) / 5) * 5;
        const miniFare = Math.round((180 * fareRatio) / 5) * 5;
        const sedanFare = Math.round((260 * fareRatio) / 5) * 5;

        const textToSpeak =
          targetLang === "te"
            ? `${dest} కి ప్రయాణ దూరం ${dist} కిలోమీటర్లు. మీ కోసం 3 క్యాబ్ ఆప్షన్లు ఉన్నాయి: ఆటో రిక్షా ${autoFare} రూపాయలు 3 నిమిషాల్లో, మినీ ఏసీ క్యాబ్ ${miniFare} రూపాయలు 4 నిమిషాల్లో, ప్రైమ్ సెడాన్ ${sedanFare} రూపాయలు 6 నిమిషాల్లో. మీకు ఏది కావాలి?`
            : targetLang === "hi"
            ? `${dest} के लिए यात्रा दूरी ${dist} किलोमीटर है। 3 कैब विकल्प हैं: ऑटो रिक्शा ${autoFare} रुपये 3 मिनट में, मिनी एसी कैब ${miniFare} रुपये 4 मिनट में, प्राइम सेडान ${sedanFare} रुपये 6 मिनट में। आप कौन सी चुनेंगे?`
            : `Trip to ${dest}, distance is ${dist} km. 3 cab options: Auto rickshaw at ${autoFare} rupees in 3 minutes, Mini AC cab at ${miniFare} rupees in 4 minutes, and Prime Sedan at ${sedanFare} rupees in 6 minutes. Which one do you prefer?`;
        setLiveCaption(`“${textToSpeak}”`);
        toggleSpeech(
          textToSpeak,
          targetLang,
          preferences.speakerVolume,
          preferences.voiceSpeed,
          "select-overview"
        );
      }
    } else if (currentActiveRide) {
      const localizedVeh = localizeVehicleName(
        currentActiveRide.vehicleType,
        targetLang
      );
      const textToSpeak =
        targetLang === "te"
          ? `మీ ${localizedVeh} దారిలో ఉంది. గమ్యం ${currentActiveRide.destinationName}. ఛార్జ్ ${currentActiveRide.fareInr} రూపాయలు, డ్రైవర్ ${currentActiveRide.etaMinutes} నిమిషాల్లో వస్తున్నారు. OTP ${currentActiveRide.otp.split("").join(" ")}.`
          : targetLang === "hi"
          ? `आपकी ${localizedVeh} रास्ते में है। मंजिल ${currentActiveRide.destinationName}। किराया ${currentActiveRide.fareInr} रुपये है, ड्राइवर ${currentActiveRide.etaMinutes} मिनट में आ रहे हैं। OTP ${currentActiveRide.otp.split("").join(" ")} है।`
          : `Your ${localizedVeh} is on the way to ${currentActiveRide.destinationName}. Fare is ${currentActiveRide.fareInr} rupees, driver arrives in ${currentActiveRide.etaMinutes} minutes. OTP is ${currentActiveRide.otp.split("").join(" ")}.`;
      setLiveCaption(`“${textToSpeak}”`);
      toggleSpeech(
        textToSpeak,
        targetLang,
        preferences.speakerVolume,
        preferences.voiceSpeed,
        "tracker-announcement"
      );
    }
  };

  const handleDomainChange = (domain: "RIDES" | "MEALS" | "CARE_MEDS") => {
    setActiveDomain(domain);
    stopSpeaking();
    if (domain === "RIDES") {
      setShowMealSelection(false);
      setShowLiveMealTracker(false);
      setShowMedsSchedule(false);
      setShowMedsConfirm(false);
      setShowMedsRefill(false);
      setActiveTab("travel-home");
      const rideIntro =
        language === "te"
          ? "రైడ్స్ సర్వీస్. ఎక్కడికి వెళ్ళాలో చెప్పండి లేదా క్రింది గమ్యస్థానాన్ని ఎంచుకోండి."
          : language === "hi"
          ? "सवारी सेवा। बताएँ कहाँ जाना है या नीचे दिए गए गंतव्य को चुनें।"
          : "Rides service. Speak your destination or choose a place below.";
      setLiveCaption(`“${rideIntro}”`);
      handleToggleSpeech(rideIntro, "domain-rides-intro");
    } else if (domain === "MEALS") {
      setPendingDraft(null);
      setShowLiveTracker(false);
      setShowMedsSchedule(false);
      setShowMedsConfirm(false);
      setShowMedsRefill(false);
      setShowMealSelection(true);
      const mealsIntro =
        language === "te"
          ? "తాతయ్య కోసం మృదువైన మరియు తేలికైన భోజనం. వెజ్ తాలి, పెరుగు అన్నం లేదా ఖిచ్డీ ఎంచుకోండి."
          : language === "hi"
          ? "दादाजी के लिए हल्का और नरम भोजन मेनू। वेज थाली, दही चावल या खिचड़ी चुनें।"
          : "Senior comfort meals. Choose Classic Veg Thali, Curd Rice, or Moong Dal Khichdi.";
      setLiveCaption(`“${mealsIntro}”`);
      handleToggleSpeech(mealsIntro, "domain-meals-intro");
    } else if (domain === "CARE_MEDS") {
      setPendingDraft(null);
      setShowLiveTracker(false);
      setShowMealSelection(false);
      setShowLiveMealTracker(false);
      setShowMedsConfirm(false);
      setShowMedsRefill(false);
      setShowMedsSchedule(true);
      const medsIntro =
        language === "te"
          ? "మందుల రీఫిల్ షెడ్యూల్. అపోలో ఫార్మసీ ద్వారా టెల్మిసార్టన్ లేదా మెట్‌ఫార్మిన్ రీఫిల్ చేయండి."
          : language === "hi"
          ? "दवाइयों का रीफ़िल शिड्यूल। अपोलो फार्मेसी से टेलमिसार्टन या मेटफॉर्मिन रीफ़िल करें।"
          : "Medicine refill schedule. Refill Telmisartan 40mg or Metformin 500mg from Apollo Pharmacy.";
      setLiveCaption(`“${medsIntro}”`);
      handleToggleSpeech(medsIntro, "domain-meds-intro");
    }
  };

  const handleLanguageChange = (nextLang: LanguageCode) => {
    stopSpeaking();
    setLanguage(nextLang);
    setLiveCaption(TRANSLATIONS[nextLang].listeningPlaceholder);
    setVoiceError(null);

    let updatedDraft = pendingDraft;
    if (pendingDraft) {
      const loc = localizeDestinationByHint(
        `${pendingDraft.destinationName} ${pendingDraft.destinationAddress}`,
        nextLang
      );
      if (loc.name) {
        updatedDraft = {
          ...pendingDraft,
          destinationName: loc.name,
          destinationLocality: loc.locality || pendingDraft.destinationLocality,
        };
        setPendingDraft(updatedDraft);
      }
    }

    // Immediately speak out the complete trip / vehicle details in the switched language
    speakLanguageCabDetails(nextLang, updatedDraft, bookingStep, activeRide);

    // Announce meal or medicine details if in those domains
    if (showMealSelection) {
      if (selectedMeal) {
        const mealName = nextLang === "te" ? selectedMeal.nameTe : nextLang === "hi" ? selectedMeal.nameHi : selectedMeal.nameEn;
        const rest = nextLang === "te" ? selectedMeal.restaurantTe : nextLang === "hi" ? selectedMeal.restaurantHi : selectedMeal.restaurantEn;
        const mealSpeech = nextLang === "te"
          ? `${rest} నుండి ${mealName}. మొత్తం ₹${selectedMeal.priceInr}, ${selectedMeal.deliveryMins} నిమిషాల్లో వస్తుంది. ఆర్డర్ ఖరారు చేయమంటారా?`
          : nextLang === "hi"
          ? `${rest} से ${mealName}। कुल ₹${selectedMeal.priceInr}, लगभग ${selectedMeal.deliveryMins} मिनट में पहुँचेगा। क्या ऑर्डर कन्फर्म करें?`
          : `${mealName} from ${rest}. Total is ${selectedMeal.priceInr} rupees, arrives in ${selectedMeal.deliveryMins} minutes. Shall I confirm?`;
        setLiveCaption(`“${mealSpeech}”`);
        toggleSpeech(mealSpeech, nextLang, preferences.speakerVolume, preferences.voiceSpeed, "meal-announce");
      }
    } else if (showMedsSchedule || showMedsConfirm) {
      const medName = selectedMedsData?.name || "Telmisartan 40mg";
      const price = selectedMedsData?.price || 140;
      const medSpeech = nextLang === "te"
        ? `అపోలో ఫార్మసీ నుండి ${medName} రీఫిల్. మొత్తం ₹${price}, రేపు ఉదయం 11:00 AM కి వస్తుంది.`
        : nextLang === "hi"
        ? `अपोलो फार्मेसी से ${medName} का रीफ़िल। कुल ₹${price}, कल सुबह 11:00 AM डिलीवरी।`
        : `Prescription refill for ${medName} from Apollo Pharmacy. Total is ${price} rupees, delivery tomorrow at 11:00 AM.`;
      setLiveCaption(`“${medSpeech}”`);
      toggleSpeech(medSpeech, nextLang, preferences.speakerVolume, preferences.voiceSpeed, "meds-announce");
    }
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
        setActiveDomain("RIDES");
        setShowMealSelection(false);
        setPendingDraft(buildDraftFromVoice(cleaned, intentData));
        setBookingStep("confirm-destination");
      } else if (
        intentData.intent === "emergency" ||
        intentData.intent === "call_family"
      ) {
        setPendingDraft(null);
        setShowLiveTracker(false);
        setShowMealSelection(false);
        setActiveTab("emergency-assistance");
      } else if (intentData.intent === "order_meal") {
        setActiveDomain("MEALS");
        setPendingDraft(null);
        setShowLiveTracker(false);
        setShowMealSelection(true);
        const lowerCleaned = cleaned.toLowerCase();
        if (lowerCleaned.includes("thali") || cleaned.includes("తాలి") || cleaned.includes("थाली")) {
          setSelectedMeal(MEAL_OPTIONS[0]);
        } else if (lowerCleaned.includes("curd") || lowerCleaned.includes("rice") || cleaned.includes("పెరుగు") || cleaned.includes("దహి") || cleaned.includes("दही")) {
          setSelectedMeal(MEAL_OPTIONS[1]);
        } else if (lowerCleaned.includes("khichdi") || cleaned.includes("ఖిచ్డీ") || cleaned.includes("खिचड़ी")) {
          setSelectedMeal(MEAL_OPTIONS[2]);
        }
      } else if (intentData.intent === "medicine_refill") {
        setActiveDomain("CARE_MEDS");
        setPendingDraft(null);
        setShowLiveTracker(false);
        setShowMealSelection(false);
        const lowerCleaned = cleaned.toLowerCase();
        if (lowerCleaned.includes("bp") || lowerCleaned.includes("telmisartan") || cleaned.includes("బీపీ") || cleaned.includes("రక్తపోటు") || cleaned.includes("बीपी")) {
          setSelectedMedsData({ id: "bp", name: "Telmisartan 40mg", price: 140 });
          setShowMedsSchedule(false);
          setShowMedsConfirm(true);
        } else if (lowerCleaned.includes("sugar") || lowerCleaned.includes("metformin") || lowerCleaned.includes("diabetes") || cleaned.includes("షుగర్") || cleaned.includes("शुगर")) {
          setSelectedMedsData({ id: "sugar", name: "Metformin 500mg", price: 110 });
          setShowMedsSchedule(false);
          setShowMedsConfirm(true);
        } else {
          setShowMedsConfirm(false);
          setShowMedsRefill(false);
          setShowMedsSchedule(true);
        }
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

    // Clear any pending silence commit timer
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

    // Silence any ongoing speech so it doesn't get picked up by mic
    stopSpeaking();

    // 1. Play immediate gentle start chime so user knows recording has started
    playChime("start");

    // 2. Start browser audio recorder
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

    // 3. Also start Web Speech API if supported for real-time live captions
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
            setLiveCaption(`“${combined}”`);

            // Debounced auto-commit: if user speaks and pauses for 1200ms, auto-process!
            if (silenceTimerRef.current) {
              clearTimeout(silenceTimerRef.current);
            }
            silenceTimerRef.current = setTimeout(() => {
              void stopListeningAndProcess(mode);
            }, 1200);
          }
        };

        recognition.onerror = () => {
          // If browser throws network error (like Brave Shields), we ignore it
          // because our WavAudioRecorder captures audio directly for backend transcription!
        };

        recognition.onend = () => {
          recognitionRef.current = null;
          // If browser finalized speech and we have transcript, auto-process immediately
          if (browserTranscriptRef.current && browserTranscriptRef.current.trim()) {
            if (silenceTimerRef.current) {
              clearTimeout(silenceTimerRef.current);
              silenceTimerRef.current = null;
            }
            void stopListeningAndProcess(mode);
          }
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
   * - Called when the user taps the mic button again, OR automatically after silence.
   * - Grabs browser transcript or recorded audio WAV blob.
   * - Sends to backend if needed and executes the booking intent.
   */
  const stopListeningAndProcess = async (
    mode: "normal" | "confirm" | "select" = "normal"
  ) => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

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
      playChime("stop");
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

    playChime("success");

    // Always display what the user spoke visibly on screen
    setUserSpokenText(spoken);
    setLiveCaption(`“${spoken}”`);

    if (showMealSelection) {
      const lower = spoken.toLowerCase();

      // If user is on Voice Confirmation screen, evaluate approval "Yes" or "No"
      if (selectedMeal) {
        const isYes =
          /\b(yes|yeah|yep|correct|confirm|order|proceed|haan|ha|avunu|sare|ok|okay)\b/i.test(
            lower
          ) ||
          /(అవును|సరే|సరైనదే|ఓకే|ఆర్డర్|నిర్ధారించండి|ఖరారు|हाँ|हां|जी|सही|ठीक|ऑर्डर|कन्फर्म)/.test(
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
          const mealName =
            language === "te"
              ? selectedMeal.nameTe
              : language === "hi"
              ? selectedMeal.nameHi
              : selectedMeal.nameEn;
          const confirmMsg =
            language === "te"
              ? `మీ భోజనం ఆర్డర్ ఖరారైంది! ${selectedMeal.restaurantTe} నుండి వేడి వేడి ${mealName} దాదాపు ${selectedMeal.deliveryMins} నిమిషాల్లో మీ ఇంటికి వస్తుంది. మొత్తం ${selectedMeal.priceInr} రూపాయలు.`
              : language === "hi"
              ? `आपका भोजन ऑर्डर स्वीकृत हो गया है! ${selectedMeal.restaurantHi} से गरमा-गरम ${mealName} लगभग ${selectedMeal.deliveryMins} मिनट में आपके घर पहुँचेगा। कुल ${selectedMeal.priceInr} रुपये।`
              : `Your food order is confirmed! Fresh ${selectedMeal.nameEn} from ${selectedMeal.restaurantEn} will arrive in ${selectedMeal.deliveryMins} minutes. Total is ${selectedMeal.priceInr} rupees.`;

          const newOrder: ActiveMealOrder = {
            id: `meal-${Date.now()}`,
            meal: selectedMeal,
            orderNumber: "284",
            status: "Kitchen",
            etaMinutes: 22,
            driverName: "Suresh M.",
            driverPhone: "+91 98000 11122",
            driverRating: "4.9",
            driverPhotoUrl:
              "https://lh3.googleusercontent.com/aida-public/AB6AXuA1vVDOiAx4kHjvb5PgcpnZX-dsD457JjwGYaTw28k_JChOFWv9rihTdhV15ABBrXQDG-fFtCDhBmSdJic0s033VVqYpZ660NvJWZPLR8k3lSWd_zZAxGupa6A2UKeeIBbYerEPP8jUS83APwtR98kI7aoNTE84c_1RZGYEljkVGnTOEPYfpuOXq3h08EDf5IERbxM-s_WYhwcJt_2JOptF1Qn_5UoBRKGt6CvhYOcR",
            guardianName: "Ananya",
            guardianPhone: "+91 98765 43210",
            driverNote: "Please ring bell twice & speak loudly.",
            placedAt: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          };

          setActiveMealOrder(newOrder);
          setLiveCaption(`“${confirmMsg}”`);
          handleToggleSpeech(confirmMsg, "meal-order-success");
          setIsProcessingVoice(false);
          setTimeout(() => {
            setShowMealSelection(false);
            setSelectedMeal(null);
            setShowLiveMealTracker(true);
          }, 1500);
          return;
        }

        if (isNo) {
          setSelectedMeal(null);
          setIsProcessingVoice(false);
          const cancelMsg =
            language === "te"
              ? "వంటకం ఎంపిక రద్దు చేయబడింది. వేరొక వంటకం ఎంచుకోండి."
              : language === "hi"
              ? "व्यंजन चयन रद्द किया गया। कृपया दूसरा व्यंजन चुनें।"
              : "Dish selection cancelled. Please choose another meal option below.";
          setLiveCaption(`“${cancelMsg}”`);
          handleToggleSpeech(cancelMsg, "meal-dish-cancelled");
          return;
        }
      }

      // If user is on Meal Selection screen, detect dish and advance to Confirmation
      const isThali =
        lower.includes("thali") ||
        spoken.includes("తాలి") ||
        spoken.includes("थाली");
      const isCurdRice =
        lower.includes("curd") ||
        lower.includes("rice") ||
        spoken.includes("పెరుగు") ||
        spoken.includes("అన్నం") ||
        spoken.includes("दही") ||
        spoken.includes("चावल");
      const isKhichdi =
        lower.includes("khichdi") ||
        lower.includes("moong") ||
        spoken.includes("ఖిచ్డీ") ||
        spoken.includes("పప్పు") ||
        spoken.includes("खिचड़ी") ||
        spoken.includes("मूँग");

      if (isThali || isCurdRice || isKhichdi) {
        const dish = isThali
          ? MEAL_OPTIONS[0]
          : isCurdRice
          ? MEAL_OPTIONS[1]
          : MEAL_OPTIONS[2];
        setSelectedMeal(dish);
        setIsProcessingVoice(false);
        return;
      }
    }

    if (showMedsSchedule) {
      const lower = spoken.toLowerCase();
      const isBp =
        lower.includes("bp") ||
        lower.includes("blood") ||
        lower.includes("pressure") ||
        lower.includes("telmisartan") ||
        spoken.includes("బీపీ") ||
        spoken.includes("రక్తపోటు") ||
        spoken.includes("बीपी");
      const isSugar =
        lower.includes("sugar") ||
        lower.includes("metformin") ||
        lower.includes("diabetes") ||
        spoken.includes("షుగర్") ||
        spoken.includes("డయాబెటిస్") ||
        spoken.includes("शुगर") ||
        spoken.includes("मधुमेह");

      if (isBp) {
        setSelectedMedsData({ id: "bp", name: "Telmisartan 40mg", price: 140 });
        setShowMedsSchedule(false);
        setShowMedsConfirm(true);
        setIsProcessingVoice(false);
        const confirmQuestion =
          language === "te"
            ? "అపోలో ఫార్మసీ నుండి ₹140 కు టెల్మిసార్టన్ 40ఎంజీ రీఫిల్ చేయమంటారా? అవును లేదా రద్దు చెప్పండి."
            : language === "hi"
            ? "क्या अपोलो फार्मेसी से ₹140 में टेलमिसार्टन 40mg रीफ़िल करूँ? हाँ या रद्द बोलें।"
            : "Refill Telmisartan 40mg from Apollo Pharmacy for 140 rupees? Say Yes to confirm or Cancel.";
        setLiveCaption(`“${confirmQuestion}”`);
        handleToggleSpeech(confirmQuestion, "meds-confirm-question");
        return;
      }

      if (isSugar) {
        setSelectedMedsData({ id: "sugar", name: "Metformin 500mg", price: 110 });
        setShowMedsSchedule(false);
        setShowMedsConfirm(true);
        setIsProcessingVoice(false);
        const confirmQuestion =
          language === "te"
            ? "ఫార్మ్‌ఈజీ నుండి ₹110 కు మెట్‌ఫార్మిన్ 500ఎంజీ రీఫిల్ చేయమంటారా? అవును లేదా రద్దు చెప్పండి."
            : language === "hi"
            ? "क्या फार्मईज़ी से ₹110 में मेटफॉर्मिन 500mg रीफ़िल करूँ? हाँ या रद्द बोलें।"
            : "Refill Metformin 500mg from PharmEasy for 110 rupees? Say Yes to confirm or Cancel.";
        setLiveCaption(`“${confirmQuestion}”`);
        handleToggleSpeech(confirmQuestion, "meds-confirm-question");
        return;
      }
    }

    if (showMedsConfirm) {
      const lower = spoken.toLowerCase();
      const isYes =
        /\b(yes|yeah|yep|correct|confirm|order|refill|proceed|haan|ha|avunu|sare|ok|okay)\b/i.test(
          lower
        ) ||
        /(అవును|సరే|సరైనదే|ఓకే|ఆర్డర్|నిర్ధారించండి|ఖరారు|రీఫిల్|హా|हाँ|हां|जी|सही|ठीक|ऑर्डर|कन्फर्म|रीफ़िल)/.test(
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
        setShowMedsConfirm(false);
        setShowMedsRefill(true);
        setIsProcessingVoice(false);
        const confirmMsg =
          language === "te"
            ? `మీ మందుల రీఫిల్ ఆర్డర్ ఖరారైంది! అపోలో ఫార్మసీ ద్వారా ప్యాక్ చేయబడింది, రేపు ఉదయం 11:00 గంటలకు చేరుకుంటుంది. మొత్తం ₹${selectedMedsData?.price || 140}.`
            : language === "hi"
            ? `आपकी दवा का रीफ़िल ऑर्डर स्वीकृत हो गया है! अपोलो फार्मेसी द्वारा जाँची गई है, कल सुबह 11:00 बजे डिलीवरी होगी। कुल ₹${selectedMedsData?.price || 140}।`
            : `Your medicine refill is confirmed! Verified by Apollo Pharmacy, delivery scheduled for tomorrow at 11:00 AM. Total is ${selectedMedsData?.price || 140} rupees.`;
        setLiveCaption(`“${confirmMsg}”`);
        handleToggleSpeech(confirmMsg, "meds-audio-update");
        return;
      }

      if (isNo) {
        setShowMedsConfirm(false);
        setShowMedsSchedule(true);
        setIsProcessingVoice(false);
        const cancelMsg =
          language === "te"
            ? "రీఫిల్ ఆర్డర్ రద్దు చేయబడింది. వేరొక మందు ఎంచుకోండి."
            : language === "hi"
            ? "रीफ़िल रद्द किया गया। कृपया दूसरी दवा चुनें।"
            : "Refill cancelled. Please choose another medicine.";
        setLiveCaption(`“${cancelMsg}”`);
        handleToggleSpeech(cancelMsg, "meds-cancelled");
        return;
      }
    }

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
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    if (wavRecorderRef.current) {
      wavRecorderRef.current.stop();
    }
    playChime("stop");
    setIsListening(false);
    setIsProcessingVoice(false);
  };

  const handleSpeakTabAction = () => {
    // If speaking, cancel assistant voice so user can speak immediately
    if (isSpeaking) {
      stopSpeaking();
    }

    // If on a secondary tab (saved-trips, emergency, profile), switch to travel-home
    // so the elder sees the live transcription, wave bars, and immediate feedback
    if (
      activeTab === "saved-trips" ||
      activeTab === "senior-profile" ||
      activeTab === "emergency-assistance" ||
      activeTab === "voice-assistant-active"
    ) {
      setActiveTab("travel-home");
    }

    // Determine current contextual listening mode:
    let currentMode: "normal" | "confirm" | "select" = "normal";
    if (pendingDraft && bookingStep === "confirm-destination") {
      currentMode = "confirm";
    } else if (pendingDraft && bookingStep === "select-vehicle") {
      currentMode = "select";
    }

    // Toggle voice listening: Tap 1 starts recording, Tap 2 finishes and processes
    handleToggleListening(currentMode);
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
    speakLanguageCabDetails(language, pendingDraft, "select-vehicle", activeRide);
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

    const targetDraft = pendingDraft;
    setActiveRide(newRide);
    setPendingDraft(null);
    setBookingStep("confirm-destination");
    setShowLiveTracker(true);

    const spacedOtp = otp.split("").join(" ");
    const localizedVeh = localizeVehicleName(vehicleType, language);
    const confirmMsg =
      language === "te"
        ? `మీ ${localizedVeh} బుకింగ్ పూర్తయింది! గమ్యం ${targetDraft.destinationName}, ప్రయాణ దూరం ${targetDraft.distanceKm} కిలోమీటర్లు. డ్రైవర్ రమేష్ కుమార్ ${etaMinutes} నిమిషాల్లో వస్తారు. ఛార్జ్ ${fareInr} రూపాయలు. డ్రైవర్‌కు చెప్పాల్సిన OTP ${spacedOtp}.`
        : language === "hi"
        ? `आपकी ${localizedVeh} बुक हो गई है! मंजिल ${targetDraft.destinationName}, यात्रा दूरी ${targetDraft.distanceKm} किलोमीटर है। ड्राइवर रमेश कुमार ${etaMinutes} मिनट में पहुँचेंगे। किराया ${fareInr} रुपये है। OTP ${spacedOtp} है।`
        : `Your ${localizedVeh} is booked to ${targetDraft.destinationName}, distance is ${targetDraft.distanceKm} km. Driver will arrive in ${etaMinutes} minutes. Fare is ${fareInr} rupees. OTP is ${spacedOtp}.`;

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
      <div className="relative min-h-screen">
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
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            stopListeningImmediately();
            setPendingDraft(null);
            setActiveTab(tab);
          }}
          onSpeakAction={handleSpeakTabAction}
          isListening={isListening}
          copy={copy}
          language={language}
        />
      </div>
    );
  }

  if (pendingDraft && bookingStep === "select-vehicle") {
    return (
      <div className="relative min-h-screen">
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
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            stopListeningImmediately();
            setPendingDraft(null);
            setActiveTab(tab);
          }}
          onSpeakAction={handleSpeakTabAction}
          isListening={isListening}
          copy={copy}
          language={language}
        />
      </div>
    );
  }

  if (activeRide && showLiveTracker) {
    return (
      <div className="relative min-h-screen">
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
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setShowLiveTracker(false);
            setActiveTab(tab);
          }}
          onSpeakAction={handleSpeakTabAction}
          isListening={isListening}
          copy={copy}
          language={language}
        />
      </div>
    );
  }

  if (showMealSelection) {
    if (selectedMeal) {
      return (
        <div className="relative min-h-screen">
          <MealConfirmView
            meal={selectedMeal}
            language={language}
            copy={copy}
            isListening={isListening}
            onLanguageChange={handleLanguageChange}
            onBack={() => {
              stopListeningImmediately();
              setSelectedMeal(null);
            }}
            onChangeDish={() => {
              stopListeningImmediately();
              setSelectedMeal(null);
            }}
            onConfirmOrder={() => {
              const newOrder: ActiveMealOrder = {
                id: `meal-${Date.now()}`,
                meal: selectedMeal,
                orderNumber: "284",
                status: "Kitchen",
                etaMinutes: 22,
                driverName: "Suresh M.",
                driverPhone: "+91 98000 11122",
                driverRating: "4.9",
                driverPhotoUrl:
                  "https://lh3.googleusercontent.com/aida-public/AB6AXuA1vVDOiAx4kHjvb5PgcpnZX-dsD457JjwGYaTw28k_JChOFWv9rihTdhV15ABBrXQDG-fFtCDhBmSdJic0s033VVqYpZ660NvJWZPLR8k3lSWd_zZAxGupa6A2UKeeIBbYerEPP8jUS83APwtR98kI7aoNTE84c_1RZGYEljkVGnTOEPYfpuOXq3h08EDf5IERbxM-s_WYhwcJt_2JOptF1Qn_5UoBRKGt6CvhYOcR",
                guardianName: "Ananya",
                guardianPhone: "+91 98765 43210",
                driverNote: "Please ring bell twice & speak loudly.",
                placedAt: new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              };
              setActiveMealOrder(newOrder);
              setTimeout(() => {
                setShowMealSelection(false);
                setSelectedMeal(null);
                setShowLiveMealTracker(true);
              }, 1400);
            }}
            onToggleListening={() => handleToggleListening("normal")}
            onToggleSpeech={handleToggleSpeech}
            isSpeaking={isSpeaking}
            speakingKey={speakingKey}
          />
          <BottomNav
            activeTab={activeTab}
            onSelectTab={(tab) => {
              stopListeningImmediately();
              setSelectedMeal(null);
              setShowMealSelection(false);
              setActiveTab(tab);
            }}
            onSpeakAction={handleSpeakTabAction}
            isListening={isListening}
            copy={copy}
            language={language}
          />
        </div>
      );
    }

    return (
      <div className="relative min-h-screen">
        <MealSelectView
          language={language}
          copy={copy}
          isListening={isListening}
          onLanguageChange={handleLanguageChange}
          onBack={() => {
            stopListeningImmediately();
            setShowMealSelection(false);
            setSelectedMeal(null);
          }}
          onSelectMeal={(m) => {
            stopListeningImmediately();
            setSelectedMeal(m);
          }}
          onToggleListening={() => handleToggleListening("normal")}
          onToggleSpeech={handleToggleSpeech}
          isSpeaking={isSpeaking}
          speakingKey={speakingKey}
        />
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            stopListeningImmediately();
            setSelectedMeal(null);
            setShowMealSelection(false);
            setActiveTab(tab);
          }}
          onSpeakAction={handleSpeakTabAction}
          isListening={isListening}
          copy={copy}
          language={language}
        />
      </div>
    );
  }

  if (activeMealOrder && showLiveMealTracker) {
    return (
      <div className="relative min-h-screen">
        <LiveMealTrackerView
          order={activeMealOrder}
          language={language}
          copy={copy}
          onLanguageChange={handleLanguageChange}
          onBack={() => {
            setShowLiveMealTracker(false);
            setActiveTab("travel-home");
          }}
          onShareFamily={() => {
            void fetch("/api/guardian/share", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                sessionId: activeMealOrder.id,
                guardian_name: activeMealOrder.guardianName,
                contact: activeMealOrder.guardianPhone,
                consent: true,
              }),
            }).catch(() => {});
          }}
          onCompleteDelivery={() => {
            setActiveMealOrder(null);
            setShowLiveMealTracker(false);
            setActiveTab("travel-home");
          }}
          onToggleSpeech={handleToggleSpeech}
          isSpeaking={isSpeaking}
          speakingKey={speakingKey}
        />
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setShowLiveMealTracker(false);
            setActiveTab(tab);
          }}
          onSpeakAction={handleSpeakTabAction}
          isListening={isListening}
          copy={copy}
          language={language}
        />
      </div>
    );
  }

  if (showMedsSchedule) {
    return (
      <div className="relative min-h-screen">
        <MedsScheduleView
          language={language}
          copy={copy}
          isListening={isListening}
          onLanguageChange={handleLanguageChange}
          onBack={() => {
            stopListeningImmediately();
            setShowMedsSchedule(false);
            setActiveTab("travel-home");
          }}
          onSelectRefill={(id, name, price) => {
            setSelectedMedsData({ id, name, price });
            setShowMedsSchedule(false);
            setShowMedsConfirm(true);
          }}
          onToggleListening={() => handleToggleListening("normal")}
          onToggleSpeech={handleToggleSpeech}
          isSpeaking={isSpeaking}
          speakingKey={speakingKey}
        />
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            stopListeningImmediately();
            setShowMedsSchedule(false);
            setActiveTab(tab);
          }}
          onSpeakAction={handleSpeakTabAction}
          isListening={isListening}
          copy={copy}
          language={language}
        />
      </div>
    );
  }

  if (showMedsConfirm) {
    return (
      <div className="relative min-h-screen">
        <MedsConfirmView
          language={language}
          copy={copy}
          isListening={isListening}
          onLanguageChange={handleLanguageChange}
          onBack={() => {
            stopListeningImmediately();
            setShowMedsConfirm(false);
            setShowMedsSchedule(true);
          }}
          onConfirmRefill={() => {
            stopListeningImmediately();
            setShowMedsConfirm(false);
            setShowMedsRefill(true);
            const confirmMsg =
              language === "te"
                ? `మీ మందుల రీఫిల్ ఆర్డర్ ఖరారైంది! అపోలో ఫార్మసీ ద్వారా ప్యాక్ చేయబడింది, రేపు ఉదయం 11:00 గంటలకు చేరుకుంటుంది. మొత్తం ₹${selectedMedsData?.price || 140}.`
                : language === "hi"
                ? `आपकी दवा का रीफ़िल ऑर्डर स्वीकृत हो गया है! अपोलो फार्मेसी द्वारा जाँची गई है, कल सुबह 11:00 बजे डिलीवरी होगी। कुल ₹${selectedMedsData?.price || 140}।`
                : `Your medicine refill is confirmed! Verified by Apollo Pharmacy, delivery scheduled for tomorrow at 11:00 AM. Total is ${selectedMedsData?.price || 140} rupees.`;
            setLiveCaption(`“${confirmMsg}”`);
            handleToggleSpeech(confirmMsg, "meds-audio-update");
          }}
          onCancelRefill={() => {
            stopListeningImmediately();
            setShowMedsConfirm(false);
            setShowMedsSchedule(true);
          }}
          onToggleListening={() => handleToggleListening("normal")}
          onToggleSpeech={handleToggleSpeech}
          isSpeaking={isSpeaking}
          speakingKey={speakingKey}
          medicineId={selectedMedsData?.id || "bp"}
          medicineName={selectedMedsData?.name || "Telmisartan 40mg"}
          priceInr={selectedMedsData?.price || 140}
        />
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            stopListeningImmediately();
            setShowMedsConfirm(false);
            setShowMedsSchedule(true);
            setActiveTab(tab);
          }}
          onSpeakAction={handleSpeakTabAction}
          isListening={isListening}
          copy={copy}
          language={language}
        />
      </div>
    );
  }

  if (showMedsRefill) {
    return (
      <div className="relative min-h-screen">
        <MedsRefillView
          language={language}
          copy={copy}
          isListening={isListening}
          onLanguageChange={handleLanguageChange}
          onBack={() => {
            stopListeningImmediately();
            setShowMedsRefill(false);
            setShowMedsSchedule(true);
          }}
          onToggleListening={() => handleToggleListening("normal")}
          onToggleSpeech={handleToggleSpeech}
          isSpeaking={isSpeaking}
          speakingKey={speakingKey}
          selectedMedName={selectedMedsData?.name || "Telmisartan 40mg"}
          selectedPrice={selectedMedsData?.price || 140}
        />
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            stopListeningImmediately();
            setShowMedsRefill(false);
            setActiveTab(tab);
          }}
          onSpeakAction={handleSpeakTabAction}
          isListening={isListening}
          copy={copy}
          language={language}
        />
      </div>
    );
  }

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <TopBar
        language={language}
        onLanguageChange={handleLanguageChange}
        onNavigate={setActiveTab}
        copy={copy}
        activeDomain={activeDomain}
        onDomainChange={handleDomainChange}
      />

      <main className="flex-1 flex flex-col relative w-full max-w-xl mx-auto px-4 pt-24 pb-72 bg-surface">
        {activeTab === "travel-home" && (
          <HomeView
            language={language}
            copy={copy}
            preferences={preferences}
            savedPlaces={savedPlaces}
            activeRide={activeRide}
            activeMealOrder={activeMealOrder}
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
            onOpenMeals={() => setShowMealSelection(true)}
            onOpenMealTracker={() => setShowLiveMealTracker(true)}
            onOpenMeds={() => setShowMedsSchedule(true)}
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
        language={language}
      />
    </div>
  );
}
