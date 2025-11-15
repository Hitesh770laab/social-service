Community Issue Reporter — small front-end demo

What's included
- `index.html` — Landing page with animated background, SVG logo, "Get Started" button and a "Don't show this landing page again" checkbox.
- `main.html` — The main app UI (form to report an issue, save locally, generate PDF).
- `style.css` — All styles including animated 3D background, light/dark theme CSS, and responsive rules.
- `app.js` — Front-end JavaScript: photo preview, geolocation, PDF generation, save/load submissions, theme toggle, and resetPreferences().

How to preview
1. Open the landing page in your browser (PowerShell):

```powershell
ii .\index.html
```

2. Click "Get Started" to open the main app. Use the "Don't show this landing page again" checkbox to skip landing on subsequent visits.

Reset preferences
- To clear the "Don't show again" and theme preference from the browser, either:
  - Use the "Reset preferences" link in the footer of the app, or
  - In DevTools/Console run:

```js
localStorage.removeItem('skipLanding');
localStorage.removeItem('theme');
```

Notes
- The app uses `localStorage` to store saved submissions and preferences — this is client-only and stays on the same browser/device.
- If you want me to remove the duplicate `app (2).js` file (if present), I can delete it or provide the PowerShell command.
- Want a custom SVG logo instead of the current simple mark? I can swap in a prepared SVG.
