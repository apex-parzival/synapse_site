# Synapse Medical Centre: redesigned website

This repository holds two things:

| Folder | What it is |
|---|---|
| *(root)* | **Review copy for Vercel.** The redesigned site with **Staff login** and on-page editing, so the client can try it before it goes live. |
| `wordpress-theme/` | **The real website.** The same design as a WordPress theme (`synapse-medical.zip`), installed on the live GoDaddy WordPress site after approval. See `wordpress-theme/README.md`. |

Both use the same design, editor and content format. Anything the client changes on the
Vercel copy can be exported and imported into WordPress, so nothing has to be retyped.

The review copy asks search engines not to index it, so it won't compete with the live site.

---

## Hosting the review copy on Vercel

### 1. Import the project
1. Sign in at **vercel.com** → **Add New… → Project**.
2. Pick this GitHub repository (**synapse_site**) → **Import**.
3. **Framework Preset:** *Other*. Leave the build and output settings as they are (`vercel.json` sets them).
4. Click **Deploy**. The site appears, but saving and logging in aren't switched on yet.

### 2. Connect storage (for saved text and uploaded photos)
1. In the project, open the **Storage** tab → **Create Database** → **Blob** → **Continue**.
2. Give it a name (e.g. `synapse-content`). If it asks about access, choose **Public**.
3. Connect it to the project for **all environments** (Production, Preview, Development).

This adds the `BLOB_READ_WRITE_TOKEN` setting automatically.

### 3. Set the staff password
Project → **Settings → Environment Variables** → add:

| Name | Value |
|---|---|
| `STAFF_PASSWORD` | the password staff will use (**required**) |
| `STAFF_USER` | the username (optional, defaults to `staff`) |
| `SESSION_SECRET` | any long random text (optional; changing it signs everyone out) |

### 4. Redeploy
**Deployments** → the latest deployment → **⋯ → Redeploy**. New settings only apply after a redeploy.

### 5. Try it
Open the project's `….vercel.app` address → **Staff login** → sign in → **Edit page**.
Send the client the `….vercel.app` link along with the username and password.

> **Free plan note:** Vercel's free *Hobby* plan is for non-commercial use. For a client
> project, check whether you need the *Pro* plan.

### Holiday hours
A banner under the navigation appears 7 days before each confirmed closure and disappears
when the clinic reopens. The footer's **Holiday hours** link shows the full list.
A test closure is set for **Saturday, December 5, 2026**. To see how any date looks, add
`?smc-now=2026-12-05T10:00` to a page address. Staff edit the list with **Edit page → Holiday hours**.
Full details are in `wordpress-theme/README.md`.

---

## After the client approves

1. On the Vercel copy: **Staff login → Export content**. This downloads `synapse-content-<date>.json`.
2. On the live WordPress site, follow `wordpress-theme/README.md`:
   1. Back up.
   2. Upload and activate `synapse-medical.zip`.
   3. **Appearance → Synapse content → Import** the downloaded file. Photos are copied into the Media Library.
   4. Create the **Clinic Staff** user.
3. Delete the Vercel project so only one copy of the site is online.

---

## Running the review copy on your own computer

```
npm install
STAFF_PASSWORD=choose-a-password node dev-server.mjs
```

Then open http://localhost:3000. Saved content and photos go to `.data/`, which is not committed.

## How it's built

- `api/page.js`: renders Home (`/`), About us (`/about-us`) and Gallery (`/gallery`) with the current content (`lib/render.js` is a port of the theme's PHP templates).
- `api/staff-login.js`, `api/logout.js`: the single staff login, using a signed, HTTP-only session cookie.
- `api/save.js`, `api/upload.js`, `api/export.js`: save/undo, photo upload and export for the on-page editor. These are protected by the session and a per-session token.
- `lib/store.js`: Vercel Blob storage. Each save is a new version; the last 15 are kept for **Undo last save**.
- `lib/content.js`: cleans everything that's saved (only bold, italic, line breaks and links are allowed), the same rules as the theme.
- `public/assets/`: the theme's CSS, JS and images, plus `demo-media.js` (photo picker and Export button).
- `lib/schema.js`: the content keys and the original wording of the site, generated from `wordpress-theme/synapse-medical/inc/content.php`.
