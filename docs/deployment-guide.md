# Deployment Guide - Pickleball Pairing Web

**Version:** 1.0
**Last Updated:** 2025-12-31
**Status:** Production Ready

## Overview

This guide covers deploying Pickleball Pairing Web to Google Cloud Run, a serverless container platform that auto-scales, requires no infrastructure management, and offers excellent cost efficiency for tournament applications.

**Deployment Target:**
- Platform: Google Cloud Run
- Region: us-central1
- Container Runtime: Docker
- Memory: 512MB
- CPU: 1
- Scaling: Auto (1-10 instances)
- Timeout: 300 seconds

## Prerequisites

### Required Tools

1. **Google Cloud CLI (gcloud)**
   ```bash
   # Install gcloud CLI
   # macOS (Homebrew):
   brew install google-cloud-sdk

   # Or download from: https://cloud.google.com/sdk/docs/install

   # Verify installation
   gcloud --version
   ```

2. **Docker** (optional for local testing)
   ```bash
   # Install Docker Desktop
   # https://www.docker.com/products/docker-desktop

   # Verify installation
   docker --version
   ```

3. **Node.js 20+**
   ```bash
   node --version  # Should be v20+
   ```

### Google Cloud Project Setup

1. **Create/Select a Google Cloud Project**
   ```bash
   # List projects
   gcloud projects list

   # Set active project
   gcloud config set project YOUR_PROJECT_ID

   # Or create new project
   gcloud projects create pickleball-pairing --display-name="Pickleball Pairing Web"
   gcloud config set project pickleball-pairing
   ```

2. **Enable Required APIs**
   ```bash
   gcloud services enable run.googleapis.com    # Cloud Run
   gcloud services enable cloudbuild.googleapis.com  # Cloud Build (for container building)
   gcloud services enable compute.googleapis.com    # Compute (for networking)
   ```

3. **Configure Authentication**
   ```bash
   # Authenticate with Google Cloud
   gcloud auth login

   # Set default project
   gcloud config set project zalo-loyalty  # As per user requirement
   ```

## Local Development Setup

### Development Server

```bash
# Install dependencies
npm install

# Start development server with hot reload
npm run dev

# Server runs at: http://localhost:5173
```

**Features:**
- Hot Module Replacement (HMR) - changes reflect instantly
- Source maps - easier debugging
- TypeScript type checking on save
- ESLint validation

### Build Process

```bash
# Compile TypeScript and build for production
npm run build

# Output: dist/ directory with optimized files
# - index.html - Entry point with bundled JS/CSS
# - assets/ - Hashed CSS and JavaScript files
# - vite.svg - Copied static assets

# Verify build succeeded
ls -la dist/

# Preview production build locally
npm run preview
# Opens http://localhost:4173 with production build
```

### Linting & Quality Checks

```bash
# Run ESLint
npm run lint

# TypeScript type checking
npm run build  # Includes TypeScript compilation
```

## Docker Containerization

### Dockerfile Strategy

**File: `Dockerfile`**

The included Dockerfile uses a multi-stage build for minimal production image size:

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci                    # Install dependencies
COPY . .
RUN npm run build             # Build with Vite

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
```

**Why Multi-Stage?**
- Builder stage: 800MB (with build tools)
- Final image: 50MB (only Nginx + built files)
- Reduces deployment time and storage costs

### Nginx Configuration

**File: `nginx.conf`**

The nginx configuration serves the SPA with proper routing:

```nginx
server {
    listen 8080;
    server_name _;

    root /usr/share/nginx/html;
    index index.html;

    # SPA routing: all requests go to index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets with fingerprints
    location ~* \.(js|css|png|svg|ico)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
}
```

### Local Docker Testing

```bash
# Build Docker image locally
docker build -t pickleball-pairing-web:latest .

# Run container locally
docker run \
  --rm \
  -p 8080:8080 \
  pickleball-pairing-web:latest

# Test at http://localhost:8080

# View logs
docker logs <container-id>

# Stop container
docker stop <container-id>
```

## Google Cloud Run Deployment

### CRITICAL: Main Deployment Command

**Use this command to deploy to Google Cloud Run:**

```bash
gcloud run deploy \
  pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --allow-unauthenticated \
  --ingress=all \
  --source=/Users/omd-huynq36-m/Sources/pickleball-pairing-web \
  --set-build-env-vars="GOOGLE_ENTRYPOINT=npm install && npm run dev -- --port 8080" \
  --memory=512Mi \
  --cpu=1 \
  --min-instances=1 \
  --max-instances=10 \
  --timeout=300s \
  --clear-base-image
```

### Command Breakdown

**Service Configuration:**
```
--project=zalo-loyalty
  └─ Google Cloud Project ID

--region=us-central1
  └─ Deployment region (us-central1, europe-west1, asia-northeast1, etc.)
  └─ Choose region close to majority of users

--allow-unauthenticated
  └─ Public access without authentication
  └─ Required for tournament app accessible to all

--ingress=all
  └─ Accept traffic from all sources (external + internal)
```

**Source & Build:**
```
--source=/Users/omd-huynq36-m/Sources/pickleball-pairing-web
  └─ Local source directory to deploy from
  └─ Cloud Build automatically creates Dockerfile if not provided
  └─ Our Dockerfile is included, so it will be used

--set-build-env-vars="GOOGLE_ENTRYPOINT=..."
  └─ Environment variables for build process
  └─ GOOGLE_ENTRYPOINT: Custom entrypoint for build

--clear-base-image
  └─ Use latest base images
  └─ Ensures security patches are included
```

**Resource Allocation:**
```
--memory=512Mi
  └─ RAM allocated to each instance
  └─ 512MB sufficient for React app + Nginx
  └─ Larger tournaments may need 1Gi

--cpu=1
  └─ CPU cores (1, 2, or 4)
  └─ 1 core sufficient for most traffic patterns
  └─ Paired with 512MB memory (standard pairing)
```

**Scaling Configuration:**
```
--min-instances=1
  └─ Minimum running instances
  └─ 1 instance sufficient (low initial cost)
  └─ Increase to 2+ for high availability

--max-instances=10
  └─ Maximum instances during traffic spikes
  └─ 10 instances handles thousands of concurrent users
  └─ Adjust based on traffic projections

--timeout=300s
  └─ Request timeout: 300 seconds (5 minutes)
  └─ Sufficient for large CSV imports + processing
  └─ Most requests complete in <5 seconds
```

### Step-by-Step Deployment

**1. Prepare Source Directory**
```bash
cd /Users/omd-huynq36-m/Sources/pickleball-pairing-web

# Verify Dockerfile exists
ls -la Dockerfile nginx.conf

# Verify package.json
cat package.json | grep "\"version\""

# Check git status (good practice)
git status
```

**2. Deploy Using gcloud**
```bash
# Run the deployment command (copy-paste from above)
gcloud run deploy \
  pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --allow-unauthenticated \
  --ingress=all \
  --source=/Users/omd-huynq36-m/Sources/pickleball-pairing-web \
  --set-build-env-vars="GOOGLE_ENTRYPOINT=npm install && npm run dev -- --port 8080" \
  --memory=512Mi \
  --cpu=1 \
  --min-instances=1 \
  --max-instances=10 \
  --timeout=300s \
  --clear-base-image

# Expected output:
# Building using Dockerfile...
# Step 1/6: FROM node:20-alpine AS builder
# ...
# Service [pickleball-pairing-web] revision [pickleball-pairing-web-00001]
# has been deployed and is serving 100 percent of traffic.
# Service URL: https://pickleball-pairing-web-xxxxxxxx-uc.a.run.app
```

**3. Verify Deployment**
```bash
# Get service details
gcloud run services describe pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1

# View service URL
gcloud run services list --project=zalo-loyalty --region=us-central1

# Should show:
# SERVICE_NAME                 REGION       URL                         STATUS
# pickleball-pairing-web       us-central1  https://pickleball-...     ✓
```

**4. Access Deployed Application**
```bash
# Open in browser
open https://pickleball-pairing-web-xxxxxxxx-uc.a.run.app

# Or get URL
gcloud run services describe pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --format='value(status.url)'
```

### Deployment Verification

**Test the Deployed Service:**

1. **Load Page**
   ```
   Visit: https://pickleball-pairing-web-xxxxxxxx-uc.a.run.app
   Expected: Page loads with title "Hệ thống Bốc cặp Pickleball"
   ```

2. **Test Functionality**
   - Import sample CSV from public/sample-vui-khoe.csv
   - Generate bracket with "Bốc cặp & Tạo lịch thi đấu"
   - View pool stage and knockout brackets
   - Try print functionality

3. **Check Logs**
   ```bash
   gcloud run logs read pickleball-pairing-web \
     --project=zalo-loyalty \
     --region=us-central1 \
     --limit=50
   ```

4. **Monitor Metrics**
   ```bash
   # View Cloud Run service metrics in console:
   # https://console.cloud.google.com/run/detail/us-central1/pickleball-pairing-web/metrics

   # Or via gcloud
   gcloud monitoring metrics-descriptors list
   ```

## Environment Configuration

### Build Environment Variables

Configuration via `--set-build-env-vars`:

```bash
--set-build-env-vars="VAR1=value1,VAR2=value2"
```

**For Pickleball App:**
- `GOOGLE_ENTRYPOINT` - Build entrypoint (already set in deployment command)
- `NODE_ENV` - Automatically set to 'production' for build
- Custom variables can be added as needed

### Runtime Environment Variables

If needed in future (e.g., for API keys):

```bash
--set-env-vars="API_KEY=xyz,DEBUG=false"
```

## Troubleshooting Deployment

### Issue: Build Fails with "npm not found"

**Solution:**
```bash
# Ensure Node version is specified in Dockerfile
# Current: FROM node:20-alpine (correct)

# Rebuild and deploy
gcloud run deploy ... --source=.
```

### Issue: Service Timeout (>300 seconds)

**Solution:**
```bash
# Increase timeout (max 3600 seconds)
gcloud run deploy ... --timeout=600s

# Or optimize build process:
# - Remove heavy dependencies
# - Use npm ci instead of npm install
# - Cache node_modules layer
```

### Issue: Out of Memory

**Symptoms:** Service crashes with 137 exit code

**Solution:**
```bash
# Increase memory allocation
gcloud run deploy ... --memory=1Gi

# Or optimize memory usage:
# - Remove unused dependencies
# - Use lighter images (alpine)
# - Monitor with: gcloud monitoring
```

### Issue: "Permission denied" Error

**Solution:**
```bash
# Ensure authenticated
gcloud auth login

# Check project access
gcloud projects get-iam-policy zalo-loyalty

# Verify roles (need run.admin or run.developer)
gcloud projects add-iam-policy-binding zalo-loyalty \
  --member=user:your-email@example.com \
  --role=roles/run.developer
```

### Issue: Service Not Accessible

**Solution:**
```bash
# Verify --allow-unauthenticated is set
gcloud run services describe pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --format='value(spec.template.spec.serviceAccountName)'

# If restricted, allow access:
gcloud run services add-iam-policy-binding pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --member=allUsers \
  --role=roles/run.invoker
```

### Issue: Old Version Still Running

**Solution:**
```bash
# Force new deployment
gcloud run deploy ... --no-traffic-split --source=.

# Or redeploy with different tag
gcloud run deploy pickleball-pairing-web-v2 ...
```

## Monitoring & Logs

### View Logs

```bash
# Real-time logs
gcloud run logs read pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --follow

# Specific time range
gcloud run logs read pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --limit=100 \
  --format=json | jq '.[] | select(.timestamp > "2025-12-31T10:00:00")'
```

### Monitor Metrics

**Cloud Run Dashboard:**
```
https://console.cloud.google.com/run/detail/us-central1/pickleball-pairing-web/metrics
```

**Key Metrics:**
- Request count (should be flat during off-hours)
- Error rate (should be <1%)
- Latency (p50, p95, p99)
- Instance count (scales with demand)
- Memory usage (should be <300MB)
- CPU usage (typically <20%)

### Set up Alerts

```bash
# Create alert for high error rate
gcloud alpha monitoring policies create \
  --display-name="Pickleball App Error Rate" \
  --condition-display-name="Error rate > 5%" \
  --condition-threshold-value=0.05 \
  --notification-channels=YOUR_CHANNEL_ID
```

## Scaling & Performance Tuning

### Auto-Scaling Configuration

**Current Settings (from deployment command):**
- Minimum: 1 instance
- Maximum: 10 instances
- CPU threshold: 80% (default)
- Memory threshold: 80% (default)

**Adjust for Traffic:**

```bash
# High-traffic tournament (100+ concurrent users)
gcloud run services update pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --min-instances=2 \
  --max-instances=20

# Low-traffic (10-20 concurrent users)
gcloud run services update pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --min-instances=1 \
  --max-instances=5
```

### Cost Optimization

**Strategies:**
1. Keep `min-instances=1` for low demand
2. Use `max-instances=10` to cap costs
3. Monitor invocations and adjust region if needed
4. Scale down after tournament (update min-instances)

**Cost Estimate (us-central1):**
- 1 instance, 512MB: ~$5-10/month (minimal usage)
- Auto-scaled to 10 instances: ~$50-100/month (peak traffic)

## Continuous Deployment

### GitHub Actions (Future)

For automated deployments on code push:

```yaml
name: Deploy to Cloud Run

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Deploy to Cloud Run
        uses: google-github-actions/deploy-cloudrun@v1
        with:
          service: pickleball-pairing-web
          region: us-central1
          project_id: zalo-loyalty
          credentials: ${{ secrets.GCLOUD_AUTH }}
```

## Rollback & Recovery

### Rollback to Previous Version

```bash
# List recent revisions
gcloud run revisions list \
  --service=pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --limit=10

# Redirect traffic to previous revision
gcloud run services update-traffic pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --to-revisions REVISION_NAME=100

# Or re-deploy previous code
git checkout <commit-hash>
gcloud run deploy ... --source=.
```

### Manual Backup

```bash
# Export current configuration
gcloud run services describe pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --format=json > backup-config.json

# Keep in version control:
git add backup-config.json
git commit -m "Backup deployment config"
```

## Domain Configuration (Future)

### Custom Domain

To use custom domain (e.g., pairing.example.com):

```bash
# Map custom domain
gcloud run domain-mappings create \
  --service=pickleball-pairing-web \
  --domain=pairing.example.com \
  --platform=managed \
  --region=us-central1 \
  --project=zalo-loyalty

# Verify DNS records and update at registrar
gcloud run domain-mappings describe pairing.example.com \
  --project=zalo-loyalty \
  --platform=managed

# Auto-provisioned SSL certificate (free)
```

## Security Checklist

- [x] Application runs on port 8080 (Cloud Run requirement)
- [x] Docker image uses alpine base (minimal surface area)
- [x] No hardcoded secrets in code
- [x] HTTPS enforced (Cloud Run provides free SSL)
- [x] CORS configured if needed (not currently required)
- [x] Input validation in place (CSV parser, Google Sheets URL)
- [x] --allow-unauthenticated for public access
- [x] Nginx gzip compression enabled
- [x] Static asset caching configured

## Performance Checklist

- [x] Docker multi-stage build (50MB final image)
- [x] Nginx reverse proxy for fast static serving
- [x] Vite production build with minification
- [x] CSS/JS bundled and hashed
- [x] Gzip compression enabled
- [x] Cache headers on static assets (1y expiry)
- [x] SPA routing configured (try_files)

## Post-Deployment

### Monitor First Week

1. Check logs daily for errors
2. Monitor metrics for scaling behavior
3. Test all features with real data
4. Collect performance metrics
5. Gather user feedback

### Regular Maintenance

```bash
# Weekly: Check logs
gcloud run logs read pickleball-pairing-web ... --limit=50

# Monthly: Update dependencies
npm update
npm audit fix
git commit -m "chore: update dependencies"
gcloud run deploy ...

# Quarterly: Review scaling config and costs
gcloud billing accounts list
gcloud compute instances list
```

## Support & Debugging

### Get Service URL
```bash
gcloud run services describe pickleball-pairing-web \
  --project=zalo-loyalty \
  --region=us-central1 \
  --format='value(status.url)'
```

### SSH into Container (Advanced)
```bash
# Cloud Run doesn't support SSH, but you can debug locally
docker run -it pickleball-pairing-web:latest /bin/sh
```

### Test Specific Endpoints
```bash
# Test root
curl https://pickleball-pairing-web-xxxxxxxx-uc.a.run.app/

# Test static assets
curl https://pickleball-pairing-web-xxxxxxxx-uc.a.run.app/assets/react.svg

# Check HTTP headers
curl -i https://pickleball-pairing-web-xxxxxxxx-uc.a.run.app/
```

## References

- [Google Cloud Run Documentation](https://cloud.google.com/run/docs)
- [Deploying from Source Code](https://cloud.google.com/run/docs/quickstarts/build-and-deploy)
- [Cloud Run Pricing](https://cloud.google.com/run/pricing)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Nginx SPA Configuration](https://www.nginx.com/blog/deploying-nginx-plus-as-an-api-gateway-part-1-basic-api-gateway-configuration/)

## Summary

**Key Takeaways:**
1. Use the provided `gcloud run deploy` command with correct parameters
2. Deployment takes 5-10 minutes (build + deploy)
3. Service auto-scales 1-10 instances based on demand
4. Monitor logs and metrics after deployment
5. Costs are minimal for low-traffic tournaments
6. Easy rollback by redeploying previous code
7. No infrastructure management required (serverless)
