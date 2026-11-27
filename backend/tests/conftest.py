"""
conftest.py – shared fixtures for all RideGo tests.
"""
import sys
import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# make sure the app module is importable
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "app"))

from main import app, manager  # noqa: E402


@pytest.fixture(autouse=True)
def _clean_state():
    """Wipe in-memory sessions and history between every test."""
    manager.sessions.clear()
    manager.history.clear()
    yield
    manager.sessions.clear()
    manager.history.clear()


@pytest.fixture()
def client():
    """FastAPI TestClient wired to the RideGo app."""
    return TestClient(app)


@pytest.fixture()
def session_id(client):
    """Create a default English session and return its ID."""
    resp = client.post("/api/session/start",
                       json={"user_name": "TestUser", "language": "en"})
    assert resp.status_code == 200
    return resp.json()["sessionId"]


def _voice(client, sid: str, text: str, lang: str = "en"):
    """Shortcut: send a voice turn and return the parsed JSON."""
    resp = client.post("/api/voice-turn", json={
        "sessionId": sid,
        "transcript": text,
        "currentLanguage": lang,
    })
    return resp


def _book_full(client, sid: str, dest: str = "Railway Station",
               vehicle: str = "auto", lang: str = "en"):
    """Drive a session all the way through to BOOKED and return the
    final response body."""
    _voice(client, sid, f"Take me to {dest}", lang)   # → DEST_CONFIRM
    _voice(client, sid, "yes", lang)                   # → PICKUP_CONFIRM
    _voice(client, sid, "yes", lang)                   # → RIDE_SELECT
    _voice(client, sid, vehicle, lang)                 # → FINAL_APPROVAL
    resp = _voice(client, sid, "confirm", lang)        # → BOOKED
    return resp
