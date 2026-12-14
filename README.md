# PersonalWebsite

An interactive train-station portfolio built with React and Vite.

```sh
npm ci
npm run dev
```

The development server runs on port 4000. Routes include `/home`, `/concourse`,
`/terminus`, and `/station/<project-slug>`.

Set `VITE_ABOUT_ME`, `VITE_EDUCATION`, `VITE_LINKEDIN_URL`, and `VITE_GITHUB_URL`
in a local `.env` file. Project content lives in `src/data/projects.js`; publication
PDFs and poster previews live in `src/assets/pubs`.

```sh
npm run lint
npm test
npm run build
```

The build writes `dist/`, including entry pages for direct station URLs.
