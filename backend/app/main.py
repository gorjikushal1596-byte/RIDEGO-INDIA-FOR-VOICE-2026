# main.py - RideGo Voice Ride Assistant (FastAPI backend)
# In-memory booking engine supporting English, Hindi, and Telugu voice turns.
# Built for elderly accessibility with high contrast cards & voice prompts.
from __future__ import annotations

import io
import random
import re
import uuid
import wave
from datetime import datetime, timedelta, timezone
from enum import Enum
from typing import Any, Dict, List, Optional, Tuple

import uvicorn
from fastapi import FastAPI, HTTPException, Query, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Initialize FastAPI application
app = FastAPI(
    title="RideGo API",
    description="Local voice ride booking prototype for elderly commuters",
    version="1.1.0",
)

# Allow frontend running on localhost:3000 / 5173
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SUPPORTED_LANGUAGES = {"en", "hi", "te"}
SESSION_TTL_MINUTES = 30  # inactive sessions expire after 30 mins


# State machine stages for the booking flow
class RideState(str, Enum):
    IDLE = "IDLE"
    DESTINATION_CONFIRM = "DESTINATION_CONFIRM"
    PICKUP_CONFIRM = "PICKUP_CONFIRM"
    RIDE_SELECT = "RIDE_SELECT"
    FINAL_APPROVAL = "FINAL_APPROVAL"
    BOOKED = "BOOKED"


class SessionStartRequest(BaseModel):
    user_name: str = Field(default="Guest", min_length=1, max_length=80)
    language: str = Field(default="en", pattern="^(en|hi|te)$")
    pickup_location: str = Field(default="Home", max_length=160)


class SavedPlaceItem(BaseModel):
    label: Optional[str] = None
    address: Optional[str] = None


class VoiceIntentRequest(BaseModel):
    transcript: str = Field(min_length=1, max_length=1000)
    language: str = Field(default="en", pattern="^(en|hi|te)$")
    currentLocation: Optional[str] = "Road 12, Banjara Hills, Hyderabad"
    savedPlaces: Optional[List[SavedPlaceItem]] = None


class VoiceIntentResponse(BaseModel):
    # intent type: book_ride, emergency, call_family, info
    intent: str
    destinationName: str = ""
    destinationAddress: str = ""
    vehicleType: str = "Auto"
    estimatedFareInr: int = 120
    etaMinutes: int = 4
    contactTarget: Optional[str] = None
    spokenReply: str


class VoiceTurnRequest(BaseModel):
    # accept either transcript or speechText depending on which STT module triggered
    sessionId: Optional[str] = Field(default=None)
    session_id: Optional[str] = Field(default=None)
    transcript: Optional[str] = Field(default=None, max_length=1000)
    speechText: Optional[str] = Field(default=None, max_length=1000)
    currentLanguage: Optional[str] = Field(default=None, pattern="^(en|hi|te)$")
    language: Optional[str] = Field(default=None, pattern="^(en|hi|te)$")
    active_domain: Optional[str] = Field(default=None)


class GuardianShareRequest(BaseModel):
    sessionId: Optional[str] = Field(default=None)
    session_id: Optional[str] = Field(default=None)
    guardian_name: str = Field(min_length=1, max_length=80)
    contact: str = Field(min_length=1, max_length=120)
    consent: bool = True
    domain: Optional[str] = None


class RideOption(BaseModel):
    # simulated aggregator ride tier
    ride_id: str
    vehicle: str
    fare_inr: int
    eta_minutes: int
    trip_duration_minutes: int
    driver_name: str
    vehicle_number: str
    description: str


class VisualCard(BaseModel):
    # card schema sent to frontend along with speech
    type: str = "information"
    card_type: str = "INFORMATION_CARD"
    title: str = ""
    message: str = ""
    state: str = ""
    actions: List[str] = Field(default_factory=list)
    options: List[Dict[str, Any]] = Field(default_factory=list)
    data: Dict[str, Any] = Field(default_factory=dict)
    accessibility: Dict[str, Any] = Field(default_factory=dict)


class TurnResponse(BaseModel):
    # standard response for audio / text turn
    sessionId: str
    session_id: Optional[str] = None
    state: Any
    current_state: Optional[str] = None
    spoken_text: str
    visual_card: VisualCard
    language: str
    active_domain: str = "RIDES"

    def model_post_init(self, __context: Any) -> None:
        if not self.session_id:
            self.session_id = self.sessionId
        if not self.current_state:
            self.current_state = str(self.state.value if hasattr(self.state, "value") else self.state)


class SessionData(BaseModel):
    # in-memory store per user session (cleared on restart)
    session_id: str
    user_name: str
    language: str
    state: Any = RideState.IDLE
    pickup: str = "Home"
    destination: Optional[str] = None
    selected_ride: Optional[Dict[str, Any]] = None
    ride_options: List[Dict[str, Any]] = Field(default_factory=list)
    booking: Optional[Dict[str, Any]] = None
    last_spoken: str = ""
    created_at: str = ""
    updated_at: str = ""
    active_domain: str = "RIDES"
    selected_meal: Optional[Dict[str, Any]] = None
    meal_order: Optional[Dict[str, Any]] = None
    selected_med: Optional[Dict[str, Any]] = None
    med_order: Optional[Dict[str, Any]] = None


# Localized audio prompts and text templates
PHRASES: Dict[str, Dict[str, str]] = {
    "en": {
        "welcome": "Hello {name}! Welcome to RideGo. Where would you like to go today?",
        "ask_destination": "Please tell me your destination. For example, say 'Take me to the hospital.'",
        "confirm_dest": "You want to go to {destination}. Is that correct?",
        "confirm_pickup": "Your pickup is set to {pickup}. Is that right?",
        "ask_new_dest": "Sure, where would you like to go instead?",
        "ask_new_pickup": "No problem. Where should I pick you up?",
        "show_options": "Here are three ride choices. Which one do you prefer?",
        "describe_auto": "Auto rickshaw – cheapest and quickest. Fare: {fare} rupees, arrives in {eta} minutes.",
        "describe_mini": "Mini hatchback with AC. Fare: {fare} rupees, arrives in {eta} minutes.",
        "describe_sedan": "Sedan with AC and extra legroom. Fare: {fare} rupees, arrives in {eta} minutes.",
        "approval": "{vehicle} from {pickup} to {destination}. Fare is {fare} rupees. The driver will arrive in about {eta} minutes. Shall I confirm this ride?",
        "booked": "Your demo ride is booked! Driver {driver} in vehicle {vehicle_num} is on the way. Stay safe!",
        "cancelled": "No problem, I have cancelled everything. Say a destination whenever you are ready.",
        "not_understood": "Sorry, I did not catch that. Could you please say it again slowly?",
        "clarify": "I am not quite sure what you mean. Could you rephrase that for me?",
        "help_idle": "Just tell me where you want to go. For example, 'Take me to the railway station.'",
        "help_dest": "Please say Yes if the destination is correct, or tell me a new destination.",
        "help_pickup": "Say Yes to keep the current pickup, or tell me a new pickup address.",
        "help_ride": "Choose a ride by saying Auto, Mini, or Sedan. I will explain each one if you want.",
        "help_approval": "Say Confirm to book this ride, or say Cancel to start over.",
        "help_booked": "Your ride is booked. You can share it with a family member or start a new booking.",
        "repeat": "Let me repeat: {message}",
        "already_booked": "You already have a booking in this session. Start a new session for another ride.",
        "reset_done": "Session reset. Where would you like to go?",
        "lang_switched": "Language changed to English.",
        "recommend_cheap": "The cheapest option is the {vehicle} at {fare} rupees.",
        "recommend_comfort": "The most comfortable option is the {vehicle} at {fare} rupees.",
        "rejection": "No worries. What would you like to change?",
    },
    "hi": {
        "welcome": "नमस्ते {name}! RideGo में आपका स्वागत है। आज आप कहाँ जाना चाहेंगे?",
        "ask_destination": "कृपया अपनी मंजिल बताएँ। जैसे, 'मुझे अस्पताल ले चलो।'",
        "confirm_dest": "आप {destination} जाना चाहते हैं। क्या यह सही है?",
        "confirm_pickup": "आपका पिकअप {pickup} है। क्या यह ठीक है?",
        "ask_new_dest": "ठीक है, आप कहाँ जाना चाहेंगे?",
        "ask_new_pickup": "कोई बात नहीं। आपको कहाँ से उठाना चाहिए?",
        "show_options": "तीन सवारी विकल्प हैं। कौन सा चुनेंगे?",
        "describe_auto": "ऑटो रिक्शा – सबसे सस्ता। किराया: {fare} रुपये, {eta} मिनट में आएगा।",
        "describe_mini": "मिनी हैचबैक, AC के साथ। किराया: {fare} रुपये, {eta} मिनट में आएगा।",
        "describe_sedan": "सेडान, AC और ज्यादा जगह। किराया: {fare} रुपये, {eta} मिनट में आएगा।",
        "approval": "{vehicle}, {pickup} से {destination} तक। किराया {fare} रुपये है। ड्राइवर करीब {eta} मिनट में आएगा। बुक करूँ?",
        "booked": "बुकिंग हो गई! ड्राइवर {driver}, गाड़ी नंबर {vehicle_num}, रास्ते में हैं। ध्यान रखें!",
        "cancelled": "कोई बात नहीं, सब रद्द कर दिया। जब चाहें मंजिल बताएँ।",
        "not_understood": "माफ़ कीजिए, समझ नहीं आया। क्या आप धीरे से फिर बोल सकते हैं?",
        "clarify": "मुझे पूरा समझ नहीं आया। कृपया दोबारा बताएँ।",
        "help_idle": "बस बताइए कहाँ जाना है। जैसे, 'मुझे रेलवे स्टेशन ले चलो।'",
        "help_dest": "अगर मंजिल सही है तो 'हाँ' कहें, या नई मंजिल बताएँ।",
        "help_pickup": "'हाँ' कहें अगर पिकअप सही है, या नया पता बताएँ।",
        "help_ride": "ऑटो, मिनी, या सेडान में से चुनें। मैं हर एक समझा सकता हूँ।",
        "help_approval": "बुक करने के लिए 'कन्फर्म' कहें, या 'कैंसल' कहें।",
        "help_booked": "बुकिंग हो चुकी है। परिवार को शेयर कर सकते हैं या नई बुकिंग शुरू करें।",
        "repeat": "फिर से सुनिए: {message}",
        "already_booked": "इस सत्र में पहले से बुकिंग है। नई बुकिंग के लिए नया सत्र शुरू करें।",
        "reset_done": "सत्र रीसेट हो गया। कहाँ जाना चाहेंगे?",
        "lang_switched": "भाषा हिंदी में बदल दी गई।",
        "recommend_cheap": "सबसे सस्ता विकल्प {vehicle} है, किराया {fare} रुपये।",
        "recommend_comfort": "सबसे आरामदायक विकल्प {vehicle} है, किराया {fare} रुपये।",
        "rejection": "कोई बात नहीं। आप क्या बदलना चाहेंगे?",
    },
    "te": {
        "welcome": "నమస్కారం {name}! RideGo కి స్వాగతం. ఈ రోజు ఎక్కడికి వెళ్ళాలి?",
        "ask_destination": "దయచేసి మీ గమ్యస్థానం చెప్పండి. ఉదాహరణకు, 'నన్ను హాస్పిటల్‌కి తీసుకెళ్ళు.'",
        "confirm_dest": "మీరు {destination} కి వెళ్ళాలనుకుంటున్నారు. ఇది కరెక్ట్ ఆ?",
        "confirm_pickup": "మీ పికప్ {pickup} గా సెట్ చేశాం. ఇది ఓకే నా?",
        "ask_new_dest": "సరే, ఎక్కడికి వెళ్ళాలనుకుంటున్నారు?",
        "ask_new_pickup": "పర్లేదు. ఎక్కడ నుండి పిక్ అప్ చేయాలి?",
        "show_options": "మూడు రైడ్ ఆప్షన్లు ఉన్నాయి. ఏది ఇష్టం?",
        "describe_auto": "ఆటో రిక్షా – అతి తక్కువ ధర. ఛార్జ్: {fare} రూపాయలు, {eta} నిమిషాల్లో వస్తుంది.",
        "describe_mini": "మినీ హ్యాచ్‌బ్యాక్, AC తో. ఛార్జ్: {fare} రూపాయలు, {eta} నిమిషాల్లో వస్తుంది.",
        "describe_sedan": "సెడాన్, AC మరియు ఎక్కువ స్థలం. ఛార్జ్: {fare} రూపాయలు, {eta} నిమిషాల్లో వస్తుంది.",
        "approval": "{vehicle}, {pickup} నుండి {destination} కి. ఛార్జ్ {fare} రూపాయలు. డ్రైవర్ దాదాపు {eta} నిమిషాల్లో వస్తారు. బుక్ చేయమంటారా?",
        "booked": "బుకింగ్ అయింది! డ్రైవర్ {driver}, వాహనం {vehicle_num}, దారిలో ఉన్నారు. జాగ్రత్త!",
        "cancelled": "పర్లేదు, అంతా రద్దు చేశాం. మీకు రెడీ అయినప్పుడు గమ్యం చెప్పండి.",
        "not_understood": "క్షమించండి, అర్థం కాలేదు. దయచేసి నెమ్మదిగా మళ్ళీ చెప్పగలరా?",
        "clarify": "నాకు పూర్తిగా అర్థం కాలేదు. దయచేసి మరోసారి చెప్పండి.",
        "help_idle": "ఎక్కడికి వెళ్ళాలో చెప్పండి. ఉదాహరణకు, 'నన్ను రైల్వే స్టేషన్‌కి తీసుకెళ్ళు.'",
        "help_dest": "గమ్యం సరైనదైతే 'అవును' చెప్పండి, లేదా కొత్త గమ్యం చెప్పండి.",
        "help_pickup": "పికప్ సరైనదైతే 'అవును' చెప్పండి, లేదా కొత్త అడ్రస్ చెప్పండి.",
        "help_ride": "ఆటో, మినీ, లేదా సెడాన్ ఎంచుకోండి. ప్రతిదాన్ని వివరిస్తాను.",
        "help_approval": "రైడ్ బుక్ చేయడానికి 'కన్ఫర్మ్' చెప్పండి, లేదా 'కాన్సిల్' చెప్పండి.",
        "help_booked": "బుకింగ్ అయింది. కుటుంబానికి షేర్ చేయవచ్చు లేదా కొత్త బుకింగ్ చేయవచ్చు.",
        "repeat": "మళ్ళీ చెబుతాను: {message}",
        "already_booked": "ఈ సెషన్‌లో ఇప్పటికే బుకింగ్ ఉంది. మరొక రైడ్ కోసం కొత్త సెషన్ ప్రారంభించండి.",
        "reset_done": "సెషన్ రీసెట్ అయింది. ఎక్కడికి వెళ్ళాలి?",
        "lang_switched": "భాష తెలుగులోకి మారింది.",
        "recommend_cheap": "అతి తక్కువ ధర ఆప్షన్ {vehicle}, ఛార్జ్ {fare} రూపాయలు.",
        "recommend_comfort": "అత్యంత సుఖమైన ఆప్షన్ {vehicle}, ఛార్జ్ {fare} రూపాయలు.",
        "rejection": "పర్లేదు. ఏం మార్చాలనుకుంటున్నారు?",
    },
}


def say(lang: str, key: str, **kwargs: Any) -> str:
    # safe template lookup with fallback to english
    phrases = PHRASES.get(lang, PHRASES["en"])
    template = phrases.get(key, PHRASES["en"].get(key, ""))
    try:
        return template.format(**kwargs)
    except (KeyError, IndexError):
        return template


# Intent classifier result container
class IntentResult:
    __slots__ = ("type", "confidence", "value")

    def __init__(self, itype: str, confidence: float, value: Optional[str] = None):
        self.type = itype
        self.confidence = confidence
        self.value = value

    def __repr__(self) -> str:
        return f"Intent({self.type}, {self.confidence:.2f}, {self.value!r})"


class IntentEngine:
    # Multilingual rule-based intent parser for EN, HI, TE.
    # Scores intents with confidence 0.0 to 1.0 based on matched patterns.

    # Cancel patterns (English, Hindi, Telugu)
    _cancel_en = re.compile(
        r"\b(cancel|nevermind|never\s*mind|abort|quit|no\s*thanks|forget\s*it|don'?t\s*book|stop)\b",
        re.I,
    )
    _cancel_hi = re.compile(
        r"(रद्द|कैंसल|बंद\s*करो|नहीं\s*चाहिए|मत\s*करो|रहने\s*दो|बुकिंग\s*छोड़\s*दो)",
        re.I,
    )
    _cancel_te = re.compile(
        r"(రద్దు|కాన్సిల్|ఆపండి|వద్దు|ఆపు|చేయవద్దు)",
        re.I,
    )

    # Confirm patterns
    _confirm_en = re.compile(
        r"\b(yes|yeah|yep|yup|sure|confirm|correct|right|ok(ay)?|go\s*ahead|book\s*(it)?|do\s*it|absolutely|definitely|please)\b",
        re.I,
    )
    _confirm_hi = re.compile(
        r"(हाँ|हां|जी|जी\s*हाँ|ठीक\s*है|सही|बिल्कुल|ओके|हो|कर\s*दो|बुक\s*करो|कन्फर्म)",
        re.I,
    )
    _confirm_te = re.compile(
        r"(అవును|సరే|ఓకే|కరెక్ట్|అది\s*సరే|బుక్\s*చేయండి|కన్ఫర్మ్|చేయండి)",
        re.I,
    )

    # Rejection keywords ("no, not that")
    _reject_en = re.compile(r"\b(no|nope|nah|wrong|incorrect|not\s*right|change)\b", re.I)
    _reject_hi = re.compile(r"(नहीं|ना|गलत|यह\s*नहीं|बदलो|बदल\s*दो)", re.I)
    _reject_te = re.compile(r"(కాదు|లేదు|తప్పు|మార్చండి|మార్చు)", re.I)

    # Help patterns
    _help_en = re.compile(r"\b(help|what\s*do\s*i\s*(do|say)|how|guide|explain|options)\b", re.I)
    _help_hi = re.compile(r"(मदद|सहायता|क्या\s*करूँ|कैसे|समझाओ|बताओ)", re.I)
    _help_te = re.compile(r"(సహాయం|హెల్ప్|ఏం\s*చేయాలి|ఎలా|వివరించు|చెప్పండి)", re.I)

    # Repeat request patterns
    _repeat_en = re.compile(
        r"\b(repeat|say\s*again|come\s*again|pardon|what|sorry\s*what|once\s*more|didn'?t\s*(hear|catch|get))\b",
        re.I,
    )
    _repeat_hi = re.compile(r"(फिर\s*से|दोबारा|दुबारा|क्या\s*बोला|समझ\s*नहीं\s*आया|एक\s*बार\s*और)", re.I)
    _repeat_te = re.compile(r"(మళ్ళీ|మళ్లీ|ఏమన్నారు|అర్థం\s*కాలేదు|ఇంకోసారి)", re.I)

    # Language switcher
    _lang_switch = re.compile(
        r"\b(?:speak\s+in\s+|switch\s+to\s+|change\s+(?:to\s+)?language\s+)?"
        r"(english|hindi|telugu)\b"
        r"|(?:हिंदी|हिन्दी)\s*(?:में|मे)\s*(?:बोलो|बात\s*करो)?"
        r"|(?:తెలుగు)\s*(?:లో)?\s*(?:మాట్లాడు|చెప్పు)?"
        r"|\b(english|hindi|telugu)\s+(?:please|lo|mein|me)\b",
        re.I,
    )

    # Destination regexes
    _dest_en = [
        re.compile(
            r"(?:go\s+to|take\s+me\s+to|drop\s+(?:me\s+)?(?:at|to)|head\s+to|drive\s+to|i\s+want\s+to\s+go\s+to|going\s+to)\s+(.+)",
            re.I,
        ),
    ]
    _dest_hi = [
        re.compile(r"(?:मुझे|हमें|मैं)\s+(.+?)\s+(?:जाना\s*है|ले\s*चलो|छोड़\s*दो|पहुँचना\s*है)", re.I),
        re.compile(r"(.+?)\s+(?:चलो|ले\s*चलो|जाना\s*है)", re.I),
    ]
    _dest_te = [
        re.compile(r"(?:నాకు|నన్ను|మాకు)\s+(.+?)\s+(?:కి|కు)\s*(?:వెళ్ళాలి|వెళ్లాలి|తీసుకెళ్ళు|తీసుకెళ్లు|పోవాలి)", re.I),
        re.compile(r"(.+?)\s+(?:కి|కు)\s+(?:వెళ్ళాలి|వెళ్లాలి|తీసుకెళ్ళు|పోవాలి)", re.I),
    ]

    # Destination update commands
    _dest_change_en = re.compile(r"\b(?:change|update|switch)\s+(?:my\s+)?destination(?:\s+(?:to\s+)?(.+))?", re.I)
    _dest_change_hi = re.compile(r"(?:मंजिल|डेस्टिनेशन|गंतव्य)\s*(?:बदल\s*दो|बदलो|बदल\s*दीजिए)(?:\s+(.+))?", re.I)
    _dest_change_te = re.compile(r"(?:గమ్యం|డెస్టినేషన్)\s*(?:మార్చండి|మార్చు)(?:\s+(.+))?", re.I)

    # Pickup update commands
    _pickup_change_en = re.compile(r"\b(?:change|update|switch)\s+(?:my\s+)?pick\s*up(?:\s+to\s+(.+))?", re.I)
    _pickup_change_hi = re.compile(r"(?:पिकअप|पिक\s*अप)\s*(?:बदल\s*दो|बदलो|स्थान\s*बदल\s*दीजिए)(?:\s+(.+))?", re.I)
    _pickup_change_te = re.compile(r"(?:పికప్)\s*(?:ప్రదేశాన్ని\s*)?(?:మార్చండి|మార్చు)(?:\s+(.+))?", re.I)

    # Ride type keywords
    _vehicle_map: Dict[str, str] = {
        "auto": "Auto",
        "rickshaw": "Auto",
        "tuk tuk": "Auto",
        "three wheeler": "Auto",
        "mini": "Mini",
        "small": "Mini",
        "hatchback": "Mini",
        "sedan": "Sedan",
        "car": "Sedan",
        "big": "Sedan",
        "large": "Sedan",
    }
    _cheap_re = re.compile(r"\b(cheap|cheapest|affordable|budget|sasti|sasta|कम\s*पैसे|सस्ती|सस्ता|తక్కువ\s*ధర|చౌక)\b", re.I)
    _comfort_re = re.compile(r"\b(comfort|comfortable|spacious|luxury|badi\s*gaadi|आरामदायक|बड़ी\s*गाड़ी|సుఖంగా|పెద్ద\s*కారు)\b", re.I)

    # Main classification entry point
    def classify(self, text: str, language: str) -> IntentResult:
        normed = self.normalize(text)
        best = IntentResult("unknown", 0.0)

        for checker in [
            self._score_cancel,
            self._score_help,
            self._score_repeat,
            self._score_lang_switch,
            self._score_dest_change,
            self._score_pickup_change,
            self._score_ride_pref,
            self._score_confirm,
            self._score_reject,
            self._score_destination,
        ]:
            result = checker(normed, text, language)
            if result.confidence > best.confidence:
                best = result
        return best

    @staticmethod
    def normalize(text: str) -> str:
        return re.sub(r"\s+", " ", text.strip().lower())

    # Intent scorers
    def _score_cancel(self, normed: str, raw: str,
                      lang: str) -> IntentResult:
        # ignore "bus stop", "train stop", etc. so transit locations aren't treated as cancel
        cleaned = re.sub(r"\b(?:bus|train|auto|metro|tram|next)\s+stop\b", "", raw, flags=re.I)
        for pat in [self._cancel_en, self._cancel_hi, self._cancel_te]:
            if pat.search(cleaned):
                return IntentResult("cancel", 0.95)
        return IntentResult("cancel", 0.0)

    def _score_help(self, normed: str, raw: str,
                    lang: str) -> IntentResult:
        for pat in [self._help_en, self._help_hi, self._help_te]:
            if pat.search(raw):
                return IntentResult("help", 0.90)
        return IntentResult("help", 0.0)

    def _score_repeat(self, normed: str, raw: str,
                      lang: str) -> IntentResult:
        for pat in [self._repeat_en, self._repeat_hi, self._repeat_te]:
            if pat.search(raw):
                return IntentResult("repeat", 0.90)
        return IntentResult("repeat", 0.0)

    def _score_lang_switch(self, normed: str, raw: str,
                           lang: str) -> IntentResult:
        m = self._lang_switch.search(raw)
        if not m:
            return IntentResult("language_switch", 0.0)
        # figure out which language they asked for
        matched = (m.group(1) or m.group(0) or "").lower()
        target = "en"
        if "hindi" in matched or "हिंदी" in matched or "हिन्दी" in matched:
            target = "hi"
        elif "telugu" in matched or "తెలుగు" in matched:
            target = "te"
        elif "english" in matched:
            target = "en"
        return IntentResult("language_switch", 0.90, target)

    def _score_dest_change(self, normed: str, raw: str,
                           lang: str) -> IntentResult:
        for pat in [self._dest_change_en, self._dest_change_hi,
                    self._dest_change_te]:
            m = pat.search(raw)
            if m:
                new_dest = (m.group(1) or "").strip().title() or None
                return IntentResult("dest_change", 0.94, new_dest)
        return IntentResult("dest_change", 0.0)

    def _score_pickup_change(self, normed: str, raw: str,
                             lang: str) -> IntentResult:
        for pat in [self._pickup_change_en, self._pickup_change_hi,
                    self._pickup_change_te]:
            m = pat.search(raw)
            if m:
                new_pickup = (m.group(1) or "").strip().title() or None
                return IntentResult("pickup_change", 0.94, new_pickup)
        return IntentResult("pickup_change", 0.0)

    def _score_ride_pref(self, normed: str, raw: str,
                         lang: str) -> IntentResult:
        # check for "affordable" or "comfortable" first
        if self._cheap_re.search(raw):
            return IntentResult("ride_pref", 0.92, "cheap")
        if self._comfort_re.search(raw):
            return IntentResult("ride_pref", 0.92, "comfort")
        # then check vehicle names
        for keyword, vehicle in self._vehicle_map.items():
            if keyword in normed:
                return IntentResult("ride_pref", 0.93, vehicle)
        return IntentResult("ride_pref", 0.0)

    def _score_confirm(self, normed: str, raw: str,
                       lang: str) -> IntentResult:
        for pat in [self._confirm_en, self._confirm_hi, self._confirm_te]:
            if pat.search(raw):
                return IntentResult("confirm", 0.88)
        return IntentResult("confirm", 0.0)

    def _score_reject(self, normed: str, raw: str,
                      lang: str) -> IntentResult:
        for pat in [self._reject_en, self._reject_hi, self._reject_te]:
            if pat.search(raw):
                return IntentResult("reject", 0.80)
        return IntentResult("reject", 0.0)

    def _score_destination(self, normed: str, raw: str,
                           lang: str) -> IntentResult:
        # try structured patterns first (high confidence)
        all_pats = self._dest_en + self._dest_hi + self._dest_te
        for pat in all_pats:
            m = pat.search(raw)
            if m:
                dest = m.group(1).strip().title()
                if len(dest) >= 2:
                    return IntentResult("destination", 0.85, dest)

        # fallback: if the text is 2–60 chars and doesn't match any other
        # strong intent, treat it as a bare destination with low confidence
        stripped = raw.strip()
        if 2 <= len(stripped) <= 60:
            return IntentResult("destination", 0.40, stripped.title())

        return IntentResult("destination", 0.0)

    def extract_destination(self, text: str) -> Optional[str]:
        """Extract destination location from natural speech."""
        normed = self.normalize(text)
        res = self._score_destination(normed, text, "en")
        if res.confidence >= 0.70 and res.value:
            return res.value
        return None

    def preference(self, text: str) -> Optional[str]:
        """Detect vehicle preference from user text."""
        normed = self.normalize(text)
        res = self._score_ride_pref(normed, text, "en")
        if res.confidence >= 0.70 and res.value:
            return res.value
        return None


intent_engine = IntentEngine()


# Ride option aggregator (mock pricing & eta generation)

class LocalRideAggregator:
    """Generate realistic-looking but explicitly fake ride options.

    Every field is randomly produced.  Nothing here represents a real
    driver, fare, or vehicle.
    """

    _first_names = [
        "Ravi", "Priya", "Arjun", "Lakshmi", "Suresh",
        "Anjali", "Vikram", "Meena", "Ramesh", "Sunita",
    ]
    _reg_prefixes = ["AP", "TS", "KA", "TN", "MH"]

    _vehicles = [
        {
            "category": "Auto",
            "desc": "Three-wheeler auto rickshaw. Open-air, affordable, and quick for short trips.",
            "fare_range": (40, 120),
            "eta_range": (3, 10),
            "trip_range": (8, 25),
        },
        {
            "category": "Mini",
            "desc": "Compact hatchback with AC. Good balance of comfort and price.",
            "fare_range": (90, 200),
            "eta_range": (4, 12),
            "trip_range": (10, 30),
        },
        {
            "category": "Sedan",
            "desc": "Full-size sedan with AC and legroom. Most comfortable option.",
            "fare_range": (160, 350),
            "eta_range": (5, 15),
            "trip_range": (10, 30),
        },
    ]

    def _random_vehicle_number(self) -> str:
        prefix = random.choice(self._reg_prefixes)
        digits1 = str(random.randint(1, 39)).zfill(2)
        letters = "".join(random.choices("ABCDEFGHJKLMNPQRSTUVWXYZ", k=2))
        digits2 = str(random.randint(1000, 9999))
        return f"{prefix}-{digits1}-{letters}-{digits2}"

    def get_options(self) -> List[RideOption]:
        """Return one option per vehicle category (Auto / Mini / Sedan)."""
        options: List[RideOption] = []
        for v in self._vehicles:
            fare = random.randint(*v["fare_range"])
            eta  = random.randint(*v["eta_range"])
            trip = random.randint(*v["trip_range"])
            options.append(RideOption(
                ride_id=str(uuid.uuid4())[:8],
                vehicle=v["category"],
                fare_inr=fare,
                eta_minutes=eta,
                trip_duration_minutes=trip,
                driver_name=random.choice(self._first_names),
                vehicle_number=self._random_vehicle_number(),
                description=v["desc"],
            ))
        return options

    def recommend(self, options: List[Dict[str, Any]],
                  preference: str) -> Optional[Dict[str, Any]]:
        """Pick the cheapest or most comfortable option."""
        if not options:
            return None
        if preference == "cheap":
            return min(options, key=lambda r: r["fare_inr"])
        if preference == "comfort":
            return max(options, key=lambda r: r["fare_inr"])
        return None

    @staticmethod
    def create_demo_booking(ride: Dict[str, Any], pickup: str,
                            destination: str) -> Dict[str, Any]:
        booking_id = "DEMO-" + str(uuid.uuid4())[:8].upper()
        return {
            "booking_id": booking_id,
            "vehicle": ride["vehicle"],
            "fare_inr": ride["fare_inr"],
            "eta_minutes": ride["eta_minutes"],
            "trip_duration_minutes": ride.get("trip_duration_minutes", 15),
            "pickup": pickup,
            "destination": destination,
            "driver_name": ride.get("driver_name", "Driver"),
            "driver_phone": "+91-XXXXX-XXXXX",
            "vehicle_number": ride.get("vehicle_number", "XX-00-YY-0000"),
            "tracking_url": f"https://ridego.demo/track/{booking_id}",
            "status": "SIMULATED",
            "note": (
                "This is a prototype booking.  No real driver was dispatched. "
                "Fares and driver details are randomly generated."
            ),
            "booked_at": datetime.now(timezone.utc).isoformat(),
        }


aggregator = LocalRideAggregator()


# In-memory session manager with TTL expiration

class SessionManager:
    """In-memory session store with TTL-based expiry.

    NOTE: everything lives in a plain dict—if the server restarts,
    all sessions are gone.  Fine for a hackathon prototype.
    """

    def __init__(self, ttl_minutes: int = SESSION_TTL_MINUTES) -> None:
        self.sessions: Dict[str, SessionData] = {}
        self.history: List[Dict[str, Any]] = []
        self._ttl = timedelta(minutes=ttl_minutes)

    def _now_iso(self) -> str:
        return datetime.now(timezone.utc).isoformat()

    def _is_expired(self, session: SessionData) -> bool:
        try:
            updated = datetime.fromisoformat(session.updated_at)
            return datetime.now(timezone.utc) - updated > self._ttl
        except (ValueError, TypeError):
            return False

    def create(self, req: SessionStartRequest) -> SessionData:
        now = self._now_iso()
        session = SessionData(
            session_id=str(uuid.uuid4()),
            user_name=req.user_name,
            language=req.language,
            pickup=req.pickup_location,
            created_at=now,
            updated_at=now,
        )
        self.sessions[session.session_id] = session
        return session

    def get(self, session_id: str) -> SessionData:
        session = self.sessions.get(session_id)
        if session is None:
            raise HTTPException(status_code=404,
                                detail="Session not found")
        if self._is_expired(session):
            del self.sessions[session_id]
            raise HTTPException(status_code=410,
                                detail="Session expired")
        return session

    def save(self, session: SessionData) -> None:
        session.updated_at = self._now_iso()
        self.sessions[session.session_id] = session

    def reset(self, session: SessionData) -> None:
        """Wipe booking state but keep the session alive."""
        session.state = RideState.IDLE
        session.destination = None
        session.selected_ride = None
        session.ride_options = []
        session.booking = None
        session.last_spoken = ""
        self.save(session)

    def record(self, session: SessionData, event: str) -> None:
        self.history.append({
            "sessionId": session.session_id,
            "user": session.user_name,
            "event": event,
            "state": session.state.value,
            "timestamp": self._now_iso(),
        })

    def purge_expired(self) -> int:
        """Remove stale sessions.  Returns how many were dropped."""
        stale = [sid for sid, s in self.sessions.items()
                 if self._is_expired(s)]
        for sid in stale:
            del self.sessions[sid]
        return len(stale)


manager = SessionManager()


# Core booking state machine & dialog management

CONFIDENCE_ACT  = 0.70     # act on the intent
CONFIDENCE_LOW  = 0.40     # below this → "not understood"

SIMULATED_MEALS: List[Dict[str, Any]] = [
    {
        "id": "meal-1",
        "name": "Classic Veg Thali",
        "name_hi": "क्लासिक वेज थाली",
        "name_te": "క్లాసిక్ వెజ్ తాలి",
        "price_inr": 140,
        "tag": "Mild Spice • Easy to Digest",
        "eta_minutes": 25,
        "restaurant": "Annapurna Kitchens",
        "description": "2 Rotis, Dal, Seasonal Subzi, Steamed Rice, Curd & Papad",
    },
    {
        "id": "meal-2",
        "name": "Home-Style Curd Rice",
        "name_hi": "घरेलू दही चावल",
        "name_te": "ఇంటి పద్ధతి పెరుగు అన్నం",
        "price_inr": 90,
        "tag": "Mild & Cooling • Probiotic",
        "eta_minutes": 20,
        "restaurant": "South Flavors Pure Veg",
        "description": "Tempered fresh curd rice with pomegranate & mild ginger",
    },
    {
        "id": "meal-3",
        "name": "Moong Dal Khichdi",
        "name_hi": "मूंग दाल खिचड़ी",
        "name_te": "మూంగ్ దాల్ ఖిచ్డీ",
        "price_inr": 110,
        "tag": "Soft Texture • Low Oil",
        "eta_minutes": 20,
        "restaurant": "Sattvik Bhojan",
        "description": "Warm yellow moong dal khichdi with desi ghee tadka",
    },
]

SIMULATED_MEDS: List[Dict[str, Any]] = [
    {
        "id": "med-bp",
        "name": "Telmisartan 40mg",
        "dosage": "30 Tablets (1 Strip)",
        "condition": "High Blood Pressure / Hypertension",
        "schedule": "1 Tablet Daily After Breakfast",
        "price_inr": 140,
        "pharmacy": "Apollo Pharmacy, Jubilee Hills",
        "delivery_schedule": "Tomorrow by 11:00 AM",
        "doctor": "Dr. K. Ramanathan, MD (Cardiology)",
    },
    {
        "id": "med-sugar",
        "name": "Metformin 500mg",
        "dosage": "60 Tablets (2 Strips)",
        "condition": "Type 2 Diabetes / Blood Sugar",
        "schedule": "1 Tablet Morning & Night After Meals",
        "price_inr": 110,
        "pharmacy": "PharmEasy Direct",
        "delivery_schedule": "Tomorrow by 2:00 PM",
        "doctor": "Dr. K. Ramanathan, MD (Cardiology)",
    },
]


class BookingFlow:
    """Processes one voice turn through the multi-domain state machine.

    Business logic is kept here, away from the route handlers.
    """

    def __init__(self, engine: IntentEngine,
                 rides: LocalRideAggregator,
                 sessions: SessionManager) -> None:
        self.engine = engine
        self.rides = rides
        self.sm = sessions

    # Public step handler

    def handle(self, session: SessionData,
               transcript: str,
               active_domain: Optional[str] = None) -> TurnResponse:
        """Route the conversation based on state + intent across 3 domains."""
        # ---- global intents (work in every state and domain) ----
        intent = self.engine.classify(transcript, session.language)
        if intent.type == "cancel" and intent.confidence >= CONFIDENCE_ACT:
            return self._do_cancel(session)
        if intent.type == "help" and intent.confidence >= CONFIDENCE_ACT:
            return self._do_help(session)
        if intent.type == "repeat" and intent.confidence >= CONFIDENCE_ACT:
            return self._do_repeat(session)
        if (intent.type == "language_switch"
                and intent.confidence >= CONFIDENCE_ACT
                and intent.value):
            return self._do_lang_switch(session, intent.value)

        # 1. Update domain if provided or auto-detect from keyword tokens
        lower = transcript.lower()
        if active_domain:
            norm = active_domain.upper()
            if norm in ("RIDES", "MEALS", "CARE_MEDS", "CARE"):
                session.active_domain = "CARE_MEDS" if norm == "CARE" else norm
        else:
            words = set(re.findall(r"\w+", lower))
            meal_words = {"curd", "rice", "thali", "khichdi", "food", "eat", "meal", "dinner", "lunch", "breakfast"}
            indic_meal = ["దహి", "పెరుగు", "అన్నం", "తాలి", "ఖిచ్డీ", "భోజనం", "दही", "चावल", "थाली", "खिचड़ी", "खाना", "भोजन"]

            med_words = {"bp", "sugar", "medicine", "meds", "refill", "prescription", "doctor", "tablet", "pill", "telmisartan", "metformin"}
            indic_med = ["మందు", "మందులు", "మాత్రలు", "బీపీ", "షుగర్", "రీఫిల్", "ఫార్మసీ", "దవా", "दवाई", "दवाइयाँ", "गोली", "बीपी", "शुगर", "रिफिल", "पर्चे"]

            ride_words = {"ride", "cab", "taxi", "auto", "car", "hospital", "station", "railway", "temple", "mandir", "home", "pickup", "drop"}
            indic_ride = ["తీసుకెళ్ళు", "వెళ్ళాలి", "ఎక్కడికి", "క్యాబ్", "ఆటో", "లే చలో", "ले चलो", "जाना है", "गाड़ी"]

            if any(w in words for w in meal_words) or any(k in transcript for k in indic_meal):
                session.active_domain = "MEALS"
            elif any(w in words for w in med_words) or any(k in transcript for k in indic_med):
                session.active_domain = "CARE_MEDS"
            elif any(w in words for w in ride_words) or any(k in transcript for k in indic_ride):
                session.active_domain = "RIDES"

        # 2. Domain specific routes
        if session.active_domain == "MEALS":
            return self._handle_meals_turn(session, transcript)
        elif session.active_domain == "CARE_MEDS":
            return self._handle_meds_turn(session, transcript)

        # ---- destination change from any non-idle, non-booked state ----
        if (intent.type == "dest_change"
                and intent.confidence >= CONFIDENCE_ACT
                and session.state not in (RideState.IDLE, RideState.BOOKED)):
            return self._do_dest_change(session, intent.value)

        # ---- pickup change ----
        if (intent.type == "pickup_change"
                and intent.confidence >= CONFIDENCE_ACT
                and session.state not in (RideState.IDLE, RideState.BOOKED)):
            return self._do_pickup_change(session, intent.value)

        # ---- state-specific handling ----
        if session.state == RideState.IDLE:
            return self._handle_idle(session, intent, transcript)
        if session.state == RideState.DESTINATION_CONFIRM:
            return self._handle_dest_confirm(session, intent, transcript)
        if session.state == RideState.PICKUP_CONFIRM:
            return self._handle_pickup_confirm(session, intent, transcript)
        if session.state == RideState.RIDE_SELECT:
            return self._handle_ride_select(session, intent, transcript)
        if session.state == RideState.FINAL_APPROVAL:
            return self._handle_final_approval(session, intent)
        if session.state == RideState.BOOKED:
            return self._handle_booked(session)

        # should never get here, but just in case
        return self._reply(session, say(session.language, "not_understood"),
                           "error", "Something went wrong")

    # Global commands (help, cancel, repeat, switch language)

    def _do_cancel(self, session: SessionData) -> TurnResponse:
        self.sm.reset(session)
        self.sm.record(session, "booking_cancelled")
        return self._reply(session, say(session.language, "cancelled"),
                           "notice", "Cancelled",
                           actions=["Start again"])

    def _do_help(self, session: SessionData) -> TurnResponse:
        key_map = {
            RideState.IDLE: "help_idle",
            RideState.DESTINATION_CONFIRM: "help_dest",
            RideState.PICKUP_CONFIRM: "help_pickup",
            RideState.RIDE_SELECT: "help_ride",
            RideState.FINAL_APPROVAL: "help_approval",
            RideState.BOOKED: "help_booked",
        }
        key = key_map.get(session.state, "help_idle")
        spoken = say(session.language, key)
        return self._reply(session, spoken, "help", "Help",
                           actions=["Continue"])

    def _do_repeat(self, session: SessionData) -> TurnResponse:
        prev = session.last_spoken or say(session.language, "help_idle")
        spoken = say(session.language, "repeat", message=prev)
        return self._reply(session, spoken, "repeat", "Repeat")

    def _do_lang_switch(self, session: SessionData,
                        target: str) -> TurnResponse:
        if target in SUPPORTED_LANGUAGES:
            session.language = target
            self.sm.save(session)
            self.sm.record(session, f"language_switched_to_{target}")
        return self._reply(session,
                           say(session.language, "lang_switched"),
                           "notice", "Language changed")

    def _do_dest_change(self, session: SessionData,
                        new_dest: Optional[str]) -> TurnResponse:
        # clear stale ride options when destination changes
        session.selected_ride = None
        session.ride_options = []
        if new_dest:
            session.destination = new_dest
            session.state = RideState.DESTINATION_CONFIRM
            self.sm.save(session)
            self.sm.record(session, "destination_updated")
            spoken = say(session.language, "confirm_dest",
                         destination=new_dest)
            return self._reply(session, spoken,
                               "confirmation", "Confirm destination",
                               {"destination": new_dest},
                               ["Yes", "Change destination", "Cancel"])
        # no new destination provided—ask for one
        session.state = RideState.IDLE
        self.sm.save(session)
        return self._reply(session,
                           say(session.language, "ask_new_dest"),
                           "input", "New destination needed",
                           actions=["Speak destination", "Cancel"])

    def _do_pickup_change(self, session: SessionData,
                          new_pickup: Optional[str]) -> TurnResponse:
        session.selected_ride = None
        session.ride_options = []
        if new_pickup:
            session.pickup = new_pickup
            session.state = RideState.PICKUP_CONFIRM
            self.sm.save(session)
            self.sm.record(session, "pickup_updated")
            spoken = say(session.language, "confirm_pickup",
                         pickup=new_pickup)
            return self._reply(session, spoken,
                               "confirmation", "Confirm pickup",
                               {"pickup": new_pickup},
                               ["Yes", "Change pickup", "Cancel"])
        return self._reply(session,
                           say(session.language, "ask_new_pickup"),
                           "input", "New pickup needed",
                           actions=["Speak pickup", "Cancel"])

    # State-specific step handlers

    def _handle_idle(self, session: SessionData, intent: IntentResult,
                     raw: str) -> TurnResponse:
        if intent.type == "destination" and intent.confidence >= CONFIDENCE_ACT:
            session.destination = intent.value
            session.state = RideState.DESTINATION_CONFIRM
            self.sm.save(session)
            self.sm.record(session, "destination_captured")
            spoken = say(session.language, "confirm_dest",
                         destination=intent.value)
            return self._reply(session, spoken,
                               "confirmation", "Confirm destination",
                               {"destination": intent.value},
                               ["Yes", "Change destination", "Cancel"])

        # low-confidence destination guess → clarify rather than assume
        if (intent.type == "destination"
                and CONFIDENCE_LOW <= intent.confidence < CONFIDENCE_ACT):
            return self._reply(
                session, say(session.language, "clarify"),
                "input", "Please clarify",
                actions=["Speak destination", "Type destination"])

        return self._reply(session,
                           say(session.language, "ask_destination"),
                           "input", "Where to?",
                           actions=["Speak destination", "Type destination"])

    def _handle_dest_confirm(self, session: SessionData,
                             intent: IntentResult,
                             raw: str) -> TurnResponse:
        if intent.type == "confirm" and intent.confidence >= CONFIDENCE_ACT:
            session.state = RideState.PICKUP_CONFIRM
            self.sm.save(session)
            self.sm.record(session, "destination_confirmed")
            spoken = say(session.language, "confirm_pickup",
                         pickup=session.pickup)
            return self._reply(session, spoken,
                               "confirmation", "Confirm pickup",
                               {"pickup": session.pickup},
                               ["Yes", "Change pickup", "Cancel"])

        if intent.type == "reject" and intent.confidence >= CONFIDENCE_ACT:
            session.state = RideState.IDLE
            session.destination = None
            self.sm.save(session)
            return self._reply(session,
                               say(session.language, "ask_new_dest"),
                               "input", "New destination",
                               actions=["Speak destination", "Cancel"])

        # user might be saying a new destination directly
        if intent.type == "destination" and intent.confidence >= CONFIDENCE_ACT:
            session.destination = intent.value
            self.sm.save(session)
            spoken = say(session.language, "confirm_dest",
                         destination=intent.value)
            return self._reply(session, spoken,
                               "confirmation", "Confirm destination",
                               {"destination": intent.value},
                               ["Yes", "Change destination", "Cancel"])

        return self._reply(session, say(session.language, "clarify"),
                           "input", "Please clarify",
                           actions=["Yes", "Change destination", "Cancel"])

    def _handle_pickup_confirm(self, session: SessionData,
                               intent: IntentResult,
                               raw: str) -> TurnResponse:
        if intent.type == "confirm" and intent.confidence >= CONFIDENCE_ACT:
            return self._generate_ride_options(session)

        if intent.type == "reject" and intent.confidence >= CONFIDENCE_ACT:
            return self._reply(session,
                               say(session.language, "ask_new_pickup"),
                               "input", "New pickup",
                               actions=["Speak pickup", "Cancel"])

        # treat anything else as a new pickup address
        if (intent.type == "destination"
                and intent.confidence >= CONFIDENCE_ACT):
            session.pickup = intent.value or raw.strip()[:160]
            self.sm.save(session)
            spoken = say(session.language, "confirm_pickup",
                         pickup=session.pickup)
            return self._reply(session, spoken,
                               "confirmation", "Confirm pickup",
                               {"pickup": session.pickup},
                               ["Yes", "Change pickup", "Cancel"])

        return self._reply(session, say(session.language, "clarify"),
                           "input", "Please clarify",
                           actions=["Yes", "Change pickup", "Cancel"])

    def _handle_ride_select(self, session: SessionData,
                            intent: IntentResult,
                            raw: str) -> TurnResponse:
        selected: Optional[Dict[str, Any]] = None

        if intent.type == "ride_pref" and intent.confidence >= CONFIDENCE_ACT:
            pref = intent.value
            if pref in ("cheap", "comfort"):
                selected = self.rides.recommend(session.ride_options, pref)
            else:
                selected = next(
                    (r for r in session.ride_options
                     if r["vehicle"] == pref), None)

        # also try matching vehicle name from the raw transcript
        if selected is None:
            normed = self.engine.normalize(raw)
            for ride in session.ride_options:
                if ride["vehicle"].lower() in normed:
                    selected = ride
                    break

        if selected is None:
            # re-show options with descriptions
            return self._show_options_card(session)

        session.selected_ride = selected
        session.state = RideState.FINAL_APPROVAL
        self.sm.save(session)
        self.sm.record(session, "ride_selected")

        veh_cat = selected.get("vehicle", "Auto")
        localized_veh = {
            "Auto": {"en": "Auto", "hi": "ऑटो", "te": "ఆటో"},
            "Mini": {"en": "Mini", "hi": "मिनी", "te": "మినీ"},
            "Sedan": {"en": "Sedan", "hi": "सेडान", "te": "సెడాన్"},
        }.get(veh_cat, {}).get(session.language, veh_cat)

        spoken = say(
            session.language, "approval",
            vehicle=localized_veh,
            pickup=session.pickup,
            destination=session.destination or "your destination",
            fare=selected["fare_inr"],
            eta=selected["eta_minutes"],
        )
        return self._reply(session, spoken,
                           "final_approval", "Confirm your ride",
                           {"ride": selected,
                            "pickup": session.pickup,
                            "destination": session.destination},
                           ["Confirm booking", "Cancel"])

    def _handle_final_approval(self, session: SessionData,
                               intent: IntentResult) -> TurnResponse:
        if intent.type == "confirm" and intent.confidence >= CONFIDENCE_ACT:
            return self._create_booking(session)

        if intent.type == "reject" and intent.confidence >= CONFIDENCE_ACT:
            # go back to ride selection
            session.selected_ride = None
            session.state = RideState.RIDE_SELECT
            self.sm.save(session)
            return self._show_options_card(session)

        return self._reply(session, say(session.language, "clarify"),
                           "final_approval", "Confirm or cancel",
                           {"ride": session.selected_ride},
                           ["Confirm booking", "Cancel"])

    def _handle_booked(self, session: SessionData) -> TurnResponse:
        return self._reply(session,
                           say(session.language, "already_booked"),
                           "booking_result", "Already booked",
                           session.booking or {},
                           ["Share trip", "Start new session"])

    # Response builders and helpers

    def _generate_ride_options(self, session: SessionData) -> TurnResponse:
        """Fetch mock options and move to RIDE_SELECT."""
        options = self.rides.get_options()
        session.ride_options = [opt.model_dump() for opt in options]
        session.state = RideState.RIDE_SELECT
        self.sm.save(session)
        self.sm.record(session, "ride_options_shown")
        return self._show_options_card(session)

    def _show_options_card(self, session: SessionData) -> TurnResponse:
        """Build a visual card listing all ride options with descriptions."""
        lines = [say(session.language, "show_options")]
        for ride in session.ride_options:
            cat = ride["vehicle"].lower()
            desc_key = f"describe_{cat}"
            line = say(session.language, desc_key,
                       fare=ride["fare_inr"], eta=ride["eta_minutes"])
            lines.append(line)

        spoken = "  ".join(lines)
        return self._reply(session, spoken,
                           "ride_options", "Choose a ride",
                           {"rides": session.ride_options},
                           ["Auto", "Mini", "Sedan",
                            "Cheapest", "Most comfortable", "Cancel"])

    def _create_booking(self, session: SessionData) -> TurnResponse:
        """Validate everything, then produce a simulated booking."""
        if not session.destination:
            raise HTTPException(status_code=409,
                                detail="Destination is missing")
        if not session.selected_ride:
            raise HTTPException(status_code=409,
                                detail="No ride selected")
        if session.booking:
            raise HTTPException(status_code=409,
                                detail="A booking already exists in this session")

        booking = self.rides.create_demo_booking(
            session.selected_ride, session.pickup, session.destination)
        session.booking = booking
        session.state = RideState.BOOKED
        self.sm.save(session)
        self.sm.record(session, "simulated_booking_created")

        spoken = say(
            session.language, "booked",
            driver=booking["driver_name"],
            vehicle_num=booking["vehicle_number"],
        )
        return self._reply(session, spoken,
                           "booking_result", "Demo booking created",
                           booking,
                           ["Share trip", "Start new booking"])

    def _do_ride_selection(self, session: SessionData, target: str) -> TurnResponse:
        """Select a ride option by vehicle name or ride_id."""
        if not session.ride_options:
            options = self.rides.get_options()
            session.ride_options = [opt.model_dump() for opt in options]

        target_lower = target.lower()
        selected = next((r for r in session.ride_options if r["vehicle"].lower() in target_lower or r["ride_id"].lower() == target_lower), session.ride_options[0])

        session.selected_ride = selected
        session.state = RideState.FINAL_APPROVAL
        self.sm.save(session)
        self.sm.record(session, "ride_selected")

        veh_cat = selected.get("vehicle", "Auto")
        localized_veh = {
            "Auto": {"en": "Auto", "hi": "ऑटो", "te": "ఆటో"},
            "Mini": {"en": "Mini", "hi": "मिनी", "te": "మినీ"},
            "Sedan": {"en": "Sedan", "hi": "सेडान", "te": "సెడాన్"},
        }.get(veh_cat, {}).get(session.language, veh_cat)

        spoken = say(
            session.language, "approval",
            vehicle=localized_veh,
            pickup=session.pickup,
            destination=session.destination or "your destination",
            fare=selected["fare_inr"],
            eta=selected["eta_minutes"],
        )
        return self._reply(session, spoken,
                           "approval_card", "Confirm your ride",
                           {"ride": selected,
                            "pickup": session.pickup,
                            "destination": session.destination,
                            "simulated": True},
                           ["Confirm booking", "Cancel"])

    def _handle_meals_turn(self, session: SessionData, transcript: str) -> TurnResponse:
        lower = transcript.lower()
        lang = session.language

        # Global cancel in Meals
        if any(w in lower or w in transcript for w in ["cancel", "no", "stop", "కాదు", "వద్దు", "రద్దు", "नहीं", "रद्द"]):
            session.selected_meal = None
            session.state = "MEAL_SELECT"
            self.sm.save(session)
            spoken = {
                "en": "Meal selection cancelled. Which meal would you like? We have Veg Thali, Curd Rice, or Moong Dal Khichdi.",
                "te": "భోజనం ఎంపిక రద్దు చేయబడింది. ఏ వంటకం కావాలి? వెజ్ తాలి, పెరుగు అన్నం లేదా ఖిచ్డీ ఉన్నాయి.",
                "hi": "भोजन चयन रद्द किया गया। कौन सा व्यंजन पसंद करेंगे? हमारे पास वेज थाली, दही चावल या खिचड़ी है।",
            }.get(lang, "Meal selection cancelled.")
            return self._reply(session, spoken, "meal_selection", "Meal Options", {"options": SIMULATED_MEALS}, ["Select Thali", "Select Curd Rice", "Select Khichdi"], options=SIMULATED_MEALS)

        # Check confirmation
        if session.selected_meal and any(w in lower or w in transcript for w in ["yes", "yeah", "confirm", "order", "ok", "okay", "sure", "proceed", "haan", "ha", "avunu", "sare", "అవును", "సరే", "ఆర్డర్", "हाँ", "हां", "सही", "ठीक", "कन्फर्म"]):
            meal = session.selected_meal
            order_num = f"meal-{random.randint(100, 999)}"
            session.meal_order = {
                "order_id": order_num,
                "meal": meal,
                "eta_minutes": meal["eta_minutes"],
                "total_inr": meal["price_inr"],
                "restaurant": meal["restaurant"],
                "status": "In Kitchen",
                "driver_name": "Suresh M.",
                "driver_phone": "+91 98000 11122",
                "simulated": True,
            }
            session.state = "CONFIRMED"
            self.sm.save(session)
            spoken = {
                "en": f"Your order for {meal['name']} from {meal['restaurant']} is confirmed! Arriving in {meal['eta_minutes']} minutes. Total is {meal['price_inr']} rupees.",
                "te": f"మీ {meal['name_te']} ఆర్డర్ ఖరారైంది! {meal['restaurant']} నుండి దాదాపు {meal['eta_minutes']} నిమిషాల్లో వస్తుంది. మొత్తం {meal['price_inr']} రూపాయలు.",
                "hi": f"आपका {meal['name_hi']} का ऑर्डर स्वीकृत हो गया है! {meal['restaurant']} से लगभग {meal['eta_minutes']} मिनट में पहुँचेगा। कुल {meal['price_inr']} रुपये।",
            }.get(lang, f"Order confirmed! Arriving in {meal['eta_minutes']} mins.")
            return self._reply(session, spoken, "booking_result", "Order Confirmed", session.meal_order, ["Share Delivery", "Order another meal"])

        # Dish selection
        matched_dish = None
        if "thali" in lower or "తాలి" in transcript or "थाली" in transcript:
            matched_dish = SIMULATED_MEALS[0]
        elif "curd" in lower or "rice" in lower or "పెరుగు" in transcript or "అన్నం" in transcript or "दही" in transcript or "चावल" in transcript:
            matched_dish = SIMULATED_MEALS[1]
        elif "khichdi" in lower or "moong" in lower or "ఖిచ్డీ" in transcript or "పప్పు" in transcript or "खिचड़ी" in transcript or "मूँग" in transcript:
            matched_dish = SIMULATED_MEALS[2]

        if matched_dish:
            session.selected_meal = matched_dish
            session.state = "MEAL_CONFIRM"
            self.sm.save(session)
            dish_name = matched_dish[f"name_{lang}"] if f"name_{lang}" in matched_dish else matched_dish["name"]
            spoken = {
                "en": f"I found {matched_dish['name']} from {matched_dish['restaurant']} for {matched_dish['price_inr']} rupees. Would you like to confirm this order?",
                "te": f"{matched_dish['restaurant']} నుండి {matched_dish['price_inr']} రూపాయలకు {dish_name} ఉంది. ఆర్డర్ ఖరారు చేయమంటారా?",
                "hi": f"{matched_dish['restaurant']} से {matched_dish['price_inr']} रुपये में {dish_name} है। क्या आप ऑर्डर कन्फर्म करना चाहेंगे?",
            }.get(lang, f"Confirm {dish_name} for {matched_dish['price_inr']} rupees?")
            return self._reply(session, spoken, "meal_confirmation", "Confirm Meal Order", matched_dish, ["Yes, Confirm Order", "Cancel"])

        # Default: list options
        session.state = "MEAL_SELECT"
        self.sm.save(session)
        spoken = {
            "en": "Here are 3 elderly-friendly meal choices: Classic Veg Thali for 140 rupees, Home-Style Curd Rice for 90 rupees, or Moong Dal Khichdi for 110 rupees. Which would you prefer?",
            "te": "మూడు తేలికపాటి వంటకాలు ఉన్నాయి: వెజ్ తాలి 140 రూపాయలు, పెరుగు అన్నం 90 రూపాయలు, లేదా ఖిచ్డీ 110 రూపాయలు. ఏది ఇష్టం?",
            "hi": "यहाँ 3 पौष्टिक व्यंजन विकल्प हैं: वेज थाली 140 रुपये, घरेलू दही चावल 90 रुपये, या मूँग दाल खिचड़ी 110 रुपये। कौन सा पसंद करेंगे?",
        }.get(lang, "Please choose a meal option.")
        return self._reply(session, spoken, "meal_selection", "Meal Selection", {"options": SIMULATED_MEALS}, ["Veg Thali", "Curd Rice", "Khichdi"], options=SIMULATED_MEALS)

    def _handle_meds_turn(self, session: SessionData, transcript: str) -> TurnResponse:
        lower = transcript.lower()
        lang = session.language

        # Global cancel in Meds
        if any(w in lower or w in transcript for w in ["cancel", "no", "stop", "కాదు", "వద్దు", "రద్దు", "नहीं", "रद्द"]):
            session.selected_med = None
            session.state = "MED_SELECT"
            self.sm.save(session)
            spoken = {
                "en": "Refill cancelled. Which prescription would you like to refill? We have Telmisartan for BP and Metformin for Sugar.",
                "te": "రీఫిల్ రద్దు చేయబడింది. ఏ మందులు రీఫిల్ చేయాలి? బీపీ కోసం టెల్మిసార్టన్ మరియు షుగర్ కోసం మెట్‌ఫార్మిన్ ఉన్నాయి.",
                "hi": "रीफ़िल रद्द किया गया। कौन सी दवा रीफ़िल करना चाहेंगे? बीपी के लिए टेलमिसार्टन और शुगर के लिए मेटफॉर्मिन उपलब्ध हैं।",
            }.get(lang, "Refill cancelled.")
            return self._reply(session, spoken, "med_refill", "Prescription Records", {"options": SIMULATED_MEDS}, ["Refill Telmisartan 40mg", "Refill Metformin 500mg"], options=SIMULATED_MEDS)

        # Check confirmation
        if session.selected_med and any(w in lower or w in transcript for w in ["yes", "yeah", "confirm", "refill", "order", "ok", "okay", "sure", "proceed", "haan", "ha", "avunu", "sare", "అవును", "సరే", "రీఫిల్", "నిర్ధారించండి", "हाँ", "हां", "सही", "ठीक", "कन्फर्म", "रीफ़िल"]):
            med = session.selected_med
            order_num = f"rx-{random.randint(1000, 9999)}"
            session.med_order = {
                "order_id": order_num,
                "medicine": med,
                "pharmacy": med["pharmacy"],
                "total_inr": med["price_inr"],
                "delivery_schedule": med["delivery_schedule"],
                "status": "Out for Dispatch",
                "partner_name": "Rajesh V.",
                "partner_phone": "+91 98765 43210",
                "simulated": True,
            }
            session.state = "CONFIRMED"
            self.sm.save(session)
            spoken = {
                "en": f"Prescription refill for {med['name']} is confirmed! Verified by {med['pharmacy']}, arriving {med['delivery_schedule']}. Total is {med['price_inr']} rupees.",
                "te": f"{med['name']} మందుల రీఫిల్ ఆర్డర్ ఖరారైంది! {med['pharmacy']} ద్వారా ధృవీకరించబడింది, {med['delivery_schedule']} చేరుకుంటుంది. మొత్తం ₹{med['price_inr']}.",
                "hi": f"{med['name']} दवा का रीफ़िल ऑर्डर स्वीकृत हो गया है! {med['pharmacy']} द्वारा सत्यापित, {med['delivery_schedule']} पहुँचेगा। कुल ₹{med['price_inr']}।",
            }.get(lang, f"Prescription refill confirmed for {med['name']}.")
            return self._reply(session, spoken, "booking_result", "Refill Confirmed", session.med_order, ["Share with Guardian", "Track Order"])

        # Medicine selection
        matched_med = None
        if "bp" in lower or "blood" in lower or "pressure" in lower or "telmisartan" in lower or "బీపీ" in transcript or "రక్తపోటు" in transcript or "बीपी" in transcript:
            matched_med = SIMULATED_MEDS[0]
        elif "sugar" in lower or "metformin" in lower or "diabetes" in lower or "షుగర్" in transcript or "డయాబెటిస్" in transcript or "शुगर" in transcript or "मधुमेह" in transcript:
            matched_med = SIMULATED_MEDS[1]

        if matched_med:
            session.selected_med = matched_med
            session.state = "MED_CONFIRM"
            self.sm.save(session)
            spoken = {
                "en": f"Refill {matched_med['name']} from {matched_med['pharmacy']} for {matched_med['price_inr']} rupees? Say Yes to confirm or Cancel.",
                "te": f"{matched_med['pharmacy']} నుండి ₹{matched_med['price_inr']} కు {matched_med['name']} రీఫిల్ చేయమంటారా? అవును లేదా రద్దు చెప్పండి.",
                "hi": f"क्या {matched_med['pharmacy']} से ₹{matched_med['price_inr']} में {matched_med['name']} रीफ़िल करूँ? हाँ या रद्द बोलें।",
            }.get(lang, f"Refill {matched_med['name']} for {matched_med['price_inr']} rupees?")
            return self._reply(session, spoken, "med_confirmation", "Prescription Safety Check", matched_med, ["Yes, Confirm Refill", "Cancel"])

        # Default: list prescription records
        session.state = "MED_SELECT"
        self.sm.save(session)
        spoken = {
            "en": "Here are Dadaji's active prescriptions on file: Telmisartan 40mg for Blood Pressure at 140 rupees, and Metformin 500mg for Sugar at 110 rupees. Which would you like to refill?",
            "te": "తాతయ్య గారి యాక్టివ్ ప్రిస్క్రిప్షన్లు ఉన్నాయి: రక్తపోటు కోసం టెల్మిసార్టన్ 140 రూపాయలు, మరియు షుగర్ కోసం మెట్‌ఫార్మిన్ 110 రూపాయలు. ఏది రీఫిల్ చేయాలి?",
            "hi": "दादाजी की डॉक्टर पर्ची के अनुसार दो दवाइयाँ उपलब्ध हैं: बीपी के लिए टेलमिसार्टन 140 रुपये, और शुगर के लिए मेटफॉर्मिन 110 रुपये। कौन सी दवा रीफ़िल करना चाहेंगे?",
        }.get(lang, "Please choose a prescription record.")
        return self._reply(session, spoken, "med_refill", "Active Prescriptions", {"options": SIMULATED_MEDS}, ["Refill Telmisartan 40mg", "Refill Metformin 500mg"], options=SIMULATED_MEDS)

    def _reply(self, session: SessionData, spoken: str,
               card_type: str, title: str,
               data: Dict[str, Any] | None = None,
               actions: List[str] | None = None,
               options: List[Dict[str, Any]] | None = None) -> TurnResponse:
        """Build a TurnResponse and remember the spoken text for repeat."""
        session.last_spoken = spoken
        state_str = str(session.state.value if hasattr(session.state, 'value') else session.state)

        stitch_card_type = {
            "ride_comparison": "RIDE_COMPARISON",
            "ride_options": "RIDE_COMPARISON",
            "approval_card": "RIDE_CONFIRMATION",
            "final_approval": "RIDE_CONFIRMATION",
            "booking_result": "CONFIRMED_CARD",
            "meal_selection": "MEAL_SELECTION",
            "meal_confirmation": "MEAL_CONFIRMATION",
            "med_refill": "MED_REFILL",
            "med_confirmation": "MED_CONFIRMATION",
            "confirmation": "RIDE_CONFIRMATION" if session.active_domain == "RIDES" else ("MEAL_CONFIRMATION" if session.active_domain == "MEALS" else "MED_CONFIRMATION"),
            "input": "CLARIFICATION_CARD",
            "error": "ERROR_CARD",
            "notice": "INFORMATION_CARD",
        }.get(card_type, "INFORMATION_CARD")

        card = VisualCard(
            type=card_type,
            card_type=stitch_card_type,
            title=title,
            message=spoken,
            state=state_str,
            actions=actions or [],
            options=options or [],
            data=data or {},
            accessibility={
                "role": "alert" if card_type in ("notice", "error") else "status",
                "aria_live": "assertive" if card_type in ("notice", "error")
                             else "polite",
            },
        )
        return TurnResponse(
            sessionId=session.session_id,
            session_id=session.session_id,
            state=state_str,
            current_state=state_str,
            spoken_text=spoken,
            visual_card=card,
            language=session.language,
            active_domain=session.active_domain,
        )


flow = BookingFlow(intent_engine, aggregator, manager)


# HTTP API Endpoints

@app.get("/health")
def health() -> Dict[str, Any]:
    """Quick check that the service is alive.  No auth required."""
    manager.purge_expired()
    return {
        "status": "ok",
        "service": "RideGo",
        "version": "1.1.0",
        "mode": "local_mock",
        "external_api_keys_required": False,
        "active_sessions": len(manager.sessions),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/session/start")
def start_session(request: SessionStartRequest) -> Dict[str, Any]:
    """Create a session and return the welcome message."""
    session = manager.create(request)
    spoken = say(session.language, "welcome", name=session.user_name)
    session.last_spoken = spoken
    manager.save(session)
    manager.record(session, "session_started")

    return {
        "sessionId": session.session_id,
        "state": session.state.value,
        "spoken_text": spoken,
        "visual_card": {
            "type": "welcome",
            "title": "Welcome to RideGo",
            "message": spoken,
            "state": session.state.value,
            "actions": ["Book a ride", "Change language"],
            "data": {"pickup": session.pickup, "language": session.language},
            "accessibility": {"role": "status", "aria_live": "polite"},
        },
    }


class DirectSelectRequest(BaseModel):
    sessionId: Optional[str] = None
    session_id: Optional[str] = None
    ride_id: Optional[str] = None
    vehicle_type: Optional[str] = None
    vehicleType: Optional[str] = None
    meal_id: Optional[str] = None
    mealId: Optional[str] = None
    med_id: Optional[str] = None
    medId: Optional[str] = None
    language: Optional[str] = None
    currentLanguage: Optional[str] = None


class ActionRequest(BaseModel):
    sessionId: Optional[str] = None
    session_id: Optional[str] = None
    language: Optional[str] = None
    currentLanguage: Optional[str] = None


@app.post("/api/voice-turn", response_model=TurnResponse)
def voice_turn(request: VoiceTurnRequest) -> TurnResponse:
    """Accept a voice transcript and advance the conversation."""
    sid = request.sessionId or request.session_id
    lang = request.currentLanguage or request.language or "en"
    if sid:
        session = manager.get(sid)
    else:
        session = manager.create(SessionStartRequest(language=lang))

    transcript = (request.transcript or request.speechText or "").strip()
    if not transcript:
        raise HTTPException(status_code=422,
                            detail="Transcript is required")

    session.language = lang
    active_dom = request.active_domain or session.active_domain
    return flow.handle(session, transcript, active_dom)


@app.post("/api/rides/select", response_model=TurnResponse)
def select_ride(request: DirectSelectRequest) -> TurnResponse:
    """Explicitly select a vehicle option and move to confirmation."""
    sid = request.sessionId or request.session_id
    lang = request.currentLanguage or request.language or "en"
    if sid:
        session = manager.get(sid)
    else:
        session = manager.create(SessionStartRequest(language=lang))

    session.active_domain = "RIDES"
    session.language = lang
    veh = request.vehicle_type or request.vehicleType or request.ride_id or "Auto"
    return flow._do_ride_selection(session, veh)


@app.post("/api/meals/select", response_model=TurnResponse)
def select_meal(request: DirectSelectRequest) -> TurnResponse:
    """Explicitly select a senior comfort meal option."""
    sid = request.sessionId or request.session_id
    lang = request.currentLanguage or request.language or "en"
    if sid:
        session = manager.get(sid)
    else:
        session = manager.create(SessionStartRequest(language=lang))

    session.active_domain = "MEALS"
    session.language = lang
    target_id = request.meal_id or request.mealId or "thali"
    meal = next((m for m in SIMULATED_MEALS if m["id"] == target_id), SIMULATED_MEALS[0])
    session.selected_meal = meal
    session.state = "CONFIRMING_MEAL"
    manager.save(session)

    meal_name = meal.get(f"name_{session.language}", meal["name"])
    rest = meal.get(f"restaurant_{session.language}", meal["restaurant"])
    spoken = {
        "en": f"You chose {meal_name} from {rest} for {meal['price_inr']} rupees. Arrives in {meal['eta_minutes']} minutes. Shall I confirm this order? Please say Yes or No.",
        "te": f"మీరు {rest} నుండి {meal_name} ఎంచుకున్నారు. మొత్తం ధర {meal['price_inr']} రూపాయలు, దాదాపు {meal['eta_minutes']} నిమిషాల్లో వస్తుంది. ఆర్డర్ ఖరారు చేయమంటారా? అవును లేదా కాదు చెప్పండి.",
        "hi": f"आपने {rest} से {meal_name} चुना है। कुल {meal['price_inr']} रुपये, लगभग {meal['eta_minutes']} मिनट में पहुँचेगा। क्या आप ऑर्डर कन्फर्म करना चाहेंगे? हाँ या नहीं बोलें।",
    }.get(session.language, f"Selected {meal['name']} for ₹{meal['price_inr']}. Confirm order?")

    return flow._reply(
        session, spoken, "meal_confirmation", "Confirm Your Meal",
        {"meal": meal, "total_inr": meal["price_inr"], "simulated": True},
        ["Yes, Confirm Order", "Choose Another Meal"],
        options=[meal]
    )


@app.post("/api/meds/select", response_model=TurnResponse)
def select_med(request: DirectSelectRequest) -> TurnResponse:
    """Explicitly select a medicine refill option."""
    sid = request.sessionId or request.session_id
    lang = request.currentLanguage or request.language or "en"
    if sid:
        session = manager.get(sid)
    else:
        session = manager.create(SessionStartRequest(language=lang))

    session.active_domain = "CARE_MEDS"
    session.language = lang
    target_id = request.med_id or request.medId or "bp"
    med = next((m for m in SIMULATED_MEDS if m["id"] == target_id), SIMULATED_MEDS[0])
    session.selected_med = med
    session.state = "CONFIRMING_MED"
    manager.save(session)

    med_name = med.get(f"name_{session.language}", med["name"])
    pharm = med.get(f"pharmacy_{session.language}", med["pharmacy"])
    spoken = {
        "en": f"Refill prescription for {med_name} from {pharm} for {med['price_inr']} rupees? Delivery scheduled for tomorrow at 11:00 AM. Say Yes to confirm or Cancel.",
        "te": f"{pharm} నుండి ₹{med['price_inr']} కు {med_name} రీఫిల్ చేయమంటారా? రేపు ఉదయం 11:00 గంటలకు చేరుకుంటుంది. అవును లేదా రద్దు చెప్పండి.",
        "hi": f"क्या {pharm} से ₹{med['price_inr']} में {med_name} रीफ़िल करूँ? कल सुबह 11:00 बजे डिलीवरी होगी। हाँ या रद्द बोलें।",
    }.get(session.language, f"Refill {med['name']} for ₹{med['price_inr']}? Say Yes or Cancel.")

    return flow._reply(
        session, spoken, "med_confirmation", "Confirm Medicine Refill",
        {"medicine": med, "price_inr": med["price_inr"], "simulated": True},
        ["Yes, Confirm Refill", "Cancel"],
        options=[med]
    )


@app.post("/api/confirm", response_model=TurnResponse)
def confirm_action(request: ActionRequest) -> TurnResponse:
    """Explicitly confirm current pending domain action (Ride, Meal, or Meds)."""
    sid = request.sessionId or request.session_id
    lang = request.currentLanguage or request.language or "en"
    if sid:
        session = manager.get(sid)
    else:
        session = manager.create(SessionStartRequest(language=lang))

    session.language = lang

    # 1. Meals domain confirmation
    if session.active_domain == "MEALS" or session.selected_meal:
        meal = session.selected_meal or SIMULATED_MEALS[0]
        order_num = f"meal-{random.randint(100, 999)}"
        session.meal_order = {
            "order_id": order_num,
            "orderNumber": "284",
            "meal": meal,
            "eta_minutes": meal["eta_minutes"],
            "total_inr": meal["price_inr"],
            "restaurant": meal["restaurant"],
            "status": "In Kitchen",
            "driver_name": "Suresh M.",
            "driver_phone": "+91 98000 11122",
            "simulated": True,
        }
        session.state = "CONFIRMED"
        manager.save(session)
        meal_name = meal.get(f"name_{session.language}", meal["name"])
        rest = meal.get(f"restaurant_{session.language}", meal["restaurant"])
        spoken = {
            "en": f"Your order for {meal_name} from {rest} is confirmed! Driver Suresh M. will deliver in {meal['eta_minutes']} minutes. Total is {meal['price_inr']} rupees.",
            "te": f"మీ {meal_name} ఆర్డర్ ఖరారైంది! డ్రైవర్ సురేష్ దాదాపు {meal['eta_minutes']} నిమిషాల్లో మీ ఇంటికి చేరుస్తారు. మొత్తం {meal['price_inr']} రూపాయలు.",
            "hi": f"आपका {meal_name} का ऑर्डर स्वीकृत हो गया है! डिलीवरी पार्टनर सुरेश लगभग {meal['eta_minutes']} मिनट में पहुँचेंगे। कुल {meal['price_inr']} रुपये।",
        }.get(session.language, f"Order confirmed! Delivery in {meal['eta_minutes']} mins.")
        return flow._reply(session, spoken, "booking_result", "Order Confirmed", session.meal_order, ["Share Delivery", "Home"])

    # 2. Care & Meds confirmation
    if session.active_domain == "CARE_MEDS" or session.selected_med:
        med = session.selected_med or SIMULATED_MEDS[0]
        order_num = f"rx-{random.randint(100, 999)}"
        session.med_order = {
            "order_id": order_num,
            "medicine": med,
            "price_inr": med["price_inr"],
            "pharmacy": med["pharmacy"],
            "status": "Out for Dispatch",
            "partner_name": "Rajesh V.",
            "partner_phone": "+91 98490 22334",
            "delivery_time": "Tomorrow, 11:00 AM",
            "simulated": True,
        }
        session.state = "DISPATCHED"
        manager.save(session)
        med_name = med.get(f"name_{session.language}", med["name"])
        pharm = med.get(f"pharmacy_{session.language}", med["pharmacy"])
        spoken = {
            "en": f"Your prescription refill for {med_name} from {pharm} is confirmed! Out for dispatch with partner Rajesh V. Total is {med['price_inr']} rupees.",
            "te": f"మీ {med_name} రీఫిల్ ఆర్డర్ ఖరారైంది! అపోలో ఫార్మసీ ద్వారా ప్యాక్ చేయబడింది, రేపు ఉదయం 11:00 గంటలకు చేరుకుంటుంది. మొత్తం ₹{med['price_inr']}.",
            "hi": f"आपकी {med_name} की दवा का रीफ़िल ऑर्डर स्वीकृत हो गया है! कल सुबह 11:00 बजे डिलीवरी होगी। कुल ₹{med['price_inr']}।",
        }.get(session.language, f"Refill confirmed! Total is ₹{med['price_inr']}.")
        return flow._reply(session, spoken, "booking_result", "Prescription Confirmed", session.med_order, ["Share Dispatch", "Home"])

    # 3. Default: Rides confirmation
    session.active_domain = "RIDES"
    if not session.selected_ride:
        options = session.ride_options or [opt.model_dump() for opt in aggregator.get_options()]
        session.selected_ride = options[0]

    return flow._handle_approval_turn(session, "confirm")


@app.post("/api/cancel", response_model=TurnResponse)
def cancel_action(request: ActionRequest) -> TurnResponse:
    """Explicitly cancel current pending action and return to browse state."""
    sid = request.sessionId or request.session_id
    lang = request.currentLanguage or request.language or "en"
    if sid:
        session = manager.get(sid)
    else:
        session = manager.create(SessionStartRequest(language=lang))

    session.language = lang

    if session.active_domain == "MEALS":
        session.selected_meal = None
        session.state = "MEAL_SELECT"
        manager.save(session)
        spoken = {
            "en": "Dish selection cancelled. We have Veg Thali, Curd Rice, or Moong Dal Khichdi. Which would you prefer?",
            "te": "వంటకం ఎంపిక రద్దు చేయబడింది. వెజ్ తాలి, పెరుగు అన్నం లేదా ఖిచ్డీ ఉన్నాయి. మీకు ఏది కావాలి?",
            "hi": "व्यंजन चयन रद्द किया गया। वेज थाली, दही चावल या खिचड़ी उपलब्ध हैं। कौन सा पसंद करेंगे?",
        }.get(session.language, "Meal cancelled. Choose another meal.")
        return flow._reply(session, spoken, "meal_selection", "Meal Options", {"options": SIMULATED_MEALS}, ["Select Thali", "Select Curd Rice", "Select Khichdi"], options=SIMULATED_MEALS)

    if session.active_domain == "CARE_MEDS":
        session.selected_med = None
        session.state = "MED_SELECT"
        manager.save(session)
        spoken = {
            "en": "Prescription refill cancelled. We have Telmisartan 40mg or Metformin 500mg. Which would you like to refill?",
            "te": "రీఫిల్ రద్దు చేయబడింది. టెల్మిసార్టన్ 40ఎంజీ లేదా మెట్‌ఫార్మిన్ 500ఎంజీ ఉన్నాయి. ఏ మందు రీఫిల్ చేయాలి?",
            "hi": "रीफ़िल रद्द किया गया। टेलमिसार्टन 40mg या मेटफॉर्मिन 500mg उपलब्ध हैं। कौन सी दवा रीफ़िल करनी है?",
        }.get(session.language, "Refill cancelled. Choose another medicine.")
        return flow._reply(session, spoken, "med_refill", "Active Prescriptions", {"options": SIMULATED_MEDS}, ["Refill Telmisartan", "Refill Metformin"], options=SIMULATED_MEDS)

    # Rides cancel
    session.active_domain = "RIDES"
    return flow._do_cancel(session)


@app.get("/api/session/{session_id}")
def get_session(session_id: str) -> Dict[str, Any]:
    """Return full session state."""
    return manager.get(session_id).model_dump()


@app.post("/api/session/{session_id}/reset")
def reset_session(session_id: str) -> Dict[str, Any]:
    """Wipe booking data but keep the session alive."""
    session = manager.get(session_id)
    manager.reset(session)
    manager.record(session, "session_reset")
    spoken = say(session.language, "reset_done")
    session.last_spoken = spoken
    manager.save(session)
    return {
        "sessionId": session.session_id,
        "state": session.state.value,
        "spoken_text": spoken,
    }


@app.get("/api/rides/{session_id}")
def get_rides(session_id: str) -> Dict[str, Any]:
    """Return ride options for a session (generates them if empty)."""
    session = manager.get(session_id)
    if not session.ride_options:
        options = aggregator.get_options()
        session.ride_options = [opt.model_dump() for opt in options]
        manager.save(session)
    return {
        "sessionId": session.session_id,
        "count": len(session.ride_options),
        "rides": session.ride_options,
    }


@app.post("/api/guardian/share")
def guardian_share(request: GuardianShareRequest) -> Dict[str, Any]:
    """Simulate sharing trip details with a trusted contact.

    No real SMS / email / webhook is sent—this is a demo only.
    """
    session = manager.get(request.sessionId)

    if not request.consent:
        raise HTTPException(status_code=400,
                            detail="User consent is required to share")
    if session.state != RideState.BOOKED or not session.booking:
        raise HTTPException(status_code=409,
                            detail="No active booking to share")

    result = {
        "status": "SIMULATED_SHARE",
        "sent": False,
        "message": (
            "Demo only: no SMS, email, or push notification was sent. "
            "In a production build a real notification provider would "
            "deliver this."
        ),
        "guardian_name": request.guardian_name,
        "contact": request.contact,
        "tracking_url": session.booking["tracking_url"],
        "booking_id": session.booking["booking_id"],
    }
    manager.record(session, "guardian_share_simulated")
    return result


@app.get("/api/history")
def get_history(limit: int = Query(default=50, ge=1, le=200)) -> Dict[str, Any]:
    """Return recent in-memory events, newest first."""
    recent = list(reversed(manager.history[-limit:]))
    return {"count": len(recent), "items": recent}


@app.post("/api/voice-intent", response_model=VoiceIntentResponse)
def voice_intent(request: VoiceIntentRequest) -> VoiceIntentResponse:
    """Classify natural language voice transcripts for the elder-friendly frontend.
    
    Supports English, Hindi, and Telugu.
    Zero external secret API keys required.
    """
    raw = request.transcript.strip()
    if not raw:
        raise HTTPException(status_code=400, detail="Transcript cannot be empty")

    lang = request.language if request.language in SUPPORTED_LANGUAGES else "en"
    normed = intent_engine.normalize(raw)

    # 1. Emergency detection
    emergency_patterns = [
        re.compile(r"\b(emergency|ambulance|police|sos|urgent|doctor|save\s*me|help\s*me|accident|danger)\b", re.I),
        re.compile(r"(इमरजेंसी|एम्बुलेंस|पुलिस|मदद|डॉक्टर|बचाओ|खतरा)", re.I),
        re.compile(r"(ఎమర్జెన్సీ|అంబులెన్స్|పోలీస్|కాపాడండి|డాక్టర్|ఆపద)", re.I),
    ]
    if any(p.search(raw) for p in emergency_patterns):
        spoken = {
            "en": "Connecting you to emergency assistance and alerting family immediately. Stay calm.",
            "hi": "आपातकालीन सहायता से संपर्क किया जा रहा है और परिवार को सूचित किया जा रहा है। शांत रहें।",
            "te": "ఎమర్జెన్సీ సహాయానికి కనెక్ట్ చేస్తున్నాం, కుటుంబానికి సమాచారం పంపుతున్నాం. ధైర్యంగా ఉండండి.",
        }.get(lang, "Connecting you to emergency assistance. Stay calm.")
        return VoiceIntentResponse(
            intent="emergency",
            destinationName="",
            destinationAddress="",
            vehicleType="Auto",
            estimatedFareInr=0,
            etaMinutes=0,
            contactTarget="Emergency SOS / Ambulance (108)",
            spokenReply=spoken,
        )

    # 2. Family call detection
    family_patterns = [
        re.compile(r"\b(call\s+(?:my\s+)?(?:daughter|son|priya|ramesh|family|doctor)|talk\s+to\s+(?:priya|ramesh|daughter|son))\b", re.I),
        re.compile(r"(प्रिया|रमेश|बेटी|बेटा|परिवार)\s*(?:को\s*)?(?:फोन|कॉल|बात)", re.I),
        re.compile(r"(ప్రియా|రమేష్|కూతురు|కొడుకు|కుటుంబం)\s*(?:కి\s*)?(?:కాల్|ఫోన్|మాట్లాడు)", re.I),
    ]
    if any(p.search(raw) for p in family_patterns):
        target = "Priya (Daughter)"
        if "ramesh" in normed or "son" in normed or "बेटा" in raw or "కొడుకు" in raw:
            target = "Ramesh (Son)"
        spoken = {
            "en": f"Calling {target} for you now. Please hold on.",
            "hi": f"आपके लिए {target} को फोन मिलाया जा रहा है। कृपया रुकिए।",
            "te": f"మీ కోసం {target} కి కాల్ కలుపుతున్నాం. దయచేసి వేచి ఉండండి.",
        }.get(lang, f"Calling {target} for you now.")
        return VoiceIntentResponse(
            intent="call_family",
            destinationName="",
            destinationAddress="",
            vehicleType="Auto",
            estimatedFareInr=0,
            etaMinutes=0,
            contactTarget=target,
            spokenReply=spoken,
        )

    # 3. Meal and lunch ordering detection for senior comfort
    meal_patterns = [
        re.compile(r"\b(meal|food|lunch|dinner|breakfast|thali|curd\s*rice|khichdi|hungry|eat|order\s*food|order\s*lunch)\b", re.I),
        re.compile(r"(खाना|भोजन|थाली|दही\s*चावल|खिचड़ी|भूख|लंच)", re.I),
        re.compile(r"(భోజనం|ఆహారం|తాలి|పెరుగు\s*అన్నం|ఖిచ్డీ|ఆకలి|లంచ్)", re.I),
    ]
    if any(p.search(raw) for p in meal_patterns):
        spoken = {
            "en": "Opening meal selection for Dadaji. Choose Classic Veg Thali, Curd Rice, or Moong Dal Khichdi.",
            "hi": "दादाजी के लिए हल्का और सुपाच्य भोजन मेनू खोल रहे हैं। वेज थाली, दही चावल या खिचड़ी चुनें।",
            "te": "తాతయ్య కోసం మృదువైన మరియు తేలికైన భోజనం మెనూ తెరుస్తున్నాం. వెజ్ తాలి, పెరుగు అన్నం లేదా ఖిచ్డీ ఎంచుకోండి.",
        }.get(lang, "Opening meal selection for Dadaji.")
        return VoiceIntentResponse(
            intent="order_meal",
            destinationName="Meal Selection",
            destinationAddress="Annapurna Hotel / Shanti Tiffin Center",
            vehicleType="Delivery",
            estimatedFareInr=140,
            etaMinutes=25,
            contactTarget="Dadaji Meals",
            spokenReply=spoken,
        )

    # 4. Medicine refill and pharmacy schedule detection for senior care
    med_patterns = [
        re.compile(r"\b(med|meds|medicine|medicines|prescription|refill|tablet|tablets|pharmacy|telmisartan|doctor|pill|pills|dosage)\b", re.I),
        re.compile(r"(दवा|दवाई|दवाइयां|दवाइयाँ|गोली|गोलियां|गोलियाँ|फार्मेसी|प्रिस्क्रिप्शन|रिफिल|खुराक)", re.I),
        re.compile(r"(మందు|మందులు|మాత్రలు|టాబ్లెట్|ఫార్మసీ|ప్రిస్క్రిప్షన్|రీఫిల్|ఆరోగ్యం|డోస్)", re.I),
    ]
    if any(p.search(raw) for p in med_patterns):
        spoken = {
            "en": "Opening your Apollo Pharmacy medicine refill schedule for Telmisartan.",
            "hi": "अपोलो फार्मेसी से आपकी टेलमिसार्टन दवा का रीफ़िल शेड्यूल खोल रहे हैं।",
            "te": "అపోలో ఫార్మసీ నుండి మీ టెల్మిసార్టన్ మందుల రీఫిల్ షెడ్యూల్ తెరుస్తున్నాం.",
        }.get(lang, "Opening medicine refill schedule.")
        return VoiceIntentResponse(
            intent="medicine_refill",
            destinationName="Apollo Pharmacy Meds Refill",
            destinationAddress="Apollo Pharmacy, Jubilee Hills",
            vehicleType="Health Delivery",
            estimatedFareInr=140,
            etaMinutes=24 * 60,
            contactTarget="Rajesh V.",
            spokenReply=spoken,
        )

    # 5. Check for saved places matches
    dest_name = ""
    dest_address = ""
    if request.savedPlaces:
        for p in request.savedPlaces:
            lbl = (p.label or "").lower()
            addr = (p.address or "").lower()
            first_seg = (p.address or "").split(",")[0].strip()
            if "apollo" in normed and "apollo" in addr:
                dest_name = first_seg
                dest_address = p.address or ""
                break
            if lbl and (lbl in normed or any(word in normed for word in lbl.split() if len(word) > 2)):
                dest_name = first_seg if first_seg and any(w in normed for w in first_seg.lower().split() if len(w) > 3) else (p.label or first_seg)
                dest_address = p.address or ""
                break
            if addr and any(part.strip() in normed for part in addr.split(",") if len(part.strip()) > 3):
                dest_name = first_seg or p.label or ""
                dest_address = p.address or ""
                break

    # Language-aware canonical Hyderabad landmarks (always returned in the active selected language)
    canonical_landmarks = {
        "hospital": {
            "en": ("Apollo Hospitals", "Apollo Hospitals, Jubilee Hills, Hyderabad"),
            "hi": ("अपोलो अस्पताल", "अपोलो हॉस्पिटल्स, जुबली हिल्स, हैदराबाद"),
            "te": ("అపోలో హాస్పిటల్", "అపోలో హాస్పిటల్స్, జూబ్లీ హिल्స్, హైదరాబాద్"),
        },
        "temple": {
            "en": ("Birla Mandir", "Birla Mandir, Naubat Pahad, Hyderabad"),
            "hi": ("बिड़ला मंदिर", "बिड़ला मंदिर, नौबत पहाड़, हैदराबाद"),
            "te": ("బిర్లా మందిర్", "బిర్లా మందిర్, నౌబత్ పహాడ్, హైదరాబాద్"),
        },
        "market": {
            "en": ("Rythu Bazaar", "Rythu Bazaar, Erragadda, Hyderabad"),
            "hi": ("रैतु बाज़ार", "रैतु बाज़ार, इर्रागड्डा, हैदराबाद"),
            "te": ("రైతు బజార్", "రైతు బజార్, ఎర్రగడ్డ, హైదరాబాద్"),
        },
        "station": {
            "en": ("Secunderabad Railway Station", "Secunderabad Railway Station, Secunderabad"),
            "hi": ("सिकंदराबाद रेलवे स्टेशन", "सिकंदराबाद रेलवे स्टेशन, हैदराबाद"),
            "te": ("సికింద్రాబాద్ రైల్వే స్టేషన్", "సికింద్రాబాద్ రైల్వే స్టేషన్, హైదరాబాద్"),
        },
        "airport": {
            "en": ("Rajiv Gandhi International Airport", "RGIA, Shamshabad, Hyderabad"),
            "hi": ("राजीव गांधी अंतर्राष्ट्रीय हवाई अड्डा", "शमशाबाद, हैदराबाद"),
            "te": ("రాజీవ్ గాంధీ విమానాశ్రయం", "శంషాబాద్, హైదరాబాద్"),
        },
        "home": {
            "en": ("Home", request.currentLocation or "Road 12, Banjara Hills, Hyderabad"),
            "hi": ("घर", "रोड 12, बंजारा हिल्स, हैदराबाद"),
            "te": ("ఇల్లు", "రోడ్ 12, బंजारा హिल्स, హైదరాబాద్"),
        },
    }

    keyword_to_canonical = {
        "apollo": "hospital", "hospital": "hospital", "अपोलो": "hospital", "अस्पताल": "hospital", "हॉस्पिटल": "hospital", "అపోలో": "hospital", "హాస్పిటల్": "hospital", "ఆసుపత్రి": "hospital",
        "temple": "temple", "birla": "temple", "बिड़ला": "temple", "मंदिर": "temple", "బిర్లా": "temple", "మందిర్": "temple", "గుడి": "temple", "దేవాలయం": "temple",
        "market": "market", "rythu": "market", "रैतु": "market", "बाज़ार": "market", "मंडी": "market", "రైతు": "market", "బజార్": "market", "మార్కెట్": "market",
        "railway": "station", "station": "station", "सिकंदराबाद": "station", "रेलवे": "station", "स्टेशन": "station", "సికింద్రాబాద్": "station", "రైల్వే": "station", "స్టేషన్": "station",
        "airport": "airport", "एयरपोर्ट": "airport", "విమానాశ్రయం": "airport",
        "home": "home", "घर": "home", "ఇల్లు": "home",
    }

    for kw, canon_key in keyword_to_canonical.items():
        if kw in normed:
            dest_name, dest_address = canonical_landmarks[canon_key].get(lang, canonical_landmarks[canon_key]["en"])
            break

    if not dest_name:
        extracted = intent_engine.extract_destination(raw)
        if extracted:
            dest_name = extracted
            dest_address = f"{extracted}, Hyderabad"

    # 4. If destination found -> book_ride intent
    if dest_name:
        # Determine vehicle type
        vehicle_type = "Mini AC Cab"
        base_fare = 175
        base_eta = 4

        pref = intent_engine.preference(raw)
        if pref == "Auto" or any(k in normed for k in ["auto", "rickshaw", "cheap", "sasti", "सस्ता", "सस्ती", "ऑटो", "रिक्शा", "తక్కువ", "ఆటో", "రిక్షా"]):
            vehicle_type = "Auto"
            base_fare = 95
            base_eta = 3
        elif pref == "Sedan" or any(k in normed for k in ["sedan", "prime", "comfort", "आरामदायक", "सेडान", "बड़ी", "సుఖంగా", "సెడాన్", "పెద్ద", "big"]):
            vehicle_type = "Prime Sedan"
            base_fare = 260
            base_eta = 6

        localized_vehicle = {
            "Auto": {"en": "Auto", "hi": "ऑटो", "te": "ఆటో"},
            "Mini AC Cab": {"en": "Mini AC Cab", "hi": "मिनी एसी कैब", "te": "మినీ ఏసీ క్యాబ్"},
            "Prime Sedan": {"en": "Prime Sedan", "hi": "प्राइम सेडान", "te": "ప్రైమ్ సెడాన్"},
        }.get(vehicle_type, {}).get(lang, vehicle_type)

        spoken = {
            "en": f"Found a {localized_vehicle} to {dest_name}. Distance is 5.5 km, estimated fare is {base_fare} rupees, arriving in {base_eta} minutes. Shall I confirm?",
            "hi": f"{dest_name} के लिए {localized_vehicle} तैयार है। यात्रा दूरी 5.5 कि.मी., किराया करीब {base_fare} रुपये है, {base_eta} मिनट में आएगी। क्या बुक करूँ?",
            "te": f"{dest_name} కి {localized_vehicle} సిద్ధంగా ఉంది. ప్రయాణ దూరం 5.5 కి.మీ., ఛార్జ్ సుమారు {base_fare} రూపాయలు, {base_eta} నిమిషాల్లో వస్తుంది. బుక్ చేయమంటారా?",
        }.get(lang, f"Found a {localized_vehicle} for {dest_name} for {base_fare} rupees.")

        return VoiceIntentResponse(
            intent="book_ride",
            destinationName=dest_name,
            destinationAddress=dest_address or f"{dest_name}, Hyderabad",
            vehicleType=vehicle_type,
            estimatedFareInr=base_fare,
            etaMinutes=base_eta,
            contactTarget=None,
            spokenReply=spoken,
        )

    # 5. General info / greeting
    spoken_info = {
        "en": "Hello! I am your RideGo assistant. Tell me where you would like to go, like the hospital, market, or temple.",
        "hi": "नमस्ते! मैं आपका RideGo सहायक हूँ। बताएँ आप कहाँ जाना चाहते हैं, जैसे अस्पताल, बाज़ार या मंदिर।",
        "te": "నమస్కారం! నేను మీ RideGo సహాయకుడిని. మీరు ఎక్కడికి వెళ్ళాలో చెప్పండి, ఉదాహరణకు హాస్పిటల్ లేదా గుడి.",
    }.get(lang, "Hello! Where would you like to go today?")

    return VoiceIntentResponse(
        intent="info",
        destinationName="",
        destinationAddress="",
        vehicleType="Auto",
        estimatedFareInr=0,
        etaMinutes=0,
        contactTarget=None,
        spokenReply=spoken_info,
    )


@app.post("/api/audio-transcribe")
async def audio_transcribe(
    file: UploadFile = File(...),
    language: str = Form("en"),
) -> Dict[str, Any]:
    """Transcribe elder user's voice recorded via browser MediaRecorder / WebAudio.
    
    Accepts 16-bit Mono WAV audio.
    Processes via speech_recognition or returns clear diagnostic status.
    Works seamlessly even when browser Shields (Brave/Edge) block Google Speech WebSockets.
    """
    try:
        content = await file.read()
        if not content or len(content) < 50:
            return {"transcript": "", "error": "Empty audio"}
        
        try:
            import speech_recognition as sr
        except ImportError:
            return {"transcript": "", "error": "SpeechRecognition library not installed"}
        
        r = sr.Recognizer()
        r.energy_threshold = 300
        r.dynamic_energy_threshold = True
        
        with sr.AudioFile(io.BytesIO(content)) as source:
            audio = r.record(source)
            
        lang_map = {"en": "en-IN", "hi": "hi-IN", "te": "te-IN"}
        lang_code = lang_map.get(language, "en-IN")
        
        transcript = r.recognize_google(audio, language=lang_code)
        return {"transcript": transcript.strip(), "error": None}
    except Exception as e:
        err_type = type(e).__name__
        if "UnknownValueError" in err_type:
            return {"transcript": "", "error": "no_speech_detected"}
        return {"transcript": "", "error": str(e)}


# Direct script launch

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
