# Nattha C. | Portfolio

My portfolio as a software engineer moving toward project and product management.

**Live site:** https://ennllzee.github.io/nattha-portfolio/

Built with [Astro](https://astro.build), TypeScript and plain CSS. No UI framework.

## Run it

You need Node 22.12 or newer.

```sh
npm install
npm run dev       # http://localhost:4321/nattha-portfolio
npm run build     # builds the site into dist/
npm run preview   # shows the built site
```

Every push to `main` builds the site and deploys it to GitHub Pages.

## Where to change things

| To change | Edit |
| :-- | :-- |
| Projects, highlights and their texts | `src/components/Projects/projects.ts` |
| Project pictures | `src/assets/projects/` |
| Intro | `src/components/Hero/Hero.astro` |
| Career path | `src/components/CareerPath/CareerPath.astro` |
| Strengths | `src/components/Strengths/Strengths.astro` |
| Contact links | `src/components/Contact/Contact.astro` |
| Colors and basic styles | `src/styles/global.css` |
| Page title and description | `src/pages/index.astro` |
| Resume | `public/nattha-resume.pdf` (keep the file name) |

Each highlight in `projects.ts` has a `motion` that sets how its pictures move. `src/components/Projects/types.ts` lists them all.
The Table Service and Inventory demos follow fixed places in their pictures, so if you replace those pictures, update the places in `cursor.ts`.
