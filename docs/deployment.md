# Deployment

## Frontend (GitHub Pages)

1. Configure **Settings → Pages → Build and deployment → Source → GitHub Actions**.
2. The repository workflow builds the Vite app and publishes `dist/`.
3. GitHub Pages hosts only the static React frontend.

The currently configured Vite base path is `/docuinsight-ai/`.

## Backend (Docker)

The FastAPI service and PostgreSQL database are local/self-hosted components in `docker-compose.yml`.

1. Copy `.env.example` to `.env`.
2. Set a unique random `DOCUINSIGHT_API_TOKEN`.
3. Set a strong `POSTGRES_PASSWORD`.
4. Set an OpenAI API key only if AI features are required.
5. Set `CORS_ORIGINS` to the exact frontend origin, including scheme and host.
6. Run `docker compose up --build -d`.
7. Verify `/health` and the authenticated `/api/v1/documents` endpoint.

For production, terminate TLS at a trusted reverse proxy or hosting platform, restrict network access to the database, store secrets in the host's secret manager, configure persistent backups and monitoring, and do not expose the shared-token interface to anonymous visitors.

## Release boundary

A successful frontend build and backend unit test run do not prove that the production API, OpenAI account, database backups, security controls or hosting are configured. Production release requires a real deployment environment, secrets, an end-to-end smoke test and a separate publishing approval.
