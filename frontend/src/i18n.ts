import { LanguageCode } from "./types";

export interface TranslationCopy {
  brandSubtitle: string;
  greetingTitle: string;
  greetingSubtitle: string;
  speakerVolume: string;
  autoListening: string;
  listeningActive: string;
  listeningPaused: string;
  listeningPlaceholder: string;
  speakClearlyHint: string;
  frequentPlacesTitle: string;
  oneTapDirectRide: string;
  currentLocationTitle: string;
  gpsHighAccuracy: string;
  tapToSpeakAnytime: string;
  tapToStopListening: string;
  voiceDockReassurance: string;
  emergencySosBtn: string;
  navHome: string;
  navTrips: string;
  navSpeak: string;
  navHelp: string;
  navAccount: string;
  placeLabels: {
    home: string;
    hospital: string;
    market: string;
    temple: string;
  };
  rideConfirmHeader: string;
  voiceRecognized: string;
  highConfidence: string;
  replaySpeech: string;
  speakingNow: string;
  autoReadEnabled: string;
  step2of3: string;
  confirmDestinationTitle: string;
  didYouSay: string;
  distanceLabel: string;
  estimatedLabel: string;
  readyForAnswerPrefix: string;
  yesWord: string;
  orWord: string;
  noWord: string;
  yesCorrectBtn: string;
  findingDriversBtn: string;
  noRespeakBtn: string;
  listeningYesOrNo: string;
  tapMicAnytime: string;
  tripToPrefix: string;
  voiceAssistantLabel: string;
  threeRidesReply: string;
  bestValueTag: string;
  fastestTag: string;
  selectWord: string;
  chooseAutoHintPrefix: string;
  chooseAutoPhrase: string;
  chooseCabPhrase: string;
  chooseAutoHintSuffix: string;
  listeningTapAnytime: string;
  micPausedHint: string;
  selectedSuffix: string;
  confirmingForPrefix: string;
  confirmRideTitle: string;
  pickupLabel: string;
  dropLabel: string;
  chooseVehicle: string;
  confirmBookBtn: string;
  cancelBtn: string;
  typeRequestLabel: string;
  typePlaceholder: string;
  sendVoiceBtn: string;
  quickCommandsLabel: string;
  quickCommands: string[];
  activeRideTitle: string;
  boardingOtp: string;
  arrivingIn: string;
  callDriver: string;
  shareFamily: string;
  sharedWithFamily: string;
  completeRide: string;
  cancelRide: string;
  tripsTitle: string;
  savedPlacesSection: string;
  addPlaceBtn: string;
  recentTripsTitle: string;
  bookAgain: string;
  helpTitle: string;
  helpSubtitle: string;
  sosEmergencyBanner: string;
  callNow: string;
  familyContactsTitle: string;
  shareLiveLocation: string;
  medicalIdTitle: string;
  accountTitle: string;
  accessibilityTitle: string;
  paymentTitle: string;
  languageTitle: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationCopy> = {
  en: {
    brandSubtitle: "Travel Home",
    greetingTitle: "Namaste, Dadaji!",
    greetingSubtitle: "Where would you like to go today?",
    speakerVolume: "Speaker volume",
    autoListening: "Auto-Listening",
    listeningActive: "Listening to your voice...",
    listeningPaused: "Ready for your voice",
    listeningPlaceholder: "“Say: Take me to Apollo Hospital...”",
    speakClearlyHint: "Speak clearly or tap any saved destination below",
    frequentPlacesTitle: "Frequent Safe Places",
    oneTapDirectRide: "1-Tap Direct Ride",
    currentLocationTitle: "Your Current Location",
    gpsHighAccuracy: "GPS High Accuracy",
    tapToSpeakAnytime: "Tap to Speak Anytime",
    tapToStopListening: "Listening... Tap to Stop",
    voiceDockReassurance:
      "I will listen, confirm the price, and call a verified cab for you.",
    emergencySosBtn: "Emergency Call / SOS",
    navHome: "Home",
    navTrips: "Trips",
    navSpeak: "Speak",
    navHelp: "Help",
    navAccount: "Account",
    placeLabels: {
      home: "Home",
      hospital: "Hospital",
      market: "Market",
      temple: "Temple",
    },
    rideConfirmHeader: "Ride Confirm",
    voiceRecognized: "Voice Recognized",
    highConfidence: "High Confidence",
    replaySpeech: "Replay Speech",
    speakingNow: "Speaking...",
    autoReadEnabled: "Auto-read enabled",
    step2of3: "Step 2 of 3",
    confirmDestinationTitle: "Confirm Destination",
    didYouSay: "Did you say:",
    distanceLabel: "Distance",
    estimatedLabel: "Estimated",
    readyForAnswerPrefix: "Ready for answer. Tap below or simply say",
    yesWord: "“Yes”",
    orWord: "or",
    noWord: "“No”",
    yesCorrectBtn: "YES, CORRECT",
    findingDriversBtn: "FINDING DRIVERS...",
    noRespeakBtn: "NO, RE-SPEAK",
    listeningYesOrNo: "Listening... “Yes” or “No”",
    tapMicAnytime: "You can tap the microphone anytime",
    tripToPrefix: "Trip to",
    voiceAssistantLabel: "Voice Assistant",
    threeRidesReply:
      "I found 3 rides for you. Auto is the quickest and cheapest.",
    bestValueTag: "BEST VALUE",
    fastestTag: "Fastest",
    selectWord: "Select",
    chooseAutoHintPrefix: "Say",
    chooseAutoPhrase: "“Choose Auto”",
    chooseCabPhrase: "“Choose Cab”",
    chooseAutoHintSuffix: "to select by voice.",
    listeningTapAnytime: "Listening • Tap mic anytime",
    micPausedHint: "Mic paused. Tap mic icon to speak.",
    selectedSuffix: "Selected!",
    confirmingForPrefix: "Confirming for",
    confirmRideTitle: "Confirm Your Ride",
    pickupLabel: "Pickup Location",
    dropLabel: "Going To",
    chooseVehicle: "Choose Ride Type",
    confirmBookBtn: "Confirm & Book Ride",
    cancelBtn: "Cancel",
    typeRequestLabel: "Or type where you want to go",
    typePlaceholder: "e.g., Take me to Apollo Hospital",
    sendVoiceBtn: "Ask RideGo",
    quickCommandsLabel: "Try saying or tapping",
    quickCommands: [
      "Take me to Apollo Hospital",
      "Book an auto to Rythu Bazaar",
      "Take me to Birla Mandir",
      "Call my daughter Priya",
    ],
    activeRideTitle: "Your Ride is On the Way",
    boardingOtp: "Boarding OTP",
    arrivingIn: "Arriving in",
    callDriver: "Call Driver",
    shareFamily: "Share Trip with Family",
    sharedWithFamily: "Shared with Priya",
    completeRide: "Finish Trip",
    cancelRide: "Cancel Ride",
    tripsTitle: "Saved Places & Trips",
    savedPlacesSection: "Your Saved Destinations",
    addPlaceBtn: "Add Saved Place",
    recentTripsTitle: "Recent Rides",
    bookAgain: "Book Again",
    helpTitle: "Emergency & Family Help",
    helpSubtitle: "Immediate support and 1-tap family alerts",
    sosEmergencyBanner: "Need Urgent Help?",
    callNow: "Call Now",
    familyContactsTitle: "Trusted Family & Doctors",
    shareLiveLocation: "Send Live Location Alert",
    medicalIdTitle: "Senior Medical ID",
    accountTitle: "Account & Accessibility",
    accessibilityTitle: "Voice & Reading Comfort",
    paymentTitle: "Ride Payment Method",
    languageTitle: "App & Voice Language",
  },
  te: {
    brandSubtitle: "సురక్షిత ప్రయాణం",
    greetingTitle: "నమస్తే, తాతయ్య గారు!",
    greetingSubtitle: "ఈరోజు మీరు ఎక్కడికి వెళ్లాలనుకుంటున్నారు?",
    speakerVolume: "స్పీకర్ వాల్యూమ్",
    autoListening: "ఆటో-లిజనింగ్",
    listeningActive: "మీ మాట వింటున్నాను...",
    listeningPaused: "మాట్లాడటానికి సిద్ధంగా ఉంది",
    listeningPlaceholder: "“చెప్పండి: అపోలో హాస్పిటల్‌కు తీసుకెళ్లండి...”",
    speakClearlyHint: "స్పష్టంగా మాట్లాడండి లేదా కింది ప్రదేశాన్ని నొక్కండి",
    frequentPlacesTitle: "తరచుగా వెళ్లే సురక్షిత ప్రదేశాలు",
    oneTapDirectRide: "1-ట్యాప్ డైరెక్ట్ రైడ్",
    currentLocationTitle: "మీ ప్రస్తుత స్థానం",
    gpsHighAccuracy: "GPS ఖచ్చితత్వం",
    tapToSpeakAnytime: "మాట్లాడటానికి నొక్కండి",
    tapToStopListening: "వింటున్నాను... ఆపడానికి నొక్కండి",
    voiceDockReassurance:
      "నేను విని, ధరను నిర్ధారించి, మీ కోసం సురక్షిత క్యాబ్‌ను పిలుస్తాను.",
    emergencySosBtn: "అత్యవసర కాల్ / SOS",
    navHome: "హోమ్",
    navTrips: "ప్రయాణాలు",
    navSpeak: "మాట్లాడు",
    navHelp: "సహాయం",
    navAccount: "ఖాతా",
    placeLabels: {
      home: "ఇల్లు",
      hospital: "ఆసుపత్రి",
      market: "మార్కెట్",
      temple: "దేవాలయం",
    },
    rideConfirmHeader: "రైడ్ నిర్ధారణ",
    voiceRecognized: "వాయిస్ గుర్తించబడింది",
    highConfidence: "అధిక ఖచ్చితత్వం",
    replaySpeech: "మళ్ళీ వినండి",
    speakingNow: "మాట్లాడుతున్నాను...",
    autoReadEnabled: "ఆటో-రీడ్ ఆన్",
    step2of3: "దశ 2 / 3",
    confirmDestinationTitle: "గమ్యస్థానాన్ని నిర్ధారించండి",
    didYouSay: "మీరు చెప్పింది ఇదేనా:",
    distanceLabel: "దూరం",
    estimatedLabel: "సమయం",
    readyForAnswerPrefix: "సమాధానానికి సిద్ధం. కింద నొక్కండి లేదా చెప్పండి",
    yesWord: "“అవును”",
    orWord: "లేదా",
    noWord: "“కాదు”",
    yesCorrectBtn: "అవును, సరైనదే",
    findingDriversBtn: "డ్రైవర్లను వెతుకుతున్నాం...",
    noRespeakBtn: "కాదు, మళ్ళీ చెప్పండి",
    listeningYesOrNo: "వింటున్నాను... “అవును” లేదా “కాదు”",
    tapMicAnytime: "మీరు ఎప్పుడైనా మైక్ నొక్కవచ్చు",
    tripToPrefix: "ప్రయాణం:",
    voiceAssistantLabel: "వాయిస్ అసిస్టెంట్",
    threeRidesReply:
      "మీ కోసం 3 రైడ్‌లు దొరికాయి. ఆటో త్వరగా వస్తుంది మరియు తక్కువ ధర.",
    bestValueTag: "బెస్ట్ వాల్యూ",
    fastestTag: "వేగవంతమైనది",
    selectWord: "ఎంచుకోండి:",
    chooseAutoHintPrefix: "వాయిస్‌తో ఎంచుకోవడానికి",
    chooseAutoPhrase: "“ఆటో ఎంచుకో”",
    chooseCabPhrase: "“క్యాబ్ ఎంచుకో”",
    chooseAutoHintSuffix: "అని చెప్పండి.",
    listeningTapAnytime: "వింటున్నాను • మైక్ నొక్కండి",
    micPausedHint: "మైక్ ఆగింది. మాట్లాడటానికి మైక్ నొక్కండి.",
    selectedSuffix: "ఎంచుకోబడింది!",
    confirmingForPrefix: "నిర్ధారిస్తున్నాం:",
    confirmRideTitle: "మీ రైడ్‌ను నిర్ధారించండి",
    pickupLabel: "పికప్ స్థలం",
    dropLabel: "గమ్యస్థానం",
    chooseVehicle: "వాహనం ఎంచుకోండి",
    confirmBookBtn: "నిర్ధారించి బుక్ చేయండి",
    cancelBtn: "రద్దు చేయండి",
    typeRequestLabel: "లేదా ఎక్కడికి వెళ్లాలో టైప్ చేయండి",
    typePlaceholder: "ఉదా: అపోలో హాస్పిటల్‌కు క్యాబ్ బుక్ చేయండి",
    sendVoiceBtn: "రైడ్ అడగండి",
    quickCommandsLabel: "ఇలా చెప్పి చూడండి",
    quickCommands: [
      "అపోలో హాస్పిటల్‌కు తీసుకెళ్లండి",
      "రైతు బజార్‌కు ఆటో బుక్ చేయండి",
      "బిర్లా మందిర్‌కు వెళ్లాలి",
      "మా అమ్మాయి ప్రియకు కాల్ చేయండి",
    ],
    activeRideTitle: "మీ క్యాబ్ వస్తోంది",
    boardingOtp: "రైడ్ OTP",
    arrivingIn: "చేరుకునే సమయం",
    callDriver: "డ్రైవర్‌కు కాల్",
    shareFamily: "కుటుంబానికి షేర్ చేయండి",
    sharedWithFamily: "ప్రియకు షేర్ చేయబడింది",
    completeRide: "ప్రయాణం ముగించు",
    cancelRide: "రైడ్ రద్దు",
    tripsTitle: "సేవ్ చేసిన ప్రదేశాలు & ప్రయాణాలు",
    savedPlacesSection: "మీ సేవ్ చేసిన ప్రదేశాలు",
    addPlaceBtn: "కొత్త ప్రదేశం జోడించండి",
    recentTripsTitle: "ఇటీవలి ప్రయాణాలు",
    bookAgain: "మళ్ళీ బుక్ చేయండి",
    helpTitle: "అత్యవసర & కుటుంబ సహాయం",
    helpSubtitle: "తక్షణ సహాయం మరియు కుటుంబ అలర్ట్‌లు",
    sosEmergencyBanner: "అత్యవసర సహాయం కావాలా?",
    callNow: "ఇప్పుడే కాల్ చేయండి",
    familyContactsTitle: "నమ్మకమైన కుటుంబం & డాక్టర్",
    shareLiveLocation: "లైవ్ లొకేషన్ పంపండి",
    medicalIdTitle: "సీనియర్ మెడికల్ కార్డ్",
    accountTitle: "ఖాతా & సౌకర్యాలు",
    accessibilityTitle: "వాయిస్ & చదవడానికి సౌకర్యం",
    paymentTitle: "చెల్లింపు విధానం",
    languageTitle: "యాప్ & వాయిస్ భాష",
  },
  hi: {
    brandSubtitle: "सुरक्षित सफ़र",
    greetingTitle: "नमस्ते, दादाजी!",
    greetingSubtitle: "आज आप कहाँ जाना चाहेंगे?",
    speakerVolume: "स्पीकर आवाज़",
    autoListening: "ऑटो-लिसनिंग",
    listeningActive: "आपकी आवाज़ सुन रहा हूँ...",
    listeningPaused: "बोलने के लिए तैयार",
    listeningPlaceholder: "“बोलें: मुझे अपोलो हॉस्पिटल ले चलो...”",
    speakClearlyHint: "साफ़ बोलें या नीचे किसी सुरक्षित जगह पर टैप करें",
    frequentPlacesTitle: "अक्सर जाने वाली सुरक्षित जगहें",
    oneTapDirectRide: "1-टैप सीधी राइड",
    currentLocationTitle: "आपका वर्तमान स्थान",
    gpsHighAccuracy: "GPS सटीक लोकेशन",
    tapToSpeakAnytime: "बोलने के लिए टैप करें",
    tapToStopListening: "सुन रहा हूँ... रोकने के लिए टैप करें",
    voiceDockReassurance:
      "मैं आपकी बात सुनूँगा, किराया बताऊँगा और आपके लिए सत्यापित कैब बुलाऊँगा।",
    emergencySosBtn: "आपातकालीन कॉल / SOS",
    navHome: "होम",
    navTrips: "यात्राएँ",
    navSpeak: "बोलें",
    navHelp: "मदद",
    navAccount: "खाता",
    placeLabels: {
      home: "घर",
      hospital: "अस्पताल",
      market: "बाज़ार",
      temple: "मंदिर",
    },
    rideConfirmHeader: "राइड कन्फर्म",
    voiceRecognized: "आवाज़ पहचान ली गई",
    highConfidence: "सटीक मिलान",
    replaySpeech: "फिर से सुनें",
    speakingNow: "बोल रहा हूँ...",
    autoReadEnabled: "ऑटो-रीड चालू",
    step2of3: "चरण 2 / 3",
    confirmDestinationTitle: "गंतव्य की पुष्टि करें",
    didYouSay: "क्या आपने यह कहा:",
    distanceLabel: "दूरी",
    estimatedLabel: "अनुमानित समय",
    readyForAnswerPrefix: "जवाब के लिए तैयार। नीचे टैप करें या बोलें",
    yesWord: "“हाँ”",
    orWord: "या",
    noWord: "“नहीं”",
    yesCorrectBtn: "हाँ, बिल्कुल सही",
    findingDriversBtn: "ड्राइवर ढूँढ रहे हैं...",
    noRespeakBtn: "नहीं, फिर से बोलें",
    listeningYesOrNo: "सुन रहा हूँ... “हाँ” या “नहीं”",
    tapMicAnytime: "आप कभी भी माइक पर टैप कर सकते हैं",
    tripToPrefix: "यात्रा:",
    voiceAssistantLabel: "वॉइस असिस्टेंट",
    threeRidesReply:
      "मुझे आपके लिए 3 राइड मिली हैं। ऑटो सबसे तेज़ और सबसे सस्ता है।",
    bestValueTag: "सबसे किफ़ायती",
    fastestTag: "सबसे तेज़",
    selectWord: "चुनें:",
    chooseAutoHintPrefix: "आवाज़ से चुनने के लिए बोलें",
    chooseAutoPhrase: "“ऑटो चुनो”",
    chooseCabPhrase: "“कैब चुनो”",
    chooseAutoHintSuffix: "",
    listeningTapAnytime: "सुन रहा हूँ • कभी भी माइक टैप करें",
    micPausedHint: "माइक रुका हुआ है। बोलने के लिए माइक टैप करें।",
    selectedSuffix: "चुना गया!",
    confirmingForPrefix: "बुक कर रहे हैं:",
    confirmRideTitle: "अपनी राइड कन्फर्म करें",
    pickupLabel: "पिकअप स्थान",
    dropLabel: "गंतव्य स्थान",
    chooseVehicle: "वाहन चुनें",
    confirmBookBtn: "कन्फर्म करें और बुक करें",
    cancelBtn: "रद्द करें",
    typeRequestLabel: "या लिखकर बताएं कि कहाँ जाना है",
    typePlaceholder: "जैसे: मुझे अपोलो हॉस्पिटल ले चलो",
    sendVoiceBtn: "राइडगो से पूछें",
    quickCommandsLabel: "बोलकर या टैप करके आज़माएँ",
    quickCommands: [
      "मुझे अपोलो हॉस्पिटल ले चलो",
      "रैतु बाज़ार के लिए ऑटो बुक करो",
      "बिरला मंदिर जाना है",
      "मेरी बेटी प्रिया को कॉल करो",
    ],
    activeRideTitle: "आपकी कैब आ रही है",
    boardingOtp: "बोर्डिंग OTP",
    arrivingIn: "पहुँचने का समय",
    callDriver: "ड्राइवर को कॉल",
    shareFamily: "परिवार के साथ शेयर करें",
    sharedWithFamily: "प्रिया के साथ शेयर किया गया",
    completeRide: "यात्रा पूरी करें",
    cancelRide: "राइड रद्द करें",
    tripsTitle: "सेव की गई जगहें और यात्राएँ",
    savedPlacesSection: "आपकी सुरक्षित जगहें",
    addPlaceBtn: "नई जगह जोड़ें",
    recentTripsTitle: "हाल की यात्राएँ",
    bookAgain: "फिर से बुक करें",
    helpTitle: "आपातकालीन और पारिवारिक मदद",
    helpSubtitle: "तुरंत सहायता और 1-टैप परिवार अलर्ट",
    sosEmergencyBanner: "तुरंत मदद चाहिए?",
    callNow: "अभी कॉल करें",
    familyContactsTitle: "विश्वसनीय परिवार और डॉक्टर",
    shareLiveLocation: "लाइव लोकेशन अलर्ट भेजें",
    medicalIdTitle: "सीनियर मेडिकल आईडी",
    accountTitle: "खाता और सुविधा सेटिंग्स",
    accessibilityTitle: "आवाज़ और पढ़ने की सुविधा",
    paymentTitle: "राइड भुगतान तरीका",
    languageTitle: "ऐप और आवाज़ की भाषा",
  },
};
