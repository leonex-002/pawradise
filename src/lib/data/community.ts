import {
  MOCK_DONATION_CAMPAIGNS,
  MOCK_LOST_FOUND,
  MOCK_SHELTERS,
  MOCK_SUCCESS_STORIES,
} from "@/data/mock/community";
import type {
  DonationCampaign,
  LostFoundItem,
  ShelterItem,
  SuccessStorySummary,
} from "@/types/animal";

export function getShelters(): ShelterItem[] {
  return MOCK_SHELTERS;
}

export function getLostFoundListings(): LostFoundItem[] {
  return MOCK_LOST_FOUND;
}

export interface PotentialLostFoundMatch {
  lost: LostFoundItem;
  found: LostFoundItem;
  reason: string;
}

export function getPotentialLostFoundMatches(): PotentialLostFoundMatch[] {
  const lostList = MOCK_LOST_FOUND.filter(
    (item) => item.type === "lost" && item.status === "open"
  );
  const foundList = MOCK_LOST_FOUND.filter(
    (item) => item.type === "found" && item.status === "open"
  );

  const matches: PotentialLostFoundMatch[] = [];
  for (const lost of lostList) {
    for (const found of foundList) {
      if (lost.species === found.species && lost.regionId === found.regionId) {
        matches.push({
          lost,
          found,
          reason: `${lost.regionName} bölgəsində eyni növ və yaxın tarix üzrə ehtimal olunan uyğunluq`,
        });
      }
    }
  }
  return matches;
}

export function getSuccessStories(): SuccessStorySummary[] {
  return MOCK_SUCCESS_STORIES;
}

export function getDonationCampaigns(): DonationCampaign[] {
  return MOCK_DONATION_CAMPAIGNS;
}
