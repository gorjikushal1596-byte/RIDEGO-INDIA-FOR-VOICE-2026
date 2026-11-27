import { useState } from "react";
import { ActiveRide } from "../types";
import { TranslationCopy } from "../i18n";

interface ActiveRideBannerProps {
  ride: ActiveRide;
  copy: TranslationCopy;
  onToggleShareFamily: () => void;
  onCompleteRide: () => void;
  onCancelRide: () => void;
  onSpeakRideStatus: () => void;
  onOpenTracker?: () => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
}

export function ActiveRideBanner({
  ride,
  copy,
  onToggleShareFamily,
  onCompleteRide,
  onCancelRide,
  onSpeakRideStatus,
  onOpenTracker,
  onToggleSpeech,
  isSpeaking,
  speakingKey,
}: ActiveRideBannerProps) {
  const [callingDriver, setCallingDriver] = useState(false);

  const bannerKey = "active-ride-status";
  const isThisSpeaking = isSpeaking && speakingKey === bannerKey;

  const handleSpeakerClick = () => {
    if (onToggleSpeech) {
      const text = `Your driver ${ride.driverName} in ${ride.vehicleModel} is ${ride.etaMinutes} minutes away. Boarding OTP is ${ride.otp}.`;
      onToggleSpeech(text, bannerKey);
    } else {
      onSpeakRideStatus();
    }
  };

  return (
    <section
      aria-label={copy.activeRideTitle}
      className="bg-primary text-on-primary rounded-2xl p-5 shadow-md space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-on-primary-container text-sm font-bold">
            <span className="material-symbols-outlined text-lg material-symbols-filled">
              local_taxi
            </span>
            <span>{copy.activeRideTitle}</span>
          </div>
          <h2 className="text-[22px] font-bold leading-tight truncate">
            {ride.destinationName}
          </h2>
          <p className="text-sm text-primary-fixed truncate">
            {ride.vehicleModel} · {ride.vehiclePlate}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSpeakerClick}
          aria-label={isThisSpeaking ? "Stop speaking ride details" : "Read ride details aloud"}
          className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-all ${
            isThisSpeaking
              ? "bg-secondary text-on-secondary ring-2 ring-white animate-pulse"
              : "bg-primary-container text-on-primary hover:bg-surface-tint"
          }`}
        >
          <span className="material-symbols-outlined text-2xl material-symbols-filled">
            {isThisSpeaking ? "stop" : "volume_up"}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 bg-primary-container rounded-xl p-3.5">
        <div>
          <div className="text-xs font-semibold text-on-primary-container">
            {copy.boardingOtp}
          </div>
          <div className="text-[28px] font-extrabold tracking-widest tabular-nums leading-tight">
            {ride.otp}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs font-semibold text-on-primary-container">
            {copy.arrivingIn}
          </div>
          <div className="text-[28px] font-extrabold tabular-nums leading-tight">
            {ride.etaMinutes} min
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 text-sm bg-white/10 rounded-xl px-3.5 py-2.5">
        <div className="min-w-0">
          <span className="font-bold">{ride.driverName}</span>
          <span className="text-primary-fixed ml-2 tabular-nums">
            ★ {ride.driverRating}
          </span>
        </div>
        <span className="font-extrabold text-lg tabular-nums shrink-0">
          ₹{ride.fareInr}
        </span>
      </div>

      {callingDriver && (
        <div className="bg-tertiary-container text-on-tertiary rounded-xl p-3 flex items-center justify-between gap-2 text-sm font-bold">
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">call</span>
            Connecting to {ride.driverName} ({ride.driverPhone})...
          </span>
          <button
            type="button"
            onClick={() => setCallingDriver(false)}
            className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-bold min-h-[36px]"
          >
            End
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setCallingDriver(true)}
          className="min-h-[48px] px-3 py-2 rounded-xl bg-surface text-primary font-bold text-sm flex items-center justify-center gap-1.5 hover:bg-primary-fixed transition-colors"
        >
          <span className="material-symbols-outlined text-xl">call</span>
          <span className="truncate">{copy.callDriver}</span>
        </button>

        <button
          type="button"
          onClick={onToggleShareFamily}
          className={`min-h-[48px] px-3 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition-colors ${
            ride.sharedWithFamily
              ? "bg-tertiary-fixed text-on-tertiary-fixed"
              : "bg-primary-container text-on-primary border border-on-primary-container/40 hover:bg-surface-tint"
          }`}
        >
          <span className="material-symbols-outlined text-xl">
            {ride.sharedWithFamily ? "check_circle" : "share_location"}
          </span>
          <span className="truncate">
            {ride.sharedWithFamily ? copy.sharedWithFamily : copy.shareFamily}
          </span>
        </button>
      </div>

      <div className="flex items-center justify-between gap-2.5 pt-1">
        {onOpenTracker && (
          <button
            type="button"
            onClick={onOpenTracker}
            className="flex-1 min-h-[44px] rounded-xl bg-surface text-primary font-bold text-sm hover:bg-primary-fixed transition-colors"
          >
            Live Tracker
          </button>
        )}
        <button
          type="button"
          onClick={onCompleteRide}
          className="flex-1 min-h-[44px] rounded-xl bg-tertiary-container text-on-tertiary font-bold text-sm hover:opacity-95 transition-opacity"
        >
          {copy.completeRide}
        </button>
        <button
          type="button"
          onClick={onCancelRide}
          className="min-h-[44px] px-4 rounded-xl bg-error-container text-on-error-container font-bold text-sm hover:opacity-95 transition-opacity"
        >
          {copy.cancelRide}
        </button>
      </div>
    </section>
  );
}
