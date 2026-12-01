# Elly Wah Portfolio — Plain HTML, CSS and JavaScript

Open `index.html` in a browser, or use the VS Code Live Server extension. No `npm install`, React, Vite, or build step required.

- `index.html`: semantic page and navigation layout.
- `css/style.css`: header styling and mobile layout.
- `js/main.js`: English/Chinese language toggle and mobile menu.

This is a **reconstruction of the supplied header screenshot**, with placeholder sections. The uploaded Figma Make files do not include `src/main.tsx` or other original React components, so the rest of the website cannot yet be converted faithfully.

## Shared site layer

`shared/site.css` and `shared/site.js` are loaded on every page (after each page's own CSS/JS):

- One header, footer, back link and "next project" navigation for all case studies
- One typography scale, reading width and section style for every project page
- Scroll animations (fade-up on scroll), reading-progress bar and back-to-top button
- Homepage: gentle section snapping, side dot navigation and a scroll cue
- Responsive fixes (mobile menu, wide prototypes scaled to fit small screens)
- Animations are turned off automatically for visitors who prefer reduced motion

To add a new case-study page, copy the `<header class="gh-header">`, `gh-back`, `gh-case-nav`
and `<footer class="gh-footer">` blocks from an existing project page, add `class="gh-case"` to
`<body>`, and link `../../shared/site.css` and `../../shared/site.js` in `<head>`.
