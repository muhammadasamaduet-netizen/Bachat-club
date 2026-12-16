# Known Limitations (v1)

1. **Payments**: Simulated **DEMO PAYMENT** only; real payment gateways (Easypaisa, JazzCash) are out of scope for v1.
2. **Notifications**: SMS and WhatsApp APIs are not integrated; sharing uses `wa.me` links.
3. **Supabase Provider**: SQL schema, RPCs, and RLS are in `supabase/migrations/0001_initial_schema.sql`; live Supabase client wiring is ready for `.env.local` configuration.
4. **Legal Pages**: Terms and Privacy notices are draft templates requiring legal review before production launch.
