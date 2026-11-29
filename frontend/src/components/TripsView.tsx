import { useState } from "react";
import { SavedPlace, TripRecord } from "../types";
import { TranslationCopy } from "../i18n";

interface TripsViewProps {
  copy: TranslationCopy;
  savedPlaces: SavedPlace[];
  tripHistory: TripRecord[];
  onSelectPlace: (place: SavedPlace) => void;
  onAddPlace: (label: string, address: string, emoji: string) => void;
  onDeletePlace: (id: string) => void;
  onBookAgain: (trip: TripRecord) => void;
}

const EMOJI_CHOICES = ["🏥", "🏠", "🛒", "🛕", "💊", "🌳", "🏦", "🚉"];

export function TripsView({
  copy,
  savedPlaces,
  tripHistory,
  onSelectPlace,
  onAddPlace,
  onDeletePlace,
  onBookAgain,
}: TripsViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newEmoji, setNewEmoji] = useState("🏥");

  const handleSavePlace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newAddress.trim()) return;
    onAddPlace(newLabel.trim(), newAddress.trim(), newEmoji);
    setNewLabel("");
    setNewAddress("");
    setShowAddForm(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-64">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-bold text-on-surface">
          {copy.tripsTitle}
        </h1>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="min-h-[48px] px-4 py-2 rounded-xl bg-primary text-on-primary font-bold text-base flex items-center gap-2 hover:bg-primary-container transition-colors"
        >
          <span className="material-symbols-outlined">
            {showAddForm ? "close" : "add_location_alt"}
          </span>
          <span>{showAddForm ? copy.cancelBtn : copy.addPlaceBtn}</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSavePlace}
          className="bg-surface-container-lowest rounded-2xl p-5 shadow-md space-y-4"
        >
          <h2 className="text-[20px] font-bold text-on-surface">
            {copy.addPlaceBtn}
          </h2>

          <div className="flex flex-wrap gap-2">
            {EMOJI_CHOICES.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setNewEmoji(emoji)}
                className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center border-2 transition-colors ${
                  newEmoji === emoji
                    ? "bg-primary-fixed border-primary"
                    : "bg-surface-container-low border-transparent"
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Place name (e.g., Pharmacy)"
              className="min-h-[50px] px-4 rounded-xl bg-surface-container-low border border-outline-variant text-base font-medium text-on-surface focus:outline-2 focus:outline-primary"
              required
            />
            <input
              type="text"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="Address (e.g., Jubilee Hills Checkpost)"
              className="min-h-[50px] px-4 rounded-xl bg-surface-container-low border border-outline-variant text-base font-medium text-on-surface focus:outline-2 focus:outline-primary"
              required
            />
          </div>

          <button
            type="submit"
            className="min-h-[50px] px-6 rounded-xl bg-primary text-on-primary font-bold text-base hover:bg-primary-container transition-colors"
          >
            Save Place
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Saved Places */}
        <section className="lg:col-span-6 space-y-3">
          <h2 className="text-[20px] font-bold text-on-surface px-1">
            {copy.savedPlacesSection}
          </h2>
          <div className="space-y-3">
            {savedPlaces.map((place) => (
              <div
                key={place.id}
                className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onSelectPlace(place)}
                  className="flex items-center gap-3.5 min-w-0 flex-1 text-left"
                >
                  <div
                    className={`w-[52px] h-[52px] rounded-xl ${place.tileBgClass} ${place.tileTextClass} flex items-center justify-center text-2xl shrink-0`}
                  >
                    {place.emoji}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[19px] font-bold text-on-surface truncate">
                      {place.key && copy.placeLabels[place.key]
                        ? copy.placeLabels[place.key]
                        : place.label}
                    </div>
                    <div className="text-[15px] text-on-surface-variant truncate">
                      {place.address}
                    </div>
                    <div className="text-sm font-bold text-primary tabular-nums mt-0.5">
                      Est. ₹{place.estimatedFareInr} · {place.etaMinutes} min away
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  {!place.key && (
                    <button
                      type="button"
                      onClick={() => onDeletePlace(place.id)}
                      aria-label={`Remove ${place.label}`}
                      className="w-11 h-11 rounded-full bg-error-container text-on-error-container flex items-center justify-center hover:brightness-95"
                    >
                      <span className="material-symbols-outlined text-xl">
                        delete
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectPlace(place)}
                    aria-label={`Book ride to ${place.label}`}
                    className="w-11 h-11 rounded-full bg-surface-container text-primary flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors"
                  >
                    <span className="material-symbols-outlined">
                      chevron_right
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Rides History */}
        <section className="lg:col-span-6 space-y-3">
          <h2 className="text-[20px] font-bold text-on-surface px-1">
            {copy.recentTripsTitle}
          </h2>
          <div className="space-y-3">
            {tripHistory.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-2xl p-6 text-center text-on-surface-variant font-medium">
                No completed rides yet. Tap any saved place to book your first trip.
              </div>
            ) : (
              tripHistory.map((trip) => (
                <div
                  key={trip.id}
                  className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="text-[18px] font-bold text-on-surface truncate">
                        {trip.destinationName}
                      </h3>
                      <p className="text-sm text-on-surface-variant truncate">
                        {trip.destinationAddress}
                      </p>
                      <p className="text-sm text-on-surface-variant font-medium tabular-nums">
                        {trip.dateLabel} · {trip.vehicleType} · Driver: {trip.driverName}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[20px] font-extrabold text-primary tabular-nums">
                        ₹{trip.fareInr}
                      </div>
                      <div
                        className={`text-xs font-bold ${
                          trip.status === "Completed"
                            ? "text-tertiary-container"
                            : "text-error"
                        }`}
                      >
                        {trip.status}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBookAgain(trip)}
                    className="w-full min-h-[46px] rounded-xl bg-surface-container-low hover:bg-surface-container text-primary font-bold text-base flex items-center justify-center gap-2 transition-colors"
                  >
                    <span className="material-symbols-outlined text-xl">
                      replay
                    </span>
                    <span>{copy.bookAgain}</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
