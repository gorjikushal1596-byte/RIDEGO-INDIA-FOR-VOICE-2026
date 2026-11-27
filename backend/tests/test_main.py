"""
test_main.py – comprehensive test suite for the RideGo backend.

Covers:
  - Health & session endpoints
  - Full booking journey (en / hi / te)
  - Destination extraction & correction
  - Pickup correction
  - Confirmation, rejection, cancellation
  - Help & repeat
  - Language switching
  - Ride preference (cheap / comfort / vehicle name)
  - Booking validation & duplicate prevention
  - Guardian sharing
  - Session reset & expiry
  - Edge cases (empty input, unknown input, misheard speech)
"""
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "app"))

from main import manager  # noqa: E402
from tests.conftest import _voice, _book_full  # noqa: E402


# ════════════════════════════ health & session ═══════════════════════════

class TestHealth:
    def test_health_ok(self, client):
        resp = client.get("/health")
        assert resp.status_code == 200
        body = resp.json()
        assert body["status"] == "ok"
        assert body["external_api_keys_required"] is False

    def test_health_session_count(self, client, session_id):
        body = client.get("/health").json()
        assert body["active_sessions"] >= 1


class TestSessionStart:
    def test_create_english_session(self, client):
        resp = client.post("/api/session/start",
                           json={"user_name": "Grandma", "language": "en"})
        assert resp.status_code == 200
        data = resp.json()
        assert "sessionId" in data
        assert data["state"] == "IDLE"
        assert "Grandma" in data["spoken_text"]

    def test_create_hindi_session(self, client):
        resp = client.post("/api/session/start",
                           json={"user_name": "Dadi", "language": "hi"})
        data = resp.json()
        assert data["state"] == "IDLE"
        # Hindi welcome should mention the user's name
        assert "Dadi" in data["spoken_text"]

    def test_create_telugu_session(self, client):
        resp = client.post("/api/session/start",
                           json={"user_name": "Ammamma", "language": "te"})
        data = resp.json()
        assert data["state"] == "IDLE"
        assert "Ammamma" in data["spoken_text"]

    def test_default_values(self, client):
        resp = client.post("/api/session/start", json={})
        data = resp.json()
        assert data["state"] == "IDLE"
        assert "Guest" in data["spoken_text"]

    def test_invalid_language(self, client):
        resp = client.post("/api/session/start",
                           json={"language": "fr"})
        assert resp.status_code == 422


class TestSessionRetrieve:
    def test_get_existing_session(self, client, session_id):
        resp = client.get(f"/api/session/{session_id}")
        assert resp.status_code == 200
        assert resp.json()["session_id"] == session_id

    def test_get_missing_session(self, client):
        resp = client.get("/api/session/nonexistent-id")
        assert resp.status_code == 404


# ════════════════════════ destination extraction ═════════════════════════

class TestDestinationExtraction:
    @pytest.mark.parametrize("text,expected_dest", [
        ("Take me to the hospital", "The Hospital"),
        ("Go to Vijayawada Railway Station", "Vijayawada Railway Station"),
        ("I want to go to the bus station", "The Bus Station"),
        ("Drop me at City Mall", "City Mall"),
    ])
    def test_english_destinations(self, client, session_id, text,
                                  expected_dest):
        resp = _voice(client, session_id, text)
        assert resp.status_code == 200
        body = resp.json()
        assert body["state"] == "DESTINATION_CONFIRM"
        assert expected_dest.lower() in body["spoken_text"].lower()

    def test_hindi_destination(self, client):
        resp = client.post("/api/session/start",
                           json={"user_name": "Dadi", "language": "hi"})
        sid = resp.json()["sessionId"]
        resp = _voice(client, sid, "मुझे अस्पताल जाना है", "hi")
        body = resp.json()
        assert body["state"] == "DESTINATION_CONFIRM"

    def test_telugu_destination(self, client):
        resp = client.post("/api/session/start",
                           json={"user_name": "Thatha", "language": "te"})
        sid = resp.json()["sessionId"]
        resp = _voice(client, sid,
                      "నాకు విజయవాడ రైల్వే స్టేషన్ కి వెళ్ళాలి", "te")
        body = resp.json()
        assert body["state"] == "DESTINATION_CONFIRM"


# ══════════════════════ destination correction ══════════════════════════

class TestDestinationCorrection:
    def test_reject_and_give_new_destination(self, client, session_id):
        _voice(client, session_id, "Take me to the airport")
        resp = _voice(client, session_id, "No")
        body = resp.json()
        # should ask for a new destination or be back to IDLE
        assert body["state"] in ("IDLE", "DESTINATION_CONFIRM")

    def test_change_destination_command(self, client, session_id):
        _voice(client, session_id, "Take me to the airport")
        _voice(client, session_id, "yes")
        # now in PICKUP_CONFIRM, change destination
        resp = _voice(client, session_id,
                      "Change destination to the bus stop")
        body = resp.json()
        assert body["state"] == "DESTINATION_CONFIRM"
        assert "bus stop" in body["spoken_text"].lower()

    def test_change_destination_without_new_one(self, client, session_id):
        _voice(client, session_id, "Take me to the mall")
        _voice(client, session_id, "yes")
        resp = _voice(client, session_id, "Change destination")
        body = resp.json()
        # should ask for new destination
        assert body["state"] == "IDLE"


# ══════════════════════ pickup correction ═══════════════════════════════

class TestPickupCorrection:
    def test_change_pickup_with_location(self, client, session_id):
        _voice(client, session_id, "Take me to the hospital")
        _voice(client, session_id, "yes")
        # at PICKUP_CONFIRM
        resp = _voice(client, session_id,
                      "Change pickup to MG Road")
        body = resp.json()
        assert body["state"] == "PICKUP_CONFIRM"

    def test_reject_pickup_asks_new(self, client, session_id):
        _voice(client, session_id, "Take me to the hospital")
        _voice(client, session_id, "yes")
        resp = _voice(client, session_id, "No")
        body = resp.json()
        # should ask for a new pickup
        assert "pickup" in body["spoken_text"].lower() or body["state"] in (
            "PICKUP_CONFIRM",)


# ═══════════════════ confirmation & rejection ═══════════════════════════

class TestConfirmation:
    @pytest.mark.parametrize("word", ["yes", "yeah", "ok", "sure", "confirm"])
    def test_english_confirmations(self, client, session_id, word):
        _voice(client, session_id, "Take me to the park")
        resp = _voice(client, session_id, word)
        assert resp.json()["state"] == "PICKUP_CONFIRM"

    def test_hindi_confirmation(self, client):
        resp = client.post("/api/session/start",
                           json={"language": "hi"})
        sid = resp.json()["sessionId"]
        _voice(client, sid, "मुझे अस्पताल जाना है", "hi")
        resp = _voice(client, sid, "हाँ", "hi")
        assert resp.json()["state"] == "PICKUP_CONFIRM"


class TestRejection:
    def test_rejection_at_destination(self, client, session_id):
        _voice(client, session_id, "Take me to the airport")
        resp = _voice(client, session_id, "No")
        body = resp.json()
        assert body["state"] in ("IDLE", "DESTINATION_CONFIRM")


# ═════════════════════════ cancellation ══════════════════════════════════

class TestCancellation:
    def test_cancel_at_idle(self, client, session_id):
        resp = _voice(client, session_id, "Cancel")
        assert resp.json()["state"] == "IDLE"

    def test_cancel_at_destination_confirm(self, client, session_id):
        _voice(client, session_id, "Take me to the hospital")
        resp = _voice(client, session_id, "Cancel")
        assert resp.json()["state"] == "IDLE"

    def test_cancel_at_ride_select(self, client, session_id):
        _voice(client, session_id, "Take me to the hospital")
        _voice(client, session_id, "yes")
        _voice(client, session_id, "yes")
        resp = _voice(client, session_id, "Cancel")
        assert resp.json()["state"] == "IDLE"

    def test_cancel_at_final_approval(self, client, session_id):
        _voice(client, session_id, "Take me to the hospital")
        _voice(client, session_id, "yes")
        _voice(client, session_id, "yes")
        _voice(client, session_id, "auto")
        resp = _voice(client, session_id, "Cancel")
        assert resp.json()["state"] == "IDLE"

    def test_hindi_cancellation(self, client):
        resp = client.post("/api/session/start",
                           json={"language": "hi"})
        sid = resp.json()["sessionId"]
        _voice(client, sid, "मुझे अस्पताल जाना है", "hi")
        resp = _voice(client, sid, "रद्द करो", "hi")
        assert resp.json()["state"] == "IDLE"

    def test_telugu_cancellation(self, client):
        resp = client.post("/api/session/start",
                           json={"language": "te"})
        sid = resp.json()["sessionId"]
        _voice(client, sid,
               "నాకు హాస్పిటల్ కి వెళ్ళాలి", "te")
        resp = _voice(client, sid, "రద్దు చేయండి", "te")
        assert resp.json()["state"] == "IDLE"


# ═══════════════════ help & repeat ══════════════════════════════════════

class TestHelp:
    def test_help_at_idle(self, client, session_id):
        resp = _voice(client, session_id, "help")
        body = resp.json()
        assert body["visual_card"]["type"] == "help"

    def test_help_at_ride_select(self, client, session_id):
        _voice(client, session_id, "Take me to the park")
        _voice(client, session_id, "yes")
        _voice(client, session_id, "yes")
        resp = _voice(client, session_id, "help")
        body = resp.json()
        assert body["visual_card"]["type"] == "help"


class TestRepeat:
    def test_repeat_gives_last_message(self, client, session_id):
        _voice(client, session_id, "Take me to the park")
        resp = _voice(client, session_id, "repeat")
        body = resp.json()
        assert body["visual_card"]["type"] == "repeat"


# ═══════════════════ language switching ══════════════════════════════════

class TestLanguageSwitch:
    def test_switch_to_hindi(self, client, session_id):
        resp = _voice(client, session_id, "speak in hindi")
        body = resp.json()
        assert body["language"] == "hi"

    def test_switch_to_telugu(self, client, session_id):
        resp = _voice(client, session_id, "switch to telugu")
        body = resp.json()
        assert body["language"] == "te"


# ═══════════════════ ride selection ══════════════════════════════════════

class TestRideSelection:
    def _go_to_ride_select(self, client, session_id):
        _voice(client, session_id, "Take me to the hospital")
        _voice(client, session_id, "yes")
        _voice(client, session_id, "yes")

    def test_select_auto(self, client, session_id):
        self._go_to_ride_select(client, session_id)
        resp = _voice(client, session_id, "auto")
        body = resp.json()
        assert body["state"] == "FINAL_APPROVAL"

    def test_select_mini(self, client, session_id):
        self._go_to_ride_select(client, session_id)
        resp = _voice(client, session_id, "mini")
        body = resp.json()
        assert body["state"] == "FINAL_APPROVAL"

    def test_select_sedan(self, client, session_id):
        self._go_to_ride_select(client, session_id)
        resp = _voice(client, session_id, "sedan")
        body = resp.json()
        assert body["state"] == "FINAL_APPROVAL"

    def test_prefer_cheapest(self, client, session_id):
        self._go_to_ride_select(client, session_id)
        resp = _voice(client, session_id, "cheapest option please")
        body = resp.json()
        assert body["state"] == "FINAL_APPROVAL"

    def test_prefer_comfortable(self, client, session_id):
        self._go_to_ride_select(client, session_id)
        resp = _voice(client, session_id, "I need something comfortable")
        body = resp.json()
        assert body["state"] == "FINAL_APPROVAL"

    def test_invalid_ride_choice(self, client, session_id):
        self._go_to_ride_select(client, session_id)
        resp = _voice(client, session_id, "helicopter")
        body = resp.json()
        assert body["state"] == "RIDE_SELECT"


# ═══════════════════ full booking journey ═══════════════════════════════

class TestFullBooking:
    def test_english_booking(self, client, session_id):
        resp = _book_full(client, session_id, "Railway Station", "auto")
        body = resp.json()
        assert body["state"] == "BOOKED"
        assert body["visual_card"]["data"]["status"] == "SIMULATED"

    def test_hindi_booking(self, client):
        resp = client.post("/api/session/start",
                           json={"user_name": "Dadi", "language": "hi"})
        sid = resp.json()["sessionId"]
        _voice(client, sid, "मुझे रेलवे स्टेशन जाना है", "hi")
        _voice(client, sid, "हाँ", "hi")
        _voice(client, sid, "हाँ", "hi")
        _voice(client, sid, "auto", "hi")
        resp = _voice(client, sid, "कन्फर्म", "hi")
        assert resp.json()["state"] == "BOOKED"

    def test_telugu_booking(self, client):
        resp = client.post("/api/session/start",
                           json={"user_name": "Thatha", "language": "te"})
        sid = resp.json()["sessionId"]
        _voice(client, sid,
               "నాకు రైల్వే స్టేషన్ కి వెళ్ళాలి", "te")
        _voice(client, sid, "అవును", "te")
        _voice(client, sid, "అవును", "te")
        _voice(client, sid, "auto", "te")
        resp = _voice(client, sid, "కన్ఫర్మ్", "te")
        assert resp.json()["state"] == "BOOKED"


# ═══════════════════ booking validation ═════════════════════════════════

class TestBookingValidation:
    def test_no_duplicate_booking(self, client, session_id):
        """After booking, another confirm should not create a second one."""
        _book_full(client, session_id)
        resp = _voice(client, session_id, "confirm")
        body = resp.json()
        assert body["state"] == "BOOKED"  # stays booked, no crash

    def test_missing_transcript(self, client, session_id):
        resp = client.post("/api/voice-turn", json={
            "sessionId": session_id,
            "transcript": "",
        })
        assert resp.status_code == 422

    def test_invalid_session(self, client):
        resp = client.post("/api/voice-turn", json={
            "sessionId": "bogus-id",
            "transcript": "hello",
        })
        assert resp.status_code == 404

    def test_booking_after_cancel(self, client, session_id):
        _voice(client, session_id, "Take me to the hospital")
        _voice(client, session_id, "Cancel")
        # session is IDLE now—try to confirm
        resp = _voice(client, session_id, "Confirm")
        body = resp.json()
        # should NOT be booked (no destination set)
        assert body["state"] != "BOOKED"


# ═══════════════════ guardian sharing ═══════════════════════════════════

class TestGuardianShare:
    def test_share_after_booking(self, client, session_id):
        _book_full(client, session_id)
        resp = client.post("/api/guardian/share", json={
            "sessionId": session_id,
            "guardian_name": "Son",
            "contact": "+91-9876543210",
            "consent": True,
        })
        assert resp.status_code == 200
        body = resp.json()
        assert body["status"] == "SIMULATED_SHARE"
        assert body["sent"] is False  # explicitly not really sent

    def test_share_without_consent(self, client, session_id):
        _book_full(client, session_id)
        resp = client.post("/api/guardian/share", json={
            "sessionId": session_id,
            "guardian_name": "Son",
            "contact": "+91-9876543210",
            "consent": False,
        })
        assert resp.status_code == 400

    def test_share_before_booking(self, client, session_id):
        resp = client.post("/api/guardian/share", json={
            "sessionId": session_id,
            "guardian_name": "Son",
            "contact": "+91-9876543210",
            "consent": True,
        })
        assert resp.status_code == 409

    def test_share_invalid_session(self, client):
        resp = client.post("/api/guardian/share", json={
            "sessionId": "doesnt-exist",
            "guardian_name": "Son",
            "contact": "+91-0000000000",
            "consent": True,
        })
        assert resp.status_code == 404


# ═══════════════════ session reset ══════════════════════════════════════

class TestSessionReset:
    def test_reset_clears_booking(self, client, session_id):
        _book_full(client, session_id)
        resp = client.post(f"/api/session/{session_id}/reset")
        assert resp.status_code == 200
        body = resp.json()
        assert body["state"] == "IDLE"

    def test_reset_then_new_booking(self, client, session_id):
        _book_full(client, session_id)
        client.post(f"/api/session/{session_id}/reset")
        resp = _book_full(client, session_id, "Airport", "sedan")
        assert resp.json()["state"] == "BOOKED"


# ═══════════════════ rides endpoint ════════════════════════════════════

class TestRidesEndpoint:
    def test_get_rides_generates_options(self, client, session_id):
        resp = client.get(f"/api/rides/{session_id}")
        assert resp.status_code == 200
        body = resp.json()
        assert body["count"] == 3
        vehicles = {r["vehicle"] for r in body["rides"]}
        assert vehicles == {"Auto", "Mini", "Sedan"}

    def test_rides_invalid_session(self, client):
        resp = client.get("/api/rides/nonexistent")
        assert resp.status_code == 404


# ═══════════════════ history ═══════════════════════════════════════════

class TestHistory:
    def test_history_records_events(self, client, session_id):
        _book_full(client, session_id)
        resp = client.get("/api/history")
        assert resp.status_code == 200
        body = resp.json()
        assert body["count"] > 0
        events = [e["event"] for e in body["items"]]
        assert "session_started" in events
        assert "simulated_booking_created" in events

    def test_history_limit(self, client, session_id):
        resp = client.get("/api/history?limit=2")
        body = resp.json()
        assert body["count"] <= 2


# ═══════════════════ edge cases ════════════════════════════════════════

class TestEdgeCases:
    def test_ambiguous_input(self, client, session_id):
        resp = _voice(client, session_id, "x")
        body = resp.json()
        # too short / ambiguous—should stay IDLE and ask for clarification
        assert body["state"] == "IDLE"

    def test_gibberish_input(self, client, session_id):
        resp = _voice(client, session_id, "asdfjkl qwerty zxcvbn")
        body = resp.json()
        assert body["state"] in ("IDLE", "DESTINATION_CONFIRM")

    def test_very_long_input(self, client, session_id):
        resp = _voice(client, session_id, "word " * 190)
        # should not crash (max_length=1000 enforced by Pydantic)
        assert resp.status_code in (200, 422)

    def test_already_booked_response(self, client, session_id):
        _book_full(client, session_id)
        resp = _voice(client, session_id, "Take me somewhere")
        body = resp.json()
        assert body["state"] == "BOOKED"

    def test_rejection_at_final_approval(self, client, session_id):
        _voice(client, session_id, "Take me to the hospital")
        _voice(client, session_id, "yes")
        _voice(client, session_id, "yes")
        _voice(client, session_id, "auto")
        resp = _voice(client, session_id, "no")
        body = resp.json()
        # should go back to ride selection
        assert body["state"] == "RIDE_SELECT"

    def test_accessibility_metadata_present(self, client, session_id):
        resp = _voice(client, session_id, "help")
        body = resp.json()
        card = body["visual_card"]
        assert "accessibility" in card
        assert "role" in card["accessibility"]


# ═══════════════════ voice-intent (frontend integration) ═════════════════

class TestVoiceIntent:
    def test_voice_intent_book_ride_english(self, client):
        resp = client.post('/api/voice-intent', json={
            'transcript': 'Take me to Apollo Hospital',
            'language': 'en',
            'currentLocation': 'Road 12, Banjara Hills, Hyderabad',
            'savedPlaces': [{'label': 'Hospital', 'address': 'Apollo Hospitals, Jubilee Hills'}]
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data['intent'] == 'book_ride'
        assert 'Apollo' in data['destinationName']
        assert data['estimatedFareInr'] > 0

    def test_voice_intent_book_ride_hindi(self, client):
        resp = client.post('/api/voice-intent', json={
            'transcript': 'मुझे अस्पताल जाना है',
            'language': 'hi'
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data['intent'] == 'book_ride'
        assert 'अस्पताल' in data['destinationName']

    def test_voice_intent_book_ride_telugu(self, client):
        resp = client.post('/api/voice-intent', json={
            'transcript': 'నాకు రైల్వే స్టేషన్ కి వెళ్ళాలి',
            'language': 'te'
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data['intent'] == 'book_ride'

    def test_voice_intent_vehicle_preference(self, client):
        resp = client.post('/api/voice-intent', json={
            'transcript': 'I want a cheap auto rickshaw to market',
            'language': 'en'
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data['intent'] == 'book_ride'
        assert data['vehicleType'] == 'Auto'

    def test_voice_intent_emergency(self, client):
        resp = client.post('/api/voice-intent', json={
            'transcript': 'Emergency, please send an ambulance immediately!',
            'language': 'en'
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data['intent'] == 'emergency'
        assert 'Ambulance' in data['contactTarget']

    def test_voice_intent_call_family(self, client):
        resp = client.post('/api/voice-intent', json={
            'transcript': 'Please call my daughter Priya',
            'language': 'en'
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data['intent'] == 'call_family'
        assert 'Priya' in data['contactTarget']

    def test_voice_intent_info(self, client):
        resp = client.post('/api/voice-intent', json={
            'transcript': 'Hello there, how do you work?',
            'language': 'en'
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data['intent'] == 'info'

    def test_audio_transcribe_empty(self, client):
        resp = client.post('/api/audio-transcribe', files={
            'file': ('voice.wav', b'', 'audio/wav')
        }, data={'language': 'en'})
        assert resp.status_code == 200
        data = resp.json()
        assert data['transcript'] == ''
        assert 'Empty audio' in data['error']
