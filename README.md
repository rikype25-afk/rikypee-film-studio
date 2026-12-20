# RIKYPEE FILM STUDIO — V1.0 Foundation

Mobile-first PWA foundation for an AI film-production workspace. Indonesian UI, dark cinematic visual system, purple-coral identity.

## Included in V1.0
- Responsive Android-friendly dashboard
- Create and search film projects
- Local persistence with IndexedDB
- JSON backup export and import
- Installable PWA shell and service-worker support
- GitHub Actions workflow for GitHub Pages deployment

## Run locally
Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages
1. Create an empty GitHub repository named `rikypee-film-studio`.
2. Upload/push all files in this project to the `main` branch.
3. Open repository Settings → Pages.
4. Set Build and deployment source to **GitHub Actions**.
5. Open Actions and wait for `Build and deploy RIKYPEE FILM STUDIO` to finish.
6. Open the published Pages URL on Android Chrome.
7. Use Chrome menu → Add to Home screen / Install app.

## Data and privacy
Project metadata is stored in the current browser's IndexedDB. It is not synced to GitHub or any cloud service. Export JSON backups regularly. Browser data clearing may erase local projects.

## Current scope
This is the foundation release. Scene Builder, Character Studio, Environment Studio, prompt templates, media storage, and video timeline are planned for subsequent releases. The current workspace button is a placeholder and does not claim those modules are implemented.