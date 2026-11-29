import { useState } from "react";
import { EMERGENCY_CONTACTS, CURRENT_PICKUP_ADDRESS } from "../data/rideData";
import { TranslationCopy } from "../i18n";

interface HelpSosViewProps {
  copy: TranslationCopy;
  onSpeakConfirmation: (message: string) => void;
  onToggleSpeech?: (text: string, key?: string) => void;
  isSpeaking?: boolean;
  speakingKey?: string | null;
}

export function HelpSosView({
  copy,
  onSpeakConfirmation,
  onToggleSpeech,
  isSpeaking = false,
  speakingKey = null,
}: HelpSosViewProps) {
  const [activeCallTarget, setActiveCallTarget] = useState<string | null>(null);
  const [locationSharedMsg, setLocationSharedMsg] = useState<string | null>(null);

  const isHelpSpeaking = isSpeaking && speakingKey === "help-instructions";

  const handleCall = (name: string, phone: string) => {
    setActiveCallTarget(`${name} (${phone})`);
    if (onToggleSpeech) {
      onToggleSpeech(`Calling ${name} now. Please stay calm, help is on the line.`, `call-${name}`);
    } else {
      onSpeakConfirmation(`Calling ${name} now. Please stay calm, help is on the line.`);
    }
  };

  const handleShareLocation = () => {
    const msg = `Live GPS location (${CURRENT_PICKUP_ADDRESS}) sent to Priya Sharma and Ramesh Rao.`;
    setLocationSharedMsg(msg);
    if (onToggleSpeech) {
      onToggleSpeech("Your live location has been shared with Priya and Ramesh.", "share-loc");
    } else {
      onSpeakConfirmation("Your live location has been shared with Priya and Ramesh.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-64">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-bold text-on-surface">{copy.helpTitle}</h1>
          <p className="text-[17px] text-on-surface-variant font-medium">
            {copy.helpSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const helpSpeech = `${copy.helpTitle}. ${copy.helpSubtitle}. Tap the big red SOS button for immediate emergency assistance, or call your family below.`;
            onToggleSpeech?.(helpSpeech, "help-instructions");
          }}
          aria-label={
            isHelpSpeaking
              ? "Stop emergency instructions"
              : "Listen to emergency instructions"
          }
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shrink-0 ${
            isHelpSpeaking
              ? "bg-secondary text-on-secondary ring-2 ring-secondary animate-pulse"
              : "bg-surface-container text-primary hover:bg-surface-container-high"
          }`}
        >
          <span className="material-symbols-outlined text-2xl material-symbols-filled">
            {isHelpSpeaking ? "stop" : "volume_up"}
          </span>
        </button>
      </div>

      {activeCallTarget && (
        <div
          role="status"
          className="bg-tertiary-container text-on-tertiary rounded-2xl p-5 shadow-md flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-3xl animate-pulse material-symbols-filled">
              call
            </span>
            <div>
              <div className="text-sm font-bold text-on-tertiary-container">
                Voice Call Connected
              </div>
              <div className="text-[20px] font-bold">{activeCallTarget}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveCallTarget(null)}
            className="min-h-[48px] px-5 rounded-xl bg-secondary-container text-on-secondary font-bold text-base hover:bg-secondary"
          >
            End Call
          </button>
        </div>
      )}

      {locationSharedMsg && (
        <div
          role="status"
          className="bg-tertiary-fixed text-on-tertiary-fixed rounded-2xl p-4 font-bold text-base flex items-center gap-2.5"
        >
          <span className="material-symbols-outlined text-2xl material-symbols-filled">
            check_circle
          </span>
          <span>{locationSharedMsg}</span>
        </div>
      )}

      {/* Urgent SOS Card */}
      <section className="bg-error-container text-on-error-container rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-error material-symbols-filled">
            emergency
          </span>
          <div>
            <h2 className="text-[22px] font-extrabold">{copy.sosEmergencyBanner}</h2>
            <p className="text-base font-semibold">
              Tap below for immediate 24x7 RideGo safety desk or emergency services
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => handleCall("RideGo 24x7 Senior Safety Desk", "1800-102-7433")}
            className="min-h-[58px] px-4 rounded-xl bg-secondary-container text-on-secondary font-bold text-lg flex items-center justify-center gap-2 shadow-sm hover:bg-secondary transition-colors"
          >
            <span className="material-symbols-outlined">support_agent</span>
            <span>RideGo SOS</span>
          </button>
          <button
            type="button"
            onClick={() => handleCall("Ambulance Emergency", "108")}
            className="min-h-[58px] px-4 rounded-xl bg-surface-container-lowest text-error font-bold text-lg flex items-center justify-center gap-2 shadow-sm hover:bg-surface-container-low transition-colors tabular-nums"
          >
            <span className="material-symbols-outlined">medical_services</span>
            <span>Ambulance · 108</span>
          </button>
          <button
            type="button"
            onClick={() => handleCall("Hyderabad Police", "100")}
            className="min-h-[58px] px-4 rounded-xl bg-surface-container-lowest text-primary font-bold text-lg flex items-center justify-center gap-2 shadow-sm hover:bg-surface-container-low transition-colors tabular-nums"
          >
            <span className="material-symbols-outlined">local_police</span>
            <span>Police · 100</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Trusted Family & Doctors */}
        <section className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[20px] font-bold text-on-surface">
              {copy.familyContactsTitle}
            </h2>
            <button
              type="button"
              onClick={handleShareLocation}
              className="min-h-[44px] px-4 rounded-xl bg-primary text-on-primary font-bold text-sm flex items-center gap-1.5 hover:bg-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-lg">
                share_location
              </span>
              <span>{copy.shareLiveLocation}</span>
            </button>
          </div>

          <div className="space-y-3">
            {EMERGENCY_CONTACTS.map((contact) => (
              <div
                key={contact.id}
                className="p-4 rounded-xl bg-surface-container-low flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[19px] font-bold text-on-surface truncate">
                    {contact.name}
                  </div>
                  <div className="text-sm text-on-surface-variant font-medium">
                    {contact.relation}
                  </div>
                  <div className="text-sm font-bold text-primary tabular-nums mt-0.5">
                    {contact.phone}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCall(contact.name, contact.phone)}
                  className="min-h-[48px] px-4 rounded-xl bg-tertiary-container text-on-tertiary font-bold text-base flex items-center gap-1.5 shrink-0 hover:opacity-95"
                >
                  <span className="material-symbols-outlined text-xl">call</span>
                  <span>{copy.callNow}</span>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Senior Medical ID */}
        <section className="lg:col-span-5 bg-surface-container-lowest rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-2xl text-secondary-container material-symbols-filled">
              badge
            </span>
            <h2 className="text-[20px] font-bold text-on-surface">
              {copy.medicalIdTitle}
            </h2>
          </div>

          <div className="space-y-3 text-base">
            <div className="p-3 rounded-xl bg-surface-container-low">
              <div className="text-xs font-bold text-on-surface-variant">
                Full Name & Age
              </div>
              <div className="font-bold text-on-surface">
                Raghavendra Rao (Dadaji) · 72 Years
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-surface-container-low">
                <div className="text-xs font-bold text-on-surface-variant">
                  Blood Group
                </div>
                <div className="font-extrabold text-secondary text-lg">
                  B+ Positive
                </div>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low">
                <div className="text-xs font-bold text-on-surface-variant">
                  Primary Hospital
                </div>
                <div className="font-bold text-on-surface text-sm">
                  Apollo Jubilee Hills
                </div>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-surface-container-low">
              <div className="text-xs font-bold text-on-surface-variant">
                Allergies & Notes
              </div>
              <div className="font-semibold text-on-surface">
                Mild penicillin sensitivity · Needs low-step vehicle entry
              </div>
            </div>
            <div className="p-3 rounded-xl bg-surface-container-low">
              <div className="text-xs font-bold text-on-surface-variant">
                Home Address
              </div>
              <div className="font-semibold text-on-surface">
                Plot 42, Road 12, Banjara Hills, Hyderabad 500034
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
