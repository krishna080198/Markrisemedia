# Markrise Media — Website & Portfolio CMS

A multi-page, WebGL-driven digital agency website for **Markrise Media** (`Mark Your Presence. Rise Above the Noise.`), built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Three.js / React Three Fiber**, **GSAP + ScrollTrigger**, **Lenis**, and **Framer Motion**.

---

## Brand Identity
- **Palette**: `#E8272A` (primary red), `#5A1013` (deep crimson), `#0F0E0F` (background black), `#929292` (grey), `#FFFFFF` (white)
- **Typography**: `Anton` (headings) & `Poppins` (300/400/600 body)
- **Logo**: `/public/logo.png` (used in the loader, navbar, and footer). Replace that file anytime with an updated PNG—transparent background recommended, though dark `#0F0E0F` backdrops blend automatically.
- **Contact**: `+91 79833 84797` (`https://wa.me/917983384797`)

---

## Quick Start (Local)

```bash
npm install
cp .env.example .env.local
# Edit .env.local and set ADMIN_PASSWORD (and optional Supabase keys)
npm run dev
```

Visit `http://localhost:3000`.

### Environment Variables (`.env.local`)
| Variable | Required | Description |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Yes (for `/admin`) | Password required to unlock `/admin` |
| `ADMIN_SESSION_SECRET` | Recommended | Random secret string for signing HTTP-only admin cookies |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical URL for Open Graph tags, sitemap, and robots |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Supabase project URL (enables DB + cloud media uploads) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Server-only Supabase service role key (preferred for admin writes) |
| `SUPABASE_STORAGE_BUCKET` | Optional | Storage bucket name (defaults to `markrise-media`) |

---

## Dual-Mode Portfolio & Lead Storage

Out of the box, the site works **with zero external database setup** using:
- `/content/projects.json` — seeded with **6 clearly labelled `"Sample project"`** placeholders
- `/content/leads.json` — stores contact form enquiries locally
- `/public/uploads/` — stores drag-and-drop image/video uploads locally

### Optional: Upgrading to Supabase (Recommended for Production / Vercel)
Because serverless platforms like Vercel have a read-only filesystem, configure Supabase before editing `/admin` in production:

1. Create a public Storage bucket named **`markrise-media`**.
2. Run this SQL in your Supabase SQL Editor:

```sql
create table if not exists projects (
  id text primary key,
  title text not null,
  slug text unique not null,
  category text not null,
  client text,
  short_description text not null,
  full_description text,
  cover_image text not null,
  gallery jsonb default '[]'::jsonb,
  video_url text,
  results jsonb default '[]'::jsonb,
  tags jsonb default '[]'::jsonb,
  date text not null,
  featured boolean default false,
  is_published boolean not null default true,
  videos jsonb not null default '[]'::jsonb,
  is_sample boolean default false,
  sort_order integer default 0,
  seo_title text,
  seo_description text,
  social_image text,
  testimonial_quote text,
  testimonial_author text,
  testimonial_role text
);

create table if not exists leads (
  id text primary key,
  name text not null,
  business_name text not null,
  service_needed text not null,
  message text,
  created_at timestamptz default now()
);
```

3. Add `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET` to Vercel environment variables.

If you already created the `projects` table, run [`supabase/migrations/20261221000000_add_project_admin_fields.sql`](./supabase/migrations/20261221000000_add_project_admin_fields.sql) in the Supabase SQL Editor. Existing projects stay published by default; new Admin entries are saved as drafts unless **Publish on website** is enabled.

---

## Managing Portfolio Items (`/admin`)
1. Open `/admin` and enter your `ADMIN_PASSWORD`.
2. Click **Add Project** to fill in the project details, cover/gallery images, results, and tags. Images are optimized to 3 MB before upload to stay below serverless request limits. Add multiple video URLs or choose **Upload Multiple Videos** to select several files at once; set each video's title, platform, aspect ratio, duration, and optional thumbnail. You can also add SEO/social-sharing overrides and an optional client testimonial. Vercel limits direct video uploads, so hosted links are recommended for larger videos.
3. Use **Preview** in the editor to check desktop and mobile layouts. Turn on **Publish on website** to make the project public; drafts remain visible only in the authenticated Admin dashboard. Public project pages, listings, and the sitemap include published projects only.
4. Mark up to three projects per category as **Featured on Home**; the first three by Admin order appear in that category's own homepage section. Add a public MP4/WebM, YouTube, or Vimeo link for reliable muted autoplay on featured video cards. Instagram and Drive embeds are attempted, but may require a tap due to browser/platform restrictions.
5. Use the star, up/down reorder, edit, and delete controls to curate your showcase.
6. Remove or uncheck **"Label as Sample project"** on real client work.
7. Check the **Enquiries** tab to review saved contact submissions.

---

## Folder Structure
```text
content/
  projects.json              # 6 sample placeholder projects (fallback CMS store)
public/
  logo.png                   # Brand logo (navbar, loader, footer)
  projects/                  # 6 generated sample cover artworks (1280×720 PNG)
src/
  app/
    page.tsx                 # Home scroll journey
    services/page.tsx        # 6 full-screen service scenes with 3D shader moods
    work/page.tsx            # Filterable static work grid
    work/[slug]/page.tsx     # Case study detail + lightbox + video embeds
    about/page.tsx           # Brand story, 3D values, timeline, flip role cards
    contact/page.tsx         # WhatsApp-connected lead form + direct contact
    admin/page.tsx           # Password-protected CMS & enquiry inbox
    api/                     # auth, projects, reorder, upload, contact routes
    opengraph-image.tsx      # Dynamic brand OG image
    sitemap.ts / robots.ts   # SEO metadata generators
  components/
    three/                   # PersistentCanvas, ArcTunnel, LikesMorphScene, ServiceSceneCanvas, AboutShapesCanvas
    ArcLoader.tsx            # 3D signal arc intro loader
    BrandLogo.tsx            # /logo.png wrapper + exact SVG fallback
    ContactPanel.tsx         # Reusable WhatsApp lead capture form
    FeaturedProjects.tsx     # Static featured-project cover grid
    FilmOverlay.tsx          # Film grain, vignette & red scroll progress bar
    FloatingWhatsApp.tsx     # Persistent WhatsApp button
    Footer.tsx / Navbar.tsx  # Brand chrome + scramble links + mobile drawer
    MagneticCursor.tsx       # Red ring/dot cursor with VIEW/PLAY modes
    PageTransition.tsx       # Sweeping red arc route transition
    ProjectForm.tsx          # Admin CRUD + drag-and-drop uploader
    ServiceCard3D.tsx        # 3D tilt service card with cursor border glow
  lib/
    auth.ts / leads.ts / projects.ts / supabase.ts / brand.ts / video.ts
```

---

## Deploying to Vercel
1. Push this repo to GitHub / GitLab.
2. Import it into [Vercel](https://vercel.com/new).
3. Add `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`, and your Supabase keys under **Settings → Environment Variables**.
4. Deploy. Vercel runs `npm run build` automatically.
