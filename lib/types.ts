import type { DealStatus, OrderStatus, PriceTier } from "./pricing";

export type UserRole = "customer" | "supplier" | "admin";

export type CategorySlug =
  | "grocery"
  | "household-essentials"
  | "personal-care"
  | "electronics"
  | "clothing"
  | "stationery"
  | "kitchen-essentials"
  | "other";

export interface UserProfile {
  id: string;
  firstName: string;
  lastInitial: string;
  displayName: string;
  role: UserRole;
  neighbourhoodSlug: string;
  isDemo: boolean;
}

export interface Neighbourhood {
  slug: string;
  name: string;
  city: string;
  activeDealsCount: number;
  verifiedSavingsTotal: number;
}

export interface SupplierSummary {
  id: string;
  businessName: string;
  neighbourhoodSlug: string;
  verifiedStatus: "PENDING" | "APPROVED" | "REJECTED";
  isDemo: boolean;
}

export interface Deal {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: CategorySlug;
  neighbourhoodSlug: string;
  supplier: SupplierSummary;
  imageUrl: string;
  retailPrice: number;
  tiers: PriceTier[];
  tierBasis: "units" | "participants";
  minQty: number;
  maxQty: number;
  perUserMin: number;
  perUserMax: number;
  totalCommittedUnits: number;
  participantCount: number;
  status: DealStatus;
  deadlineIso: string;
  deliveryOptions: ("pickup" | "delivery")[];
  cancellationTerms: string;
  isDemo: boolean;
}

export interface Order {
  id: string;
  dealId: string;
  dealTitle: string;
  userId: string;
  quantity: number;
  unitPriceAtJoin: number;
  finalUnitPrice: number | null;
  retailPriceAtCreation: number;
  status: OrderStatus;
  paymentConfirmed: boolean;
  isDemoPayment: boolean;
  fulfilmentType: "pickup" | "delivery";
  neighbourhoodSlug: string;
  createdAtIso: string;
  isDemo: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  read: boolean;
  createdAtIso: string;
  dealId?: string;
}

export interface DealComment {
  id: string;
  dealId: string;
  authorDisplayName: string;
  body: string;
  createdAtIso: string;
}

export interface JoinDealInput {
  dealId: string;
  quantity: number;
  fulfilmentType: "pickup" | "delivery";
}
