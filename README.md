# Raj Agencies Website

Static website for **Raj Agencies**, a pharmaceutical wholesale and distribution business based in Bangalore, India.

Built with plain HTML, CSS and JavaScript. There is no framework, build step or backend.

## Structure

```
.
├── index.html          Page content and sections
├── css/style.css       Styles, responsive layouts and animations
├── js/script.js        Background video, scroll effects, order form, WhatsApp message, CSV download, FAQ, navigation
├── videos/
│   ├── landscape-raj.mp4   Background video for desktop (landscape)
│   └── portrait-raj.mp4    Background video for mobile (portrait)
├── .nojekyll           Tells GitHub Pages to serve the files as they are
└── .gitignore
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy with GitHub Pages

1. Push these files to the root of a GitHub repository.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select your main branch and the `/ (root)` folder, then save.
4. The site will be available at `https://<your-username>.github.io/<repository-name>/` after a minute or two.

## Editing notes

- The WhatsApp number is set in `js/script.js` (`CONFIG.whatsappUrl`) and in the WhatsApp links in `index.html`. Change it in all of those places together.
- Keep the two video files in `videos/` with the same names.
- Animations respect the visitor's reduced-motion setting.
