# GitHub Pages deployment

This project is a Vite-powered React application. GitHub Pages must publish the compiled `dist/` output from the repository's custom workflow.

## Required repository setting

Open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

Do not configure the Jekyll or Static HTML starter templates. Those templates do not run this project's Vite build pipeline.

## Deployment workflow

The workflow at `.github/workflows/deploy.yml` runs on every push to `main` and:

1. Installs dependencies.
2. Runs `npm run build` (TypeScript type-check + Vite production build).
3. Uploads the generated `dist/` directory as the Pages artifact.
4. Publishes the artifact to the `github-pages` environment.

Expected URL: https://codernav01.github.io/docuinsight-ai/

## Troubleshooting a blank page

A blank page often means the raw source was published instead of the Vite build. The deployed HTML should reference generated assets under `/docuinsight-ai/assets/`, not the development entry point `/src/main.tsx`.

Check the latest **Deploy DocuInsight AI to GitHub Pages** run in the Actions tab. Both the `build` and `deploy` jobs must succeed.
