export type LanguageCode = "en" | "te" | "hi";

export type TabId =
  | "travel-home"
  | "saved-trips"
  | "voice-assistant-active"
  | "emergency-assistance"
  | "senior-profile";

export type VehicleType = "Auto" | "Mini AC Cab" | "Prime Sedan";

export type BookingStep = "confirm-destination" | "select-vehicle";

export interface SavedPlace {
  id: string;
  key?: "home" | "hospital" | "market" | "temple";
  label: string;
  address: string;
  locality?: string;
  gateNote?: string;
  routeShortName?: string;
  iconName?: string;
  emoji: string;
  tileBgClass: string;
  tileTextClass: string;
  estimatedFareInr: number;
  etaMinutes: number;
  distanceKm: number;
  tripDurationMinutes?: number;
}

export interface VehicleOption {
  id: VehicleType;
  title: string;
  shortLabel: string;
  subtitle: string;
  badgeText?: string;
  rightTag: string;
  emoji: string;
  infoIcon: string;
  infoText: string;
  baseFareInr: number;
  etaMinutes: number;
  featured?: boolean;
}

export interface PendingRideDraft {
  spokenQuote: string;
  destinationName: string;
  destinationLocality: string;
  destinationNote: string;
  destinationAddress: string;
  routeShortName: string;
  iconName: string;
  distanceKm: number;
  tripDurationMinutes: number;
  recommendedVehicle: VehicleType;
  baseFareInr: number;
  baseEtaMinutes: number;
}

export interface ActiveRide {
  id: string;
  pickupAddress: string;
  destinationName: string;
  destinationAddress: string;
  vehicleType: VehicleType;
  fareInr: number;
  etaMinutes: number;
  otp: string;
  driverName: string;
  driverRating: string;
  vehicleModel: string;
  vehiclePlate: string;
  driverPhone: string;
  sharedWithFamily: boolean;
  bookedAt: string;
}

export interface TripRecord {
  id: string;
  destinationName: string;
  destinationAddress: string;
  vehicleType: VehicleType;
  fareInr: number;
  dateLabel: string;
  driverName: string;
  status: "Completed" | "Cancelled";
}

export interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  priority: "Primary" | "Medical" | "Family";
}

export interface MealOption {
  id: string;
  nameEn: string;
  nameTe: string;
  nameHi: string;
  restaurantEn: string;
  restaurantTe: string;
  restaurantHi: string;
  priceInr: number;
  deliveryMins: number;
  imageUrl: string;
  emoji: string;
  tagsEn: string[];
  tagsTe: string[];
  tagsHi: string[];
  descriptionEn?: string;
  descriptionTe?: string;
  descriptionHi?: string;
}

export interface ActiveMealOrder {
  id: string;
  meal: MealOption;
  orderNumber: string;
  status: "Confirmed" | "Kitchen" | "On Way" | "Delivered";
  etaMinutes: number;
  driverName: string;
  driverPhone: string;
  driverRating: string;
  driverPhotoUrl: string;
  guardianName: string;
  guardianPhone: string;
  driverNote: string;
  placedAt: string;
}

export interface UserPreferences {
  speakerVolume: number;
  autoListen: boolean;
  voiceSpeed: "slow" | "normal";
  largeText: boolean;
  paymentMethod: "Family UPI Auto-Pay" | "Cash to Driver";
}

export interface VoiceIntentResponse {
  intent: "book_ride" | "emergency" | "call_family" | "info" | "order_meal" | "medicine_refill";
  destinationName: string;
  destinationAddress: string;
  vehicleType: string;
  estimatedFareInr: number;
  etaMinutes: number;
  contactTarget?: string;
  spokenReply: string;
}
