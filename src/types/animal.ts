export type AnimalSpecies = "dog" | "cat" | "other";

export type AnimalStatus = "available" | "urgent" | "foster" | "adopted";

export type AnimalGender = "male" | "female";

export type AnimalSize = "small" | "medium" | "large";

export type AgeGroup = "baby" | "young" | "adult" | "senior";

export type CharacterTrait =
  | "kids_friendly"
  | "pets_friendly"
  | "alone_ok"
  | "energetic"
  | "calm"
  | "trained";

export type OwnerRole = "individual" | "shelter" | "clinic";

export interface District {
  id: string;
  regionId: string;
  name: string;
  approxLat: number;
  approxLng: number;
}

export interface EconomicRegion {
  id: string;
  name: string;
  centerLat: number;
  centerLng: number;
  districts: District[];
}

export interface AnimalVaccine {
  name: string;
  date: string;
}

export interface AnimalHealth {
  vaccinated: boolean;
  sterilized: boolean;
  microchipped: boolean;
  parasiteTreated: boolean;
  vaccines: AnimalVaccine[];
  specialNeeds?: string;
}

export interface AnimalOwner {
  name: string;
  role: OwnerRole;
  verified: boolean;
  demoPhone: string;
  demoEmail: string;
  allowPublicContact: boolean;
}

export interface AnimalSummary {
  id: string;
  slug: string;
  name: string;
  species: AnimalSpecies;
  breed: string;
  ageMonths: number;
  ageGroup: AgeGroup;
  ageLabel: string;
  gender: AnimalGender;
  size: AnimalSize;
  regionId: string;
  regionName: string;
  districtId: string;
  districtName: string;
  approxLat: number;
  approxLng: number;
  status: AnimalStatus;
  vaccinated: boolean;
  healthSummary: string;
  photoUrl: string;
  photoAlt: string;
  isDemo: boolean;
  createdAt: string;
}

export interface AnimalProfile extends AnimalSummary {
  gallery: Array<{ url: string; alt: string }>;
  description: string;
  rescueStory: string;
  traits: CharacterTrait[];
  health: AnimalHealth;
  owner: AnimalOwner;
  apartmentFriendly: boolean;
  beginnerFriendly: boolean;
  energyLevel: "low" | "medium" | "high";
  monthlyBudgetLevel: "low" | "medium" | "high";
  hypoallergenicFriendly: boolean;
}

export interface AnimalFilterQuery {
  q?: string;
  species?: AnimalSpecies | "";
  status?: AnimalStatus | "";
  regionId?: string;
  districtId?: string;
  ageGroup?: AgeGroup | "";
  size?: AnimalSize | "";
  gender?: AnimalGender | "";
  vaccinated?: "yes" | "no" | "";
  sort?: "newest" | "urgent" | "name";
  page?: number;
  pageSize?: number;
}

export interface ShelterItem {
  id: string;
  name: string;
  regionId: string;
  regionName: string;
  districtName: string;
  publicAddress: string;
  approxLat: number;
  approxLng: number;
  demoPhone: string;
  workingHours: string;
  capacity: number;
  currentAnimals: number;
  acceptedSpecies: AnimalSpecies[];
  needs: string[];
  verified: boolean;
  description: string;
  isDemo: boolean;
}

export interface LostFoundItem {
  id: string;
  type: "lost" | "found";
  species: AnimalSpecies;
  petName: string;
  breed: string;
  colorMarkings: string;
  regionId: string;
  regionName: string;
  districtName: string;
  approxArea: string;
  approxLat: number;
  approxLng: number;
  lastSeenDate: string;
  rewardText?: string;
  status: "open" | "reunited";
  photoUrl: string;
  photoAlt: string;
  demoContactLabel: string;
  isDemo: boolean;
}

export interface SuccessStorySummary {
  id: string;
  animalName: string;
  animalSlug?: string;
  familyLabel: string;
  regionName: string;
  adoptedDate: string;
  quote: string;
  beforeNote: string;
  afterNote: string;
  beforePhotoUrl: string;
  afterPhotoUrl: string;
  photoUrl: string;
  photoAlt: string;
  isDemo: boolean;
}

export interface DonationCampaign {
  id: string;
  title: string;
  shelterName: string;
  regionName: string;
  description: string;
  goalAzn: number;
  raisedAzn: number;
  supportersCount: number;
  category: string;
  isDemo: boolean;
}

export interface HomeCategorySummary {
  id: "dog" | "cat" | "other" | "lostFound";
  href: string;
  count: number;
}
