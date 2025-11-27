# Future of Cloud Computing

A modern, responsive single-page website exploring the future of cloud technologies.

## Features

- **Modern UI/UX**: Electric blue accents, glassmorphism effects, and smooth transitions.
- **Dark/Light Theme**: Fully supported with persistent storage and OS preference detection.
- **Interactive Elements**:
  - Smooth scrolling navigation.
  - Dynamic chart visualization (CSS-based).
  - Modal dialogs for project start and repo info.
  - Toast notifications.
- **Accessibility**: Keyboard navigable, ARIA labels, and focus states.

## Customization

### Design Tokens

All core colors and spacing are defined in `src/style.css` under the `:root` variable.

- `--electric-blue`: Primary accent color.
- `--bg-dark` / `--bg-light`: Background themes.
- `--surface-dark` / `--surface-light`: Card and panel backgrounds.

### Content

- **Text**: Edit `index.html` directly.
- **Icons**: The site uses inline SVGs. You can replace them with your own SVG code or `<img>` tags.
- **Slides Download**:
  1. Place your PDF file in the `public/` directory.
  2. Rename it to `slides.pdf` OR update the filename in `src/main.js` (search for `btn-download-slides`).

### Repository Link

To configure the "View Repo" button:

1. Open `index.html`.
2. Find the `#btn-repo` button.
3. Change it to an `<a>` tag: `<a href="YOUR_REPO_URL" target="_blank" rel="noopener noreferrer" class="btn-secondary">View Repo</a>`.
4. OR modify the click handler in `src/main.js` to open the URL directly.

## Development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start local server:

   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## License

MIT
