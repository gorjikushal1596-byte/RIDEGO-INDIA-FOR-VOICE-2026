import {
  EmergencyContact,
  SavedPlace,
  TripRecord,
  UserPreferences,
  VehicleOption,
} from "../types";

export const RIDEGO_IMAGES = {
  logo: "https://lh3.googleusercontent.com/aida/ALJJyrA8hyCqJKX8_Xj0bxw2VB_tJXqoHKMH-TixcWqvT6oTAMXYo0GUDRbHZW31Me9LzARX5Vh0eA9k6SWa07_7Xdwrqq-jCDyDbZF1c9Q2n_Gm-LR51cdF44iditNVn3Cyu9WkVTtNWA3kCfI8z63IrPdYwgZCDHCNhjrcP-lFrtf4A08a8qXc9JQTl196EGlgQHCCcKyiINmYW8OnO2-udwxicHQGtoAkpcq1-6j7NNSW",
  profileAvatar:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuC7a_nOShfKqqsuMzeoJV9lIsgARwbAAZXXylWExG3YwRE1Zw3O7C2h46m39xpgGsmQWl6HlhApunpe3u1h-Fo-2dKHoy8OqMlIswCgvsSbXllQrjFA-IchAmlLxzFxEO2l5xONcj4bM-Kj98E2oFG8Wwn1SN9G_kiPdTk_dts6Q5nOnCNjpF94Unv_5Xz5QuBSjXXRA0BLMaRdGKcGcyQyNys2FPUY57RPijZR_2Af",
  dadajiPortrait:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAUHYf2Jt9VRlIPvU9QSZoMKxreuCIUPIBiw25tymyz_06ShXKU4rvNO45MWQ2OSuIuTbCYgKEmcXM9daa64NygcRgsv2IT9LMeOB_jwLClD_31kOgL6HeSVQbQl2kpaekk1-dBfIFQCb631E5hyPkVWHlr62SRSVEeLg9nxrHvBA99exaYXNS98mWpisdPsOXjxpI2k7TCrHNne1C8PDQllGWdhpvuMX1ildP8Ito9",
  mapPreview:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuCoaF2UZrRStKdCVuoahmycg3FcEhr16yNZZbZ1Ltae2UyeWDQ7tdWbPhZR61a4vQ5sTVHhLD094C6fsGOLDGIMYj3BCb3rY_Aek8prRdBS7PniVRVFHg2OuZr4GK-JUhdlwg5m9vlGDzN-J8d7CbuuRadXdxHLQOQ6KLG_9uFetvzMF5BrwMrS44kWmZZA8poAhUitk_Tfolhx-4SczStJzlNI79ptOlZo0qhcjBnO",
  driverAvatar:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuD-zawzks7oD5RwNmNwrvMQqtYPtSo3rcS4cSQ25KjqkSMmOLce-5_y2x-vkRfSzlaJL6w35MTlqBBUtCU15iPe914xZfyQ7GJjBO_JJ7Exzfvn8iw_fpzNwX5-N7W0LPWF4O3dO_PKIR_gA__GWV5F0MXpvm4pSYI3zLXMIMouYKphnroqPSO46XhJb_8PTz9a90_yOEVMGbs8XSj_cViLwhqIj3x-KCvf3lpRk6_J",
  liveTrackerMap:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuCvSt0WIf2Mc5pzNojniOUaenLmvVcgyHJPRgY-6tzL2WdXlgF4-o14a2kakF_b_c2RvalOzpzuV2K7dOzxWIztMebFKEaMeKfVEh3B-9sxnt5p_2hnxw4S4yraB_zgipRs30Ob2zzVvqN3yqmBOjrLTD5YiX7_3jdSyvuFzUNjtW2JEeo_ON58Rh_j-Jj24oH_x02KzuYqw3tHNBfybCi-_IWNeVV5vsDIK832vOpN",
};

export const CURRENT_PICKUP_ADDRESS = "Road 12, Banjara Hills, Hyderabad";

export const DEFAULT_SAVED_PLACES: SavedPlace[] = [
  {
    id: "place-home",
    key: "home",
    label: "Home",
    address: "Banjara Hills Rd 12",
    locality: "Banjara Hills, Hyderabad",
    gateNote: "Plot 42 · Main Residence Gate",
    routeShortName: "Current → Home Gate",
    iconName: "home",
    emoji: "🏠",
    tileBgClass: "bg-primary-fixed",
    tileTextClass: "text-primary",
    estimatedFareInr: 90,
    etaMinutes: 3,
    distanceKm: 2.1,
    tripDurationMinutes: 8,
  },
  {
    id: "place-hospital",
    key: "hospital",
    label: "Hospital",
    address: "Apollo Hospitals, Jubilee Hills",
    locality: "Jubilee Hills, Hyderabad",
    gateNote: "Check-up / Cardiology OPD Gate No. 2",
    routeShortName: "Home → Apollo Gate 2",
    iconName: "local_hospital",
    emoji: "🏥",
    tileBgClass: "bg-error-container",
    tileTextClass: "text-error",
    estimatedFareInr: 180,
    etaMinutes: 4,
    distanceKm: 7.2,
    tripDurationMinutes: 22,
  },
  {
    id: "place-market",
    key: "market",
    label: "Market",
    address: "Rythu Bazaar Vegetable Mandi",
    locality: "Erragadda, Hyderabad",
    gateNote: "East Entrance · Senior Drop-off Bay",
    routeShortName: "Home → Rythu Bazaar",
    iconName: "shopping_cart",
    emoji: "🛒",
    tileBgClass: "bg-tertiary-fixed",
    tileTextClass: "text-tertiary",
    estimatedFareInr: 140,
    etaMinutes: 3,
    distanceKm: 4.8,
    tripDurationMinutes: 15,
  },
  {
    id: "place-temple",
    key: "temple",
    label: "Temple",
    address: "Birla Mandir, Hilltop",
    locality: "Naubat Pahad, Hyderabad",
    gateNote: "Main Darshan Foothill Drop-off",
    routeShortName: "Home → Birla Mandir",
    iconName: "temple_hindu",
    emoji: "🛕",
    tileBgClass: "bg-surface-variant",
    tileTextClass: "text-primary",
    estimatedFareInr: 165,
    etaMinutes: 5,
    distanceKm: 6.0,
    tripDurationMinutes: 19,
  },
];

export const VEHICLE_OPTIONS: VehicleOption[] = [
  {
    id: "Auto",
    title: "Auto Rickshaw",
    shortLabel: "Auto",
    subtitle: "Quick boarding",
    badgeText: "BEST VALUE",
    rightTag: "Fixed fare",
    emoji: "🛺",
    infoIcon: "schedule",
    infoText: "ETA: 4 mins • 3 seats • Direct drop",
    baseFareInr: 120,
    etaMinutes: 4,
    featured: true,
  },
  {
    id: "Mini AC Cab",
    title: "Mini AC Cab",
    shortLabel: "Mini",
    subtitle: "Cool & peaceful",
    rightTag: "Air conditioned",
    emoji: "🚗",
    infoIcon: "ac_unit",
    infoText: "ETA: 6 mins • 4 seats • AC Comfortable",
    baseFareInr: 180,
    etaMinutes: 6,
  },
  {
    id: "Prime Sedan",
    title: "Prime Sedan",
    shortLabel: "Sedan",
    subtitle: "Spacious sedan",
    rightTag: "Premium ride",
    emoji: "🚘",
    infoIcon: "accessible",
    infoText: "ETA: 8 mins • 4 seats • Extra legroom / Senior friendly",
    baseFareInr: 250,
    etaMinutes: 8,
  },
];

export const INITIAL_TRIP_HISTORY: TripRecord[] = [
  {
    id: "trip-101",
    destinationName: "Apollo Hospitals, Jubilee Hills",
    destinationAddress: "Road No 72, Jubilee Hills, Hyderabad",
    vehicleType: "Mini AC Cab",
    fareInr: 180,
    dateLabel: "Yesterday · 10:15 AM",
    driverName: "Suresh Kumar",
    status: "Completed",
  },
  {
    id: "trip-102",
    destinationName: "Birla Mandir, Hilltop",
    destinationAddress: "Naubat Pahad, Khairatabad, Hyderabad",
    vehicleType: "Prime Sedan",
    fareInr: 250,
    dateLabel: "Nov 23 · 07:30 AM",
    driverName: "Venkatesh Reddy",
    status: "Completed",
  },
  {
    id: "trip-103",
    destinationName: "Rythu Bazaar Vegetable Mandi",
    destinationAddress: "Erragadda Main Rd, Hyderabad",
    vehicleType: "Auto",
    fareInr: 120,
    dateLabel: "Nov 21 · 08:45 AM",
    driverName: "Mahesh Babu",
    status: "Completed",
  },
];

export const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: "contact-priya",
    name: "Priya Sharma",
    relation: "Daughter (Primary Guardian)",
    phone: "+91 98490 12345",
    priority: "Primary",
  },
  {
    id: "contact-doctor",
    name: "Dr. Arvind Rao",
    relation: "Cardiologist · Apollo Hospitals",
    phone: "+91 40 2360 7777",
    priority: "Medical",
  },
  {
    id: "contact-ramesh",
    name: "Ramesh Rao",
    relation: "Son",
    phone: "+91 98480 54321",
    priority: "Family",
  },
];

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  speakerVolume: 100,
  autoListen: true,
  voiceSpeed: "slow",
  largeText: false,
  paymentMethod: "Family UPI Auto-Pay",
};
