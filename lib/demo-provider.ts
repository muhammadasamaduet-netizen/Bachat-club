import { expandRomanUrduQuery } from "./formatting";
import { resolveTierPrice } from "./pricing";
import type { DataProvider, DealFilters } from "./data-provider";
import {
  DEMO_COMMENTS,
  DEMO_DEALS,
  DEMO_NEIGHBOURHOODS,
  DEMO_NOTIFICATIONS,
  DEMO_ORDERS,
  DEMO_USERS,
} from "./demo-seed";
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

const STORAGE_KEY = "bachat_club_demo_state_v4";
const CHANNEL_NAME = "bachat-club-demo";

interface DemoState {
  role: UserRole;
  deals: Deal[];
  orders: Order[];
  notifications: NotificationItem[];
  comments: DealComment[];
}

function loadInitialState(): DemoState {
  if (typeof window === "undefined") {
    return {
      role: "customer",
      deals: DEMO_DEALS,
      orders: DEMO_ORDERS,
      notifications: DEMO_NOTIFICATIONS,
      comments: DEMO_COMMENTS,
    };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as DemoState;
    }
  } catch {
    // ignore storage errors
  }
  return {
    role: "customer",
    deals: DEMO_DEALS,
    orders: DEMO_ORDERS,
    notifications: DEMO_NOTIFICATIONS,
    comments: DEMO_COMMENTS,
  };
}

export class DemoProvider implements DataProvider {
  public readonly mode = "demo" as const;
  private state: DemoState;
  private channel: BroadcastChannel | null = null;
  private listeners = new Set<() => void>();

  constructor() {
    this.state = loadInitialState();
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
      this.channel.onmessage = () => {
        this.state = loadInitialState();
        this.listeners.forEach((cb) => cb());
      };
    }
  }

  private save() {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch {
        // ignore quota errors
      }
    }
    this.channel?.postMessage({ type: "UPDATE", ts: Date.now() });
    this.listeners.forEach((cb) => cb());
  }

  async getCurrentUser(): Promise<UserProfile | null> {
    return DEMO_USERS[this.state.role];
  }

  async switchDemoPersona(role: UserRole): Promise<UserProfile> {
    this.state.role = role;
    this.save();
    return DEMO_USERS[role];
  }

  async getNeighbourhoods(): Promise<Neighbourhood[]> {
    return DEMO_NEIGHBOURHOODS;
  }

  async getDeals(filters?: DealFilters): Promise<Deal[]> {
    let list = [...this.state.deals];

    if (filters?.category && filters.category !== "all") {
      list = list.filter((d) => d.category === filters.category);
    }
    if (filters?.neighbourhood && filters.neighbourhood !== "all") {
      list = list.filter((d) => d.neighbourhoodSlug === filters.neighbourhood);
    }
    if (filters?.query && filters.query.trim()) {
      const terms = expandRomanUrduQuery(filters.query);
      list = list.filter((d) => {
        const haystack = `${d.title} ${d.description} ${d.category} ${d.supplier.businessName}`.toLowerCase();
        return terms.some((t) => haystack.includes(t));
      });
    }

    switch (filters?.sort) {
      case "ending_soon":
        list.sort((a, b) => new Date(a.deadlineIso).getTime() - new Date(b.deadlineIso).getTime());
        break;
      case "most_participants":
        list.sort((a, b) => b.participantCount - a.participantCount);
        break;
      case "almost_unlocked":
        list.sort((a, b) => {
          const aNext = resolveTierPrice(a.tiers, a.totalCommittedUnits, a.retailPrice, a.status).unitsToNextTier || 999;
          const bNext = resolveTierPrice(b.tiers, b.totalCommittedUnits, b.retailPrice, b.status).unitsToNextTier || 999;
          return aNext - bNext;
        });
        break;
      case "best_savings":
        list.sort((a, b) => {
          const aSave = a.retailPrice - resolveTierPrice(a.tiers, a.totalCommittedUnits, a.retailPrice, a.status).currentUnitPrice;
          const bSave = b.retailPrice - resolveTierPrice(b.tiers, b.totalCommittedUnits, b.retailPrice, b.status).currentUnitPrice;
          return bSave - aSave;
        });
        break;
      default:
        break;
    }

    return list;
  }

  async getDealById(idOrSlug: string): Promise<Deal | null> {
    return (
      this.state.deals.find((d) => d.id === idOrSlug || d.slug === idOrSlug) ?? null
    );
  }

  async joinDeal(input: JoinDealInput): Promise<{ order: Order; deal: Deal }> {
    const user = DEMO_USERS[this.state.role];
    const dealIdx = this.state.deals.findIndex((d) => d.id === input.dealId);
    if (dealIdx === -1) throw new Error("Deal not found.");

    const deal = { ...this.state.deals[dealIdx] };
    if (deal.status !== "OPEN") {
      throw new Error(`Cannot join deal in ${deal.status} state.`);
    }
    if (input.quantity < deal.perUserMin || input.quantity > deal.perUserMax) {
      throw new Error(`Quantity must be between ${deal.perUserMin} and ${deal.perUserMax}.`);
    }
    if (deal.totalCommittedUnits + input.quantity > deal.maxQty) {
      throw new Error("Requested quantity exceeds remaining deal capacity.");
    }

    const existingOrder = this.state.orders.find(
      (o) => o.dealId === deal.id && o.userId === user.id && o.status !== "CANCELLED"
    );
    if (existingOrder) {
      throw new Error("You have already joined this deal. Update your existing commitment instead.");
    }

    deal.totalCommittedUnits += input.quantity;
    deal.participantCount += 1;
    if (deal.totalCommittedUnits >= deal.maxQty) {
      deal.status = "LOCKED";
    }

    const pricing = resolveTierPrice(
      deal.tiers,
      deal.totalCommittedUnits,
      deal.retailPrice,
      deal.status
    );

    const order: Order = {
      id: `ord-${Date.now()}`,
      dealId: deal.id,
      dealTitle: deal.title,
      userId: user.id,
      quantity: input.quantity,
      unitPriceAtJoin: pricing.currentUnitPrice,
      finalUnitPrice: null,
      retailPriceAtCreation: deal.retailPrice,
      status: "GROUP_FORMING",
      paymentConfirmed: false,
      isDemoPayment: true,
      fulfilmentType: input.fulfilmentType,
      neighbourhoodSlug: user.neighbourhoodSlug,
      createdAtIso: new Date().toISOString(),
      isDemo: true,
    };

    this.state.deals[dealIdx] = deal;
    this.state.orders = [order, ...this.state.orders];
    this.state.notifications = [
      {
        id: `notif-${Date.now()}`,
        userId: user.id,
        title: "Joined Group Deal",
        body: `You committed ${input.quantity}x ${deal.title} at provisional PKR ${pricing.currentUnitPrice}.`,
        read: false,
        createdAtIso: new Date().toISOString(),
        dealId: deal.id,
      },
      ...this.state.notifications,
    ];
    this.save();
    return { order, deal };
  }

  async getOrders(): Promise<Order[]> {
    const user = DEMO_USERS[this.state.role];
    return this.state.orders.filter((o) => o.userId === user.id);
  }

  async getNotifications(): Promise<NotificationItem[]> {
    const user = DEMO_USERS[this.state.role];
    return this.state.notifications.filter((n) => n.userId === user.id);
  }

  async markAllNotificationsRead(): Promise<void> {
    const user = DEMO_USERS[this.state.role];
    this.state.notifications = this.state.notifications.map((n) =>
      n.userId === user.id ? { ...n, read: true } : n
    );
    this.save();
  }

  async getDealComments(dealId: string): Promise<DealComment[]> {
    return this.state.comments.filter((c) => c.dealId === dealId);
  }

  async addDealComment(dealId: string, body: string): Promise<DealComment> {
    const user = DEMO_USERS[this.state.role];
    const comment: DealComment = {
      id: `cmt-${Date.now()}`,
      dealId,
      authorDisplayName: user.displayName,
      body: body.trim(),
      createdAtIso: new Date().toISOString(),
    };
    this.state.comments = [comment, ...this.state.comments];
    this.save();
    return comment;
  }

  subscribeToUpdates(onUpdate: () => void): () => void {
    this.listeners.add(onUpdate);
    return () => {
      this.listeners.delete(onUpdate);
    };
  }
}
