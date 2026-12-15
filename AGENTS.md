<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Shared header, footer and mobile bottom nav live in src/components/SiteShell.tsx, mounted in __root; trust contact details live in src/lib/site.ts so they are edited in one place.
- The backend is the trust's own Express + SQLite server in /server (CommonJS, its own package.json, not part of the web build); the app must not use Supabase, Lovable Cloud or server functions for data, so it can run without any cloud account.
- All backend access goes through src/lib/api.ts (base VITE_API_URL, default http://localhost:5000/api; admin JWT in localStorage sent as a Bearer token); components never call fetch for backend data directly, so the address and auth live in one place.
- Backend reads happen in the browser only (useQuery, no route loaders or server functions), because the hosted server cannot reach a backend on the user's computer and server/client content must match on first render.
- Public pages must work with the backend switched off: public hooks (useMission, useCauses, useDonation, useLeaders({ fallback: true }), useAnnouncement, useGalleryItems) return built-in defaults on failure; admin screens use the strict query options so a failed read is never saved over real content.
- Admin rights are enforced by the server: every write and every private read requires a valid admin token; the first sign-up creates the admin and later sign-ups need an existing admin's token. Never rely on client-side checks.
- Mission, causes and donation details are validated JSON documents in site_settings (Zod schemas in src/lib); photos are saved with the document in one PUT /api/settings request (UPLOAD_TOKEN is replaced by the stored file name, replaced files are listed in `remove`) so content and files stay consistent. Existing portal causes are defaults until the first save, while impact counters remain in portal.ts.
- Uploaded photos are public files served from the backend's /uploads folder (uploadUrl in api.ts) and render through SafeImage or a static fallback; the logo, default cause photos and real trust photographs are static files in public/ (listed once in src/lib/trust-photos.ts), never CDN pointers; the hero slideshow keeps its own bundled imagery.
- Home cinematic slideshow lives in a dedicated HeroSlideshow component with local imagery, pause controls and reduced-motion support, keeping presentation independent of site content storage.
- Volunteer registration validates with a shared Zod schema (mirrored by the server); failed saves are kept in localStorage and retried, and submissions are readable only by admins.
- Contact, booking and inquiry submission uses a shared validated WhatsApp formatter and redirects only after the inquiry is saved, so leaving the page cannot lose the saved copy.
- Keep all seven primary links in the header/menu and a separate five-item mobile bottom navigation so navigation does not overflow small screens; preserve /programs for existing links.
