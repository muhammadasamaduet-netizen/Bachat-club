export function formatPKR(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function formatKarachiDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(isoDate));
}

export function formatTimeRemaining(deadlineIso: string, nowMs = Date.now()): string {
  const diff = new Date(deadlineIso).getTime() - nowMs;
  if (diff <= 0) return "Ended";
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days}d ${hours % 24}h left`;
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours > 0) return `${hours}h ${mins}m left`;
  return `${mins}m left`;
}

export function getTimeAwareGreeting(firstName: string, date = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Karachi",
      hour: "numeric",
      hour12: false,
    }).format(date)
  );
  const period =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return `${period}, ${firstName}`;
}

export const ROMAN_URDU_SYNONYMS: Record<string, string[]> = {
  sasta: ["cheap", "discount", "saving", "bachat"],
  chawal: ["rice", "basmati"],
  tel: ["oil", "cooking oil"],
  cheeni: ["sugar"],
  aata: ["flour", "wheat"],
  chai: ["tea"],
  sabun: ["soap", "washing", "dishwashing"],
  kapray: ["clothing", "detergent", "washing"],
  kitchen: ["kitchen", "cooking", "oil", "dishwashing"],
  school: ["stationery", "notebook", "pen"],
};

export function expandRomanUrduQuery(query: string): string[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];
  const tokens = normalized.split(/\s+/);
  const expanded = new Set<string>(tokens);
  for (const token of tokens) {
    const synonyms = ROMAN_URDU_SYNONYMS[token];
    if (synonyms) {
      for (const s of synonyms) expanded.add(s);
    }
  }
  return Array.from(expanded);
}
