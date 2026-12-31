# ResuMeta demo deployment

Use the portfolio-branch version of TeamProject with Docker Compose v2, SQL Server at my-database and an external Docker network called app_network. Only the reverse proxy publishes ports. It sends /app2/ to ResuMeta on 7206. Set the public path and Google OAuth callback URLs consistently.

## Configuration

Create TeamProject/.env with mode 600. Use ASPNET_PORT=7206 and PATHBASE=/app2. Supply MSSQL_SA_PASSWORD, SEED_USER_PASSWORD, GOOGLE_RECAPTCHA_SITE_KEY, GOOGLE_RECAPTCHA_SITE_SECRET, SENDGRID_API_KEY, SENDGRID_FROM_EMAIL, CHATGPT_API_KEY, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET through your secret store. The SQL password must match the database. Provision fresh credentials for a new installation and register the new domain with each provider. Keep .env out of Git and Docker build contexts.

## Start and verify

Run these commands from TeamProject.

```sh
docker compose config -q
docker compose build --pull
# Only for empty demo databases on a new server
docker compose run --rm -T -e INITIALIZE_DEMO_DB=yes ResuMeta
docker compose up -d --no-build
docker compose ps
docker compose logs --tail 50 ResuMeta
```

Initialization uses EnsureCreated for ResuMeta and ResuMetaAuth. Apply reviewed schema changes separately to existing databases. Check HTTPS on /app2/, sign-in and a sample PDF. The internal NodeUrl points to ResuMeta_PDF_Service on port 8081. The optional scraper and MongoDB are disabled. Scraping features require separate provisioning.

The PDF helper limits multipart input to 5 MiB and blocks external resource requests during rendering. The static WeasyPrint renderer accepts inline styles and blocks URL loads including images. Check helper logs for parser errors. Test output layout after template changes. Run npm ci and npm audit in ResuMeta_NodeAPIs/NodePdfService with Node 24, then rebuild the image. For the .NET 10 app, run dotnet build and dotnet list package --vulnerable --include-transitive in ResuMeta. Recheck external integrations after rotating credentials.
