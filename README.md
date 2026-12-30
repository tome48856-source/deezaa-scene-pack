# DEEZRAA SCENE PACK

A premium, cinematic, liquid-glass scene-pack sharing platform.

- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS v4 + React Router
- **Backend:** Supabase (Auth, PostgreSQL with Row Level Security, Storage)
- **Hosting:** Vercel (SPA routing configured in `vercel.json`)

Public site: Home · Browse Scene Packs (search, category filter, sorting, load more) · Scene Pack details · About
Private admin panel at **`/admin`**: dashboard, add / edit / delete / publish scene packs, thumbnail + ZIP upload or Google Drive links, category management.

> There is **no demo content**. After setup the site is empty until you add categories and scene packs in `/admin`.

---

## 1. Create the Supabase project

1. Create a free project at <https://supabase.com>.
2. Open **SQL Editor → New query**, paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   This creates the tables (`scene_packs`, `categories`, `admin_profiles`, `download_events`), all RLS policies, the `record_download()` function and the two storage buckets (`thumbnails`, `scene-packs`).
3. **Create your admin user**
   - **Authentication → Users → Add user** → enter your email + a strong password, tick *Auto Confirm User*.
   - Back in the SQL editor run (with your email):
     ```sql
     insert into public.admin_profiles (id, email)
     select id, email from auth.users where email = 'you@example.com'
     on conflict (id) do nothing;
     ```
   - **Authentication → Providers → Email → disable “Allow new users to sign up”** so nobody else can register.
4. **Project Settings → API**: copy the **Project URL** and the **anon / public key**.

> Admin credentials are never stored in the repository or the frontend bundle. Authorization is enforced **by the database** (RLS + `is_admin()`), not just by hiding buttons.

## 2. Run locally

```bash
cp .env.example .env.local        # then fill in the two values
npm install
npm run dev:vite                  # Vite dev server -> http://localhost:5173
```

`.env.local`:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
```

Production build check:

```bash
npm run build:vite      # type-check + vite build -> dist/
npm run preview:vite
```

## 3. Push to GitHub

```bash
git init
git add .
git commit -m "DEEZRAA SCENE PACK"
git branch -M main
git remote add origin https://github.com/YOUR-USER/deezraa-scene-pack.git
git push -u origin main
```

`.env`, `.env.local` and `node_modules` are git-ignored. ZIP files are **never** stored in Git — they live in Supabase Storage or Google Drive.

## 4. Deploy to Vercel

1. <https://vercel.com/new> → import the GitHub repository.
2. Vercel reads [`vercel.json`](vercel.json): framework **Vite**, build command `npx vite build`, output directory `dist`, and a catch-all rewrite to `/index.html` so deep links and page refreshes (`/browse`, `/scene-packs/…`, `/admin/…`) never 404.
3. Add **Environment Variables** (Production + Preview):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy. Visit `https://your-app.vercel.app/admin` and sign in.

Optional: **Supabase → Authentication → URL Configuration** → set *Site URL* to your Vercel domain.

## 5. Using the admin panel

| Task | Where |
| --- | --- |
| Overview (totals, recent uploads) | `/admin` |
| Add categories | `/admin/categories` (add / rename / delete) |
| Add a scene pack | `/admin/packs/new` |
| Edit, change thumbnail, update link, publish/unpublish, feature, delete | `/admin/packs` |

Everything published in the admin appears on the public site immediately (the public site reads straight from Supabase).

### Download sources

- **Google Drive** – set the file/folder to *Anyone with the link*, paste the share URL. The site converts it into a direct-download link (`drive.google.com/uc?export=download&id=…`); folder links open Drive.
- **ZIP upload** – uploaded to the `scene-packs` Storage bucket. The download button appends `?download=<name>.zip` so browsers (desktop and mobile) save the file instead of previewing it.
  - Default limit is **50 MB** (Supabase free plan maximum). On a paid plan raise the limit in *Storage → Settings*, update `file_size_limit` for the bucket in the SQL, and set `VITE_MAX_ZIP_MB`.
  - For larger packs use the Google Drive option (recommended).

### Validation

- Thumbnails: JPG / PNG / WebP / AVIF, max 5 MB.
- ZIP: `.zip` only, size limit above, validated in the browser **and** by the storage bucket (`allowed_mime_types`, `file_size_limit`).
- Drive links: must be `https://drive.google.com/...` with a recognisable file ID.
- DB constraints: published packs require a download link; URLs must be `https://`.
- Missing / broken links show a disabled “Link unavailable” button instead of a dead link; broken images fall back to a placeholder.

## 6. Security model

- Only the **anon** key is used in the browser. The `service_role` key is never needed or used.
- RLS is enabled on every table:
  - `scene_packs` – public may read **published** rows only; only admins (`is_admin()`) may insert/update/delete and see drafts.
  - `categories` – public read, admin write.
  - `admin_profiles` – a user can read only their own row; no client writes (create admins from the SQL editor).
  - `download_events` – no public access; rows are written by the `record_download()` security-definer function and readable only by admins.
  - Storage buckets – public read by URL, **admin-only** upload / replace / delete.
- `/admin/*` routes are protected by a route guard **and** by the database policies above, so a forged client cannot modify data.
- `robots.txt` disallows `/admin`; admin pages are `noindex`.
- `vercel.json` adds security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).

## 7. Project structure

```
index.html              Vite entry
vercel.json             SPA rewrite + headers + build config
supabase/schema.sql     Tables, RLS, functions, storage buckets
src/
  main.tsx, App.tsx     Entry + routes (admin is lazy-loaded)
  lib/                  supabase client, API (public + admin), validation, helpers
  context/              Auth + Toast providers
  components/           layout (Navbar, Footer), ui (SceneCard, DownloadButton, …)
  views/                Home, Browse, PackDetails, About, NotFound
  views/admin/          Login, Dashboard, PackList, PackForm, Categories
  styles/index.css      Tailwind + liquid-glass design system
```

### A note on the extra Next.js files

The repository template used by the AI sandbox ships a tiny Next.js shell (`src/app/`, `next.config.ts`, `src/db/`, `drizzle.config.json`) that only mounts the *same* SPA for the in-editor preview and serves `/api/health`. **Vercel ignores it** — `vercel.json` forces the Vite build. If you prefer a pure-Vite repo, you can delete `src/app`, `src/db`, `next.config.ts`, `drizzle.config.json`, `eslint.config.mjs`, and remove `next`, `drizzle-orm`, `pg`, `drizzle-kit`, `dotenv` from `package.json` (then change the `build` script to `vite build`).

## 8. Social links

Instagram: <https://www.instagram.com/deezraa_/> · YouTube: <https://www.youtube.com/@Deezrra> (edit in `src/lib/social.ts`).
