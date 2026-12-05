# Baptism Invitation & Celebration

An invitation site for our son's baptism: a motion-led homepage, private guest and godparent RSVPs, a browser photobooth, a gift registry and a family-only admin dashboard.

**Stack:** React 19 + Vite, Tailwind CSS v4, React Router, GSAP (ScrollTrigger, SplitText) + Lenis on the homepage, Supabase (Postgres, Auth, Storage, RLS), hosted on Vercel.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Homepage: hero, our little blessing, the celebration, a day to remember, RSVP paths, gift preview, closing |
| `/invite`, `/invite/:token` | Guest RSVP, opened from a personal link or by entering the invitation code |
| `/godparent`, `/godparent/:token` | Godparent invitation (accept or decline) |
| `/photobooth`, `/photobooth/gallery` | Camera booth with countdown and frames; gallery of approved photos |
| `/gifts` | Wishlist, gift confirmation, GCash / bank QR section |
| `/admin` | Dashboard: guests, godparents, photos, gifts, payments, event settings, CSV export |

## 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run these files in order, each as its own query:
   1. `supabase/migrations/0001_schema.sql`: tables, codes, reference numbers
   2. `supabase/migrations/0002_rls.sql`: row-level security and grants
   3. `supabase/migrations/0003_functions.sql`: the rate-limited RPCs guests call
   4. `supabase/migrations/0004_storage.sql`: storage buckets and policies
   5. `supabase/migrations/0005_drop_dietary.sql`: removes the dietary restrictions field from RSVPs
   6. `supabase/migrations/0006_drop_gift_price.sql`: removes prices from gift items
   7. `supabase/migrations/0007_portrait_url.sql`: lets you upload the celebrant portrait in the admin
   8. `supabase/migrations/0008_celebrant_photos.sql`: the homepage photo gallery, managed in Admin → Gallery
   9. `supabase/seed.sql`: placeholder event details, sample gifts, payment placeholders, one sample guest and one sample godparent invitation
3. **Create the admin account.** In **Authentication → Users → Add user**, enter your email and a strong password and tick *Auto confirm*. Then run this in the SQL Editor:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```
   Repeat for each family member who should have access.
4. **Turn off public sign-ups.** In **Authentication → Sign In / Providers**, switch off *Allow new users to sign up*. Admin access already requires a row in `admins`, and guests never need an account.
5. Copy the **Project URL** and the **anon / publishable key** from **Project Settings → API**.

> Never use the `service_role` / secret key in this app. The browser only ever holds the anon key. RLS and the `SECURITY DEFINER` RPCs decide what that key can do.

## 2. Run locally

```bash
cp .env.example .env.local   # then paste your URL and anon key
npm install
npm run dev
```

Sign in at `http://localhost:5173/admin/login`.

## 3. Make it yours

- **Event details:** Admin → Event Settings covers names, dates, venues, map links, verse, dress code, schedule and photo auto-approve.
- **Invitations:** in Admin → Guests or Godparents, click **New invitation**. Each invitation gets a private link and an 8-character code. Send them with **Copy link** or **Copy message**. Delete the two sample invitations from the seed before sending real ones.
- **Gifts and payments:** use Admin → Gifts and Admin → Payments, and upload your real GCash and bank QR images there. The seed uses a labelled placeholder (`public/images/qr-placeholder.svg`). It is not a working QR code, and no account details are invented.
- **Photos:** upload the celebrant portrait in **Admin → Event settings** (large photos are resized automatically); it shows on the homepage and both invitation pages. Until you do, the file in `src/constants/siteImages.js` is used. The other homepage images are artistic SVG stand-ins: put your photos in `public/images/` (JPG or WebP, about 2000px on the long edge) and update the paths in `src/constants/siteImages.js`.
- **Share preview:** messaging apps ignore SVG previews. Export `public/images/og-image.svg` (or a photo) as a 1200×630 JPG and point `og:image` in `index.html` at it.

## 4. Deploy to Vercel

1. Push the project to a Git repository and import it in Vercel. The framework preset is Vite.
2. Add the environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for Production and Preview.
3. Deploy. `vercel.json` adds the SPA fallback and security headers, including a Content-Security-Policy and `Permissions-Policy: camera=(self)` for the photobooth.
4. In Supabase **Authentication → URL Configuration**, set *Site URL* to your Vercel domain.

If you use a custom Supabase domain, add it to `connect-src` and `img-src` in the CSP in `vercel.json`.

## Security model

- RLS is enabled on every table. The browser can only read public data directly: event settings, gifts, active payment options and approved photos.
- Invitations and RSVPs are reachable only through RPCs. Each one takes a 256-bit link token or an invitation code and returns that single invitation, so no one can list other guests.
- A unique constraint allows one RSVP per invitation. Resubmitting updates that RSVP and keeps its reference number.
- Guest RPCs are rate-limited per IP, which caps code guessing, RSVP spam and photo spam.
- Inputs are validated twice: in the browser and again in the database.
- Photobooth uploads go to a private bucket at a random path and must be JPG, PNG or WebP under 8 MB. The gallery shows approved photos only, through short-lived signed URLs.
- Admin pages need a signed-in user who is listed in `admins`. RLS also checks every admin write, so the hidden UI is never the only protection.

## Scripts

```bash
npm run dev       # dev server
npm run build     # production build to dist/
npm run lint      # oxlint
npm test          # vitest unit tests (formatting, validation, CSV)
```

`supabase/tests/run-local.sh` applies every migration to a throwaway local Postgres with minimal Supabase stubs, then runs an RLS/RPC smoke test. It needs `psql`, `createdb` and `dropdb` on your PATH.

## Motion

The homepage choreography lives in `src/pages/home/sections/*` and `src/pages/home/motion.js`. It all runs inside `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`. With reduced motion on, the page is static and fully readable, and Lenis smooth scrolling is off. Internal pages use a single CSS entrance only.
# baptism-invitation
