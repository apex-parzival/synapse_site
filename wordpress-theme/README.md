# Synapse Medical Centre: WordPress theme with Staff login

`synapse-medical.zip` is the whole redesigned website packaged as a WordPress theme. It adds:

- A **Staff login** tab in the menu, next to *About us*. It opens a sign-in page styled
  like the site.
- **Editing on the page itself.** After signing in, staff see a bar at the bottom of the
  screen with an **Edit page** button. In edit mode they can:
  - click any text and type to change it (Ctrl+B for bold, Ctrl+I for italic)
  - click **Change photo** on any picture to upload or choose a new one
  - use **Add**, ▲ ▼ and 🗑 on the expertise cards, services, team members and opening
    hours (click the bin twice to remove)
  - click any icon to choose a different one
  - add a doctor whose profile isn't ready yet with **Add coming-soon doctor**, or switch
    any team card to **Coming soon** with the clock button on the card. Coming-soon cards
    show the name, role and a "Profile coming soon" label (the bio is hidden), and the clinic
    logo until a photo is added. When the profile is ready, switch **Coming soon** off, then
    add the photo and bio.
  - press **Save changes**. **Undo last save** goes back one step (the last 15 saves are kept).
- **A "Clinic Staff" role** that can only edit the website content. Staff never see
  the WordPress dashboard; if they try to open it, they're sent back to the site.

Every original sentence, name and number is pre-loaded word for word. Nothing changes
until someone edits it.

## Install on the live site (about 15 minutes)

1. **Back up first:** GoDaddy dashboard → your WordPress site → **Backups** → back up now.
2. **Upload the theme:** WordPress admin → **Appearance → Themes → Add New Theme →
   Upload Theme** → choose `synapse-medical.zip` → **Install Now** → **Activate**.
3. **Check the pages:** the *Home* page is used as the front page (Settings → Reading,
   which is already set on the live site). The page with the slug `about-us` automatically
   uses the new About design. Any other pages keep working with the site's header and footer.
4. **Create the one staff account:** **Users → Add New User**
   - Username: for example `staff`
   - Email: a clinic email address (used for "Lost your password?")
   - Password: choose a strong one
   - **Role: Clinic Staff**
   - Click **Add New User**.
5. Open the site in a private window, click **Staff login**, sign in with that account, and
   try **Edit page**.

The old block content of the Home and About pages stays saved in WordPress but is no longer
shown. The theme displays the content managed through *Edit page* instead. To go back to the
old look, re-activate the previous theme under Appearance → Themes.

## Holiday hours

There are three kinds of entry: **Closed** (all day), **Half day** and **Changed hours**.

- **Strip under the navigation, on every page.** Each confirmed entry appears automatically 7 days
  before it starts. A closure shows its dates and when the clinic reopens, and disappears the
  moment the clinic reopens. A half day or changed hours disappears at that day's closing time.
  When several entries fall in the same 7 days (or one is too long to fit, e.g. on a phone),
  they **scroll from right to left** like a news ticker, looping continuously. It pauses while
  the mouse is over it and has a pause button. The reopening time is worked out
  from the regular opening hours, so closed days like Sundays are skipped. Visitors can hide
  the strip with the ×.
- **Beside the opening hours:** the next confirmed entry, and the reopening time for a closure.
- **Footer → "Holiday hours":** the full list by year. **Only upcoming entries are shown;** past
  holidays and past hour changes are hidden. Signed-in staff get a "Show past entries" button.
- **On a closure day,** the "today's hours" line at the top of the Home page says
  "Closed today". On a half day or changed-hours day it shows that day's hours, for example
  "Half day today: 8:30 AM to 12:30 PM".

The list comes pre-loaded with the Alberta general holidays for 2026–2028 and a test closure
on **Saturday, December 5, 2026 ("National holiday")**. Delete the test entry when you're done.

**To add or change one:** Staff login → **Edit page** → **Holiday hours** (in the bottom bar) →
**Add holiday, half day or changed hours** (at the top of the list). For each entry:
- Pick the date. Add a second date if it lasts several days.
- Type the name, for example *Staff training*.
- Choose **Closed**, **Half day** or **Changed hours**. For the last two, set the opening and
  closing times.
- Only entries with **Confirmed** switched on are shown to visitors.
- Press **Save changes** at the bottom of the list.

**To preview another date,** add `?smc-now=2026-12-05T10:00` to any page address (any date and
time, clinic time). Nothing is changed; it only shows what visitors would see then.

## Gallery

- **Starts with the clinic's own 14 photos** (team, exam rooms, portraits), resized for the web
  (about 2.4 MB in total instead of ~600 MB).
- **Home page:** a "Gallery" section above *Connect with us* shows the first 6 photos as a mosaic,
  with a **View gallery** button. It stays hidden if every photo is removed.
- **Gallery page** (new menu tab between *About us* and *Staff login*, and in the footer menu):
  all photos in a grid, with optional captions.
- **Tap or click any photo** to see it full screen. Use the arrows, the ← → keys or a swipe to
  move between photos, and Esc, × or a click outside the photo to close.
- The theme **creates the "Gallery" page by itself** the first time it runs (an empty page with
  the slug `gallery`; its layout comes from the theme). If you ever delete it, create a page
  called *Gallery* with the slug `gallery` again.

**To add photos:** Staff login → open the **Gallery** page → **Edit page** → **Add photos**. Pick
as many photos as you like at once (Ctrl- or Shift-click on a computer, tap several on a phone),
or drag them in, then press **Add to gallery**. Each one gets its own slot at the end. Big camera
photos are shrunk in the browser before they upload (longest side 2560 px, location data removed),
so 40 MB originals are fine. Click under a photo to type a caption (optional). Use the arrows on
each photo to change the order (the first 6 are the ones on the Home page), **Change photo** to
swap one, and the bin to remove one. Press **Save changes**. The gallery holds up to 80 photos.

## "Save our contact" QR code

There's a QR code in the Home page hero (where the heartbeat card used to be) and another at the
bottom of the **Connect with us** card. **Tapping or clicking either one saves the contact.** Scanning it with a phone
camera offers to **add the clinic to contacts**, with the name, address, phone, fax, email
and website. On a phone, tapping opens the phone's own "add contact" screen with everything filled in (one
more tap on *Save* / *Add*: phones always ask before saving). On a computer, clicking downloads
the contact card (`.vcf`), which opens in Contacts or Outlook. On phones the contact-card QR is
replaced by an **Add to contacts** button that does the same.

The QR is made from the details on the page, so it updates by itself when staff change the
phone, fax, email or address with **Edit page**. No outside QR service is involved. It's
drawn by `assets/js/vendor/qrcode.js` (qrcode-generator 2.0.4, MIT licence,
see `qrcode-LICENSE.txt`). Staff can edit the wording ("Save our contact", the line below
it, and the button text).

**For print** (posters or the front desk): open the home page on a computer, right-click
the QR code → *Copy image* (or take a screenshot) and print it at about 3 × 3 cm or larger.

## Photo credits

Stock photos come from [Pexels](https://www.pexels.com/license/) (free for commercial use,
no attribution required). Most are from the clinic's original website. The
"Build long term relationships with patients" photo is
[A Doctor Talking the Patient](https://www.pexels.com/photo/a-doctor-talking-the-patient-7579831/)
by cottonbro studio. Team photos belong to the clinic.

## Moving content between copies (Appearance → Synapse content)

Administrators can **Download export file** (a backup of everything that's been edited) or
**Import** an export file. Use Import after the client approves the Vercel review copy: on the
Vercel site, sign in and click **Export content**, then import that file here. Text, lists and
coming-soon doctors carry over, and photos the client uploaded are copied into the Media Library.

## Good to know

- **Caching:** GoDaddy caches pages for visitors. Signed-in staff always see the latest
  version. If visitors still see the old text a few minutes after saving, an administrator
  can use **Flush Cache** in the WordPress toolbar.
- **Administrators** can use *Edit page* too, and keep normal access to wp-admin.
- **Opening hours:** today's row is highlighted automatically (Calgary time), with a green
  "open now" dot. It reads the day names and times from the text, so write hours like
  `Monday to Friday:` / `8:30 AM to 6:30 PM`.
- Changing the phone number or address also updates the call buttons, the map and the
  Google Maps links.

## Try it locally first (optional)

`local-test/` runs a private copy of WordPress with this theme on your PC (needs Docker Desktop):

```
cd local-test
docker compose up -d
```

Then open http://localhost:8080. The test logins are in `local-test/test-logins.txt`.
They only work on this local copy, not on the live site.
To stop it: `docker compose down`. To delete the test site completely: `docker compose down -v`.

Edits to the files in `synapse-medical/` show up immediately on the local copy. After
changing them, rebuild the zip with `python make-zip.py`.
