import type {
  Deal,
  DealComment,
  JoinDealInput,
  Neighbourhood,
  NotificationItem,
  Order,
  UserProfile,
  UserRole,
} from "./types";

export interface DealFilters {
  query?: string;
  category?: string;
  neighbourhood?: string;
  sort?: "ending_soon" | "almost_unlocked" | "most_participants" | "best_savings" | "recent";
}

export interface DataProvider {
  mode: "demo" | "supabase";
  getCurrentUser(): Promise<UserProfile | null>;
  switchDemoPersona?(role: UserRole): Promise<UserProfile>;
  getNeighbourhoods(): Promise<Neighbourhood[]>;
  getDeals(filters?: DealFilters): Promise<Deal[]>;
  getDealById(idOrSlug: string): Promise<Deal | null>;
  joinDeal(input: JoinDealInput): Promise<{ order: Order; deal: Deal }>;
  getOrders(): Promise<Order[]>;
  getNotifications(): Promise<NotificationItem[]>;
  markAllNotificationsRead(): Promise<void>;
  getDealComments(dealId: string): Promise<DealComment[]>;
  addDealComment(dealId: string, body: string): Promise<DealComment>;
  subscribeToUpdates(onUpdate: () => void): () => void;
}
