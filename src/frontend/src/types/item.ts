import type { ExternalBlob } from "../backend";

export type ItemId = bigint;
export type Timestamp = bigint;

export interface Item {
  id: ItemId;
  name: string;
  description: string;
  category: string;
  notes?: string;
  photo: ExternalBlob;
  timestamp: Timestamp;
  tags: string[];
  owner: unknown; // Principal
}

export interface AddItemRequest {
  name: string;
  description: string;
  category: string;
  notes?: string;
  photo: ExternalBlob;
  tags: string[];
}

export interface UpdateItemRequest {
  id: ItemId;
  name: string;
  description: string;
  category: string;
  notes?: string;
  photo: ExternalBlob;
  tags: string[];
}

export interface ItemFormValues {
  name: string;
  description: string;
  category: string;
  notes: string;
  tags: string;
}

export const PRESET_CATEGORIES = [
  "Furniture",
  "Jewelry",
  "Art & Paintings",
  "Collectibles",
  "Books & Documents",
  "Electronics",
  "Clothing & Textiles",
  "Kitchen & Dining",
  "Tools & Equipment",
  "Vehicles",
  "Other",
] as const;
