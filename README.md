# PIXELFORGE — The Graphic Designer's Creative Studio

PIXELFORGE is a playful, experimental, browser-based workspace for graphic designers. It combines practical design utilities with a colorful creative-studio interface.

## Features

- **Overview:** a dashboard that links to every tool.
- **Color Lab:** generate palettes by mood, copy HEX codes, add custom colors, and extract a five-color palette from a local image.
- **Type Studio:** live typography specimen with font, weight, size, tracking, foreground and background controls.
- **Moodboards:** create a board with local images and editable notes; drag tiles to rearrange them.
- **Brief Maker:** turn project details into a structured creative brief, then copy or save it.
- **Social Canvas:** build square posts, stories, landscape graphics and posters; edit text, colors and style; export a PNG.
- **Mockup Room:** preview artwork on a poster, business card, T-shirt or phone.
- **Asset Vault:** save and reopen palettes, type specimens, briefs, boards, mockups and designs. Filter and delete saved items.
- **Light/dark theme** and responsive mobile navigation.

## Run it

No installation or build step is required.

1. Download and extract the ZIP.
2. Open the `pixelforge` folder.
3. Double-click `index.html` (or right-click → Open with → Chrome/Edge/Firefox).

For best results, use a current version of Chrome, Edge or Firefox. Google Fonts are loaded from the web; the system falls back to local fonts if you are offline.

## Publish with GitHub Pages

1. Create a new public repository named `pixelforge`.
2. Extract the ZIP on your computer.
3. Open the repository on GitHub and choose **Add file → Upload files**.
4. Upload `index.html`, `styles.css`, `script.js`, `README.md` and `LICENSE` (keep them at the repository root).
5. Commit the files.
6. Open **Settings → Pages**.
7. Under **Build and deployment**, choose **Deploy from a branch**.
8. Select branch `main`, folder `/ (root)`, then click **Save**.
9. Wait for GitHub Pages to publish the site. Your URL will be `https://YOUR-USERNAME.github.io/pixelforge/`.

## Privacy and storage

- The project does not have a backend or user account system.
- Saved assets, theme choice and workspace data are stored in the browser's `localStorage` on the current device and browser.
- The image color extractor processes the selected image locally in the browser. The image is not uploaded to a server.
- The moodboard image previews use local browser object URLs while the page is open. The saved board records tile labels/layout metadata, not permanent copies of uploaded image files.
- Clearing browser site data can erase saved assets. Export important designs as PNG before clearing it.

## Technical notes

- Plain HTML, CSS and JavaScript.
- No npm, framework, API key, paid service or server required.
- PNG export is drawn with the HTML Canvas API.
- The social canvas export is generated independently from the live preview to ensure a clean, correctly sized image.

## License

MIT. See `LICENSE`.
