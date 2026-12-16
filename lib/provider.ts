import type { DataProvider } from "./data-provider";
import { DemoProvider } from "./demo-provider";

let cachedProvider: DataProvider | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getDataProvider(): DataProvider {
  if (!cachedProvider) {
    // Phase 2 will add SupabaseProvider when env vars are present
    cachedProvider = new DemoProvider();
  }
  return cachedProvider;
}
