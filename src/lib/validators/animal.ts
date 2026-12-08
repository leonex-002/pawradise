import { z } from "zod";
import { MAX_ANIMAL_PHOTOS_PER_LISTING } from "@/lib/media/constants";

export const ANIMAL_SPECIES_VALUES = [
  "dog",
  "cat",
  "bird",
  "rabbit",
  "other",
] as const;

export const ANIMAL_GENDER_VALUES = ["male", "female", "unknown"] as const;
export const ANIMAL_SIZE_VALUES = ["small", "medium", "large"] as const;
export const ANIMAL_TRAIT_VALUES = [
  "childFriendly",
  "petFriendly",
  "calm",
  "active",
  "houseTrained",
  "specialCare",
] as const;

export const uploadedPhotoSchema = z.object({
  storagePath: z.string().min(1),
  publicUrl: z.string().url("Şəkil linki etibarlı deyil."),
  altText: z.string().max(160).optional(),
  isPrimary: z.boolean().default(false),
});

export const createAnimalSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Heyvanın adı ən azı 2 simvoldan ibarət olmalıdır.")
    .max(60, "Heyvanın adı 60 simvoldan çox ola bilməz."),
  species: z.enum(ANIMAL_SPECIES_VALUES, {
    message: "Heyvan növünü seçin.",
  }),
  breed: z
    .string()
    .trim()
    .min(2, "Cins məlumatını qeyd edin (məs: Qarışıq cins).")
    .max(80, "Cins adı çox uzundur."),
  ageMonths: z.coerce
    .number()
    .int()
    .min(0, "Yaş 0-dan kiçik ola bilməz.")
    .max(300, "Yaş real aralıqda olmalıdır."),
  ageLabel: z.string().trim().min(1, "Yaş təsvirini qeyd edin.").max(40),
  gender: z.enum(ANIMAL_GENDER_VALUES, {
    message: "Cinsiyyət seçin.",
  }),
  size: z.enum(ANIMAL_SIZE_VALUES, {
    message: "Ölçü seçin.",
  }),
  vaccinated: z.boolean().default(false),
  sterilized: z.boolean().default(false),
  microchipped: z.boolean().default(false),
  parasiteTreated: z.boolean().default(false),
  healthSummary: z
    .string()
    .trim()
    .min(5, "Sağlamlıq haqqında qısa məlumat yazın.")
    .max(400),
  specialNeeds: z.string().trim().max(300).optional(),
  traits: z.array(z.enum(ANIMAL_TRAIT_VALUES)).max(6).default([]),
  apartmentFriendly: z.boolean().default(true),
  beginnerFriendly: z.boolean().default(true),
  energyLevel: z.enum(["low", "medium", "high"]).default("medium"),
  monthlyBudgetLevel: z.enum(["low", "medium", "high"]).default("medium"),
  hypoallergenicFriendly: z.boolean().default(false),
  photos: z
    .array(uploadedPhotoSchema)
    .min(1, "Ən azı 1 şəkil yükləməlisiniz.")
    .max(
      MAX_ANIMAL_PHOTOS_PER_LISTING,
      `Ən çoxu ${MAX_ANIMAL_PHOTOS_PER_LISTING} şəkil yükləyə bilərsiniz.`
    ),
  regionId: z.string().trim().min(2, "İqtisadi rayonu seçin."),
  districtId: z.string().trim().min(2, "İnzibati rayonu seçin."),
  approxLat: z.coerce.number().min(38.35).max(41.95),
  approxLng: z.coerce.number().min(44.75).max(50.95),
  description: z
    .string()
    .trim()
    .min(20, "Təsvir ən azı 20 simvoldan ibarət olmalıdır.")
    .max(1500, "Təsvir 1500 simvoldan çox ola bilməz."),
  rescueStory: z.string().trim().max(1500).optional().default(""),
  freeAdoptionConfirmed: z.boolean().refine((v) => v, {
    message:
      "Pawradise-da heyvan satışı qadağandır — pulsuz sahibləndirmə şərtini təsdiqləməlisiniz.",
  }),
  // Anti-spam gizli honeypot sahəsi (boş qalmalıdır)
  website: z.string().max(0, "Spam cəhdi bloklandı.").optional().default(""),
});

export type CreateAnimalInput = z.infer<typeof createAnimalSchema>;

export const updateAnimalSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  description: z.string().trim().min(20).max(1500).optional(),
  rescueStory: z.string().trim().max(1500).optional(),
  status: z.enum(["adopted"]).optional(),
});
