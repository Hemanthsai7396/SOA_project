# BuildAsset Logistics — Production Cloud Deployment Guide

This guide provides step-by-step instructions for deploying the **BuildAsset Logistics** platform to production:
- **Frontend SPA:** Deployed on **Vercel**
- **Backend Microservices:** Deployed on **Render** (via Spring Cloud API Gateway)
- **Database:** Managed Cloud **PostgreSQL**

---

## Architecture Topology

```text
                  USERS
                    │
                    ▼
           ┌────────────────┐
           │ Vercel Hosting │
           │   React SPA    │
           └───────┬────────┘
                   │
                   │ HTTPS
                   ▼
           ┌────────────────┐
           │ Render Hosting │
           │  API Gateway   │
           └───────┬────────┘
                   │
         ┌─────────┼─────────┐
         │         │         │
         ▼         ▼         ▼
    Contractor Equipment   Rental
     Service    Service    Service
         │         │         │
         └─────────┼─────────┘
                   │
                   ▼
               Dispatch
               Service
                   │
                   ▼
          Managed PostgreSQL
```

---

## Step 1: Push Repository to GitHub

Ensure all frontend code, configuration, and build assets are committed:

```bash
git add .
git commit -m "feat: complete production-ready BuildAsset frontend for Vercel deployment"
git push origin main
```

---

## Step 2: Create Vercel Project

1. Log in to [vercel.com](https://vercel.com).
2. Click **Add New...** &rarr; **Project**.
3. Select your GitHub repository (`SOA_project`).

---

## Step 3: Configure Vercel Build Settings

Set the project root directory and build options:

- **Framework Preset:** `Vite`
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

---

## Step 4: Configure Vercel Environment Variables

In the **Environment Variables** panel in Vercel, add:

| Key | Value | Description |
|-----|-------|-------------|
| `VITE_API_BASE_URL` | `https://YOUR-API-GATEWAY.onrender.com` | Public HTTPS endpoint of your Render API Gateway |

> **Important:** Do NOT commit your production `.env` file to source control. Vercel automatically injects `VITE_API_BASE_URL` into client bundles at build time.

---

## Step 5: Deploy Frontend to Vercel

1. Click **Deploy**.
2. Verify that the build completes with code `0`.
3. Check the assigned Vercel URL (e.g., `https://buildasset-logistics.vercel.app`).
4. Note this production URL for the CORS configuration in Step 8.

---

## Step 6: Deploy Backend Microservices to Render

In your Render dashboard:

1. **Create Managed PostgreSQL Database:**
   - Name: `buildasset-db`
   - Plan: Free or Starter
   - Copy the internal database connection string and credentials.

2. **Deploy Eureka Service Discovery (Optional / Private Service):**
   - Type: Background Worker or Private Service
   - Service Name: `eureka-server`
   - Port: `8761`

3. **Deploy Core Microservices (Private Services):**
   - `contractor-service` (Port: `8081`)
   - `equipment-service` (Port: `8082`)
   - `rental-service` (Port: `8083`)
   - `dispatch-service` (Port: `8084`)

4. **Deploy Spring Cloud API Gateway (Public Web Service):**
   - Type: Web Service (Publicly accessible via HTTPS)
   - Service Name: `buildasset-api-gateway`
   - Build Command: `mvn clean package -DskipTests`
   - Start Command: `java -jar target/api-gateway-0.0.1-SNAPSHOT.jar`

---

## Step 7: Configure Render Environment Variables

### In API Gateway:
```env
SERVER_PORT=8080
EUREKA_CLIENT_SERVICEURL_DEFAULTZONE=http://eureka-server:8761/eureka/
ALLOWED_ORIGIN_VERCEL=https://buildasset-logistics.vercel.app
```

### In Microservices:
```env
SPRING_DATASOURCE_URL=jdbc:postgresql://<RENDER_PG_HOST>:5432/<DB_NAME>
SPRING_DATASOURCE_USERNAME=<DB_USER>
SPRING_DATASOURCE_PASSWORD=<DB_PASSWORD>
JWT_SECRET=BuildAssetLogisticsSuperSecretKeyWithAtLeast32BytesLengthForHS256Security12345
SERVICE_CLIENT_USERNAME=admin@buildasset.local
SERVICE_CLIENT_PASSWORD=Admin@12345
```

---

## Step 8: Configure CORS for Production

Ensure `api-gateway` allows traffic from your production Vercel domain. In `api-gateway/src/main/resources/application.properties`:

```properties
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-origins[0]=http://localhost:3000
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-origins[1]=http://localhost:5173
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-origins[2]=https://buildasset-logistics.vercel.app
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-methods[0]=GET
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-methods[1]=POST
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-methods[2]=PUT
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-methods[3]=DELETE
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-methods[4]=OPTIONS
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-headers[0]=Authorization
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-headers[1]=Content-Type
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-headers[2]=Accept
spring.cloud.gateway.globalcors.cors-configurations.[/**].allow-credentials=true
spring.cloud.gateway.globalcors.cors-configurations.[/**].max-age=3600
```

---

## Step 9: Test the API Gateway

Verify the gateway is live and routing properly before testing the frontend:

```bash
# Health check / Login probe
curl -X POST https://YOUR-API-GATEWAY.onrender.com/api/contractors/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@buildasset.local","password":"Admin@12345"}'
```

Expected response: `200 OK` with JSON `{ "token": "...", "tokenType": "Bearer", ... }`.

---

## Step 10: Test the Vercel Frontend

1. Open your Vercel deployment URL: `https://YOUR-PROJECT.vercel.app`
2. **Landing Page:** Confirm hero, statistics, architecture diagram, and links load without console errors.
3. **Login:** Sign in using demo contractor or admin credentials. Verify JWT token is saved to localStorage.
4. **Fleet Catalog (`/equipment`):** Verify machinery list, search bar, and status filtering.
5. **Rental Booking (`/rentals/new`):** Book a machine and verify rental is created with status `REQUESTED`.
6. **Dispatch Tracking (`/dispatch`):** Check route lines and waypoint markers on Leaflet OpenStreetMap.
7. **Refresh Test:** Refresh any deep route (e.g. `/rentals/calendar`) and verify `vercel.json` rewrite prevents 404s.
