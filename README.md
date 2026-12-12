# Rosting website

Static website for the Rosting app, ready to publish with GitHub Pages.
No build step and no external resources: just three HTML files.

- `index.html` — home page (English, with a Spanish section)
- `privacy.html` — Privacy Policy (English and Spanish)
- `support.html` — Support page with FAQ (English and Spanish)

Contact: acasanovaspozo@icloud.com
Copyright © 2026 Adrià Casanovas Pozo

## Publish on GitHub Pages

Option A — dedicated repository (recommended):

1. Create a public repository on GitHub, for example `rosting-website`.
2. Copy the contents of this `website/` folder to the root of that repository
   (`index.html`, `privacy.html`, `support.html` at the top level).
3. Commit and push to the `main` branch.
4. In the repository, go to **Settings → Pages**, choose
   **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
5. After a minute the site is live at
   `https://<usuario>.github.io/<repo>/`.

Option B — from the app repository: keep this folder as `website/` in the
project repository and, in **Settings → Pages**, deploy from branch `main`
with folder `/website` if offered, or copy the files to a `gh-pages` branch.

## URLs for App Store Connect

Once published, use these in the Rosting app record:

- **Marketing URL:** `https://<usuario>.github.io/<repo>/`
- **Privacy Policy URL:** `https://<usuario>.github.io/<repo>/privacy.html`
- **Support URL:** `https://<usuario>.github.io/<repo>/support.html`

Check that each URL loads in a browser without any login before submitting,
and keep the pages online for as long as the app is distributed. When the
privacy policy changes, update `privacy.html` here and the
`PRIVACY_POLICY.md` in the project root together.
