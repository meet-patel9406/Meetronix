# Supabase setup notes

1. Inspect whether the existing website already has a Supabase project and client.
2. If yes, reuse it; do not create a new project by default.
3. Review `migrations/001_initial_schema.sql` against existing schemas and naming conventions before applying.
4. Apply with the project's established migration workflow (prefer Supabase CLI and committed migrations).
5. Configure client-safe environment variables according to the framework, usually project URL and anon/publishable key.
6. Keep service-role/secret keys server-only; never prefix them with a public/client-exposed environment prefix.
7. Verify RLS using two distinct authenticated users and an anonymous session.
8. Create a per-user idempotent seed operation. Seed only after authentication and only for the current user's `user_id`.
9. Do not put a broad seed RPC behind public execution. If an RPC is needed, scope it to `auth.uid()`, set a safe search_path, and grant only necessary roles.
10. Add a second migration for any future changes once the initial migration has been applied in an environment.
