# Saving form submissions to Google Sheets (`prathamaalo2026@gmail.com`)

The `/join` and `/find-a-place` forms (in both English and Bengali) post to `POST /api/submit`, which validates the
submission and forwards it to a free Google Apps Script web app running inside `prathamaalo2026@gmail.com`'s Google
Drive. No third-party form service or paid tier is required, and no personal data is stored on the website server.

## One-time setup (about 3 minutes)

1. Sign into Google Drive / Sheets as **`prathamaalo2026@gmail.com`** and create a new spreadsheet (for example,
   *Pratham Aalo — Website Submissions*).
2. Open **Extensions → Apps Script**, replace the default code with the contents of
   [`scripts/google-apps-script.gs`](../scripts/google-apps-script.gs), and save.
3. *(Recommended)* Open **Project Settings → Script Properties**, add a property named `WEBHOOK_SECRET`, and set it to
   any long random string.
4. Click **Deploy → New deployment → Select type: Web app**:
   - **Execute as:** Me (`prathamaalo2026@gmail.com`)
   - **Who has access:** Anyone
   - Click **Deploy**, authorise the spreadsheet access prompt, and copy the **Web app URL** (ends in `/exec`).
5. Add these environment variables to `.env` locally and to **Vercel → Project → Settings → Environment Variables**
   (Production + Preview):
   - `GOOGLE_SHEET_WEBHOOK_URL=<your /exec URL>`
   - `GOOGLE_SHEET_WEBHOOK_SECRET=<same random string from step 3, if set>`

The script creates two tabs automatically on the first submission: **`Membership`** and **`PlaceLeads`**.
Until `GOOGLE_SHEET_WEBHOOK_URL` is set, the site stays safe and directs visitors to email `prathamaalo2026@gmail.com`.
