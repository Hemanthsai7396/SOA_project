# BuildAsset Logistics — On-Demand Construction Equipment Rental & Asset Dispatch System

Enterprise Service-Oriented Architecture (SOA) frontend for **BuildAsset Logistics**. Built with React 18, Vite, TypeScript, Tailwind CSS, Recharts, and Leaflet/OpenStreetMap. Fully production-ready and configured for seamless deployment to **Vercel**, connecting via HTTPS to Spring Boot microservices hosted on **Render**.

---

## 1. Project Overview

BuildAsset Logistics is an enterprise platform managing heavy construction machinery fleet inventory, contractor equipment leases, job-site dispatch operations, and logistics route tracking.

The system connects contractors with heavy earthmoving, compaction, and hoisting machinery, enforcing backend state machines for reservations, asset locks, carrier dispatch, and return-to-inventory lifecycles.

---

## 2. Architecture

```text
                                 INTERNET
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │   Vercel Hosting    │
                         │ React 18 + Vite SPA │
                         └──────────┬──────────┘
                                    │ HTTPS
                                    ▼
                         ┌─────────────────────┐
                         │   Render Hosting    │
                         │ Spring Cloud Gateway│
                         └──────────┬──────────┘
                                    │
         ┌──────────────────────────┼──────────────────────────┐
         │                          │                          │
         ▼                          ▼                          ▼
┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐
│Contractor Service│       │Equipment Service │       │  Rental Service  │
│      Render      │       │      Render      │       │      Render      │
└──────────────────┘       └──────────────────┘       └────────┬─────────┘
                                                               │
                                                               ▼
                                                      ┌──────────────────┐
                                                      │ Dispatch Service │
                                                      │      Render      │
                                                      └────────┬─────────┘
                                                               │
                                                               ▼
                                                      Managed PostgreSQL
```

- **Stateless Client Routing:** The React application communicates exclusively with the public **API Gateway** via HTTPS.
- **Service Isolation:** Internal microservices discovery (`Netflix Eureka`) remains strictly behind the gateway. The browser never connects to Eureka or internal ports.
- **Zero Localhost Dependencies:** Base URLs are injected dynamically via environment variables (`VITE_API_BASE_URL`).

---

## 3. Technology Stack

- **Framework:** React 18 & TypeScript
- **Bundler:** Vite 4 (optimized chunk-splitting & lazy loading)
- **Styling:** Tailwind CSS (Enterprise industrial palette with dark mode)
- **Routing:** React Router v6 with SPA rewrite fallback
- **State & Context:** React Context API (`AuthContext`, `ThemeContext`)
- **HTTP Client:** Axios with JWT request interceptors and centralized 401/403/5xx error handlers
- **Data Visualization:** Recharts (KPI trends, spending distribution, fleet status)
- **Mapping Engine:** Leaflet & OpenStreetMap (Dispatch route visualization)
- **UI Components:** Headless UI, React Icons (io5), React Hot Toast

---

## 4. Prerequisites

- **Node.js:** v18.0.0 or higher (tested on Node v22.19.0)
- **npm:** v9.0.0 or higher (tested on npm 10.9.3)
- **Spring Boot API Gateway:** Running locally on port 8080 or deployed to Render

---

## 5. Installation

```bash
# Clone the repository
git clone https://github.com/YOUR-ORG/SOA_project.git
cd SOA_project/frontend

# Install dependencies
npm install
```

---

## 6. Environment Variables

Create `.env` in `frontend/` (a template is provided in `.env.example`):

### Local Development (`.env`)
```env
# Spring Cloud API Gateway URL
VITE_API_BASE_URL=http://localhost:8080
```

### Vercel Production Deployment
Set within the **Vercel Project Dashboard &rarr; Settings &rarr; Environment Variables**:
```env
VITE_API_BASE_URL=https://buildasset-api-gateway.onrender.com
```

> **Security Note:** Vite exposes variables prefixed with `VITE_` to client-side bundles. Never store secrets, database passwords, or private API keys in `.env`.

---

## 7. Local Development

```bash
# Start local development server
npm run dev
```

Navigate to: `http://localhost:3000` (or `http://localhost:5173`)

### Pre-Seeded Development Accounts
- **Admin:** `admin@buildasset.local` / `Admin@12345`
- **Contractor:** `contractor@apexinfra.com` / `Contractor@123`

---

## 8. Backend Integration & API Gateway

All requests route through the Spring Cloud API Gateway:

| Gateway Route | Target Service | Auth Required |
|---------------|----------------|---------------|
| `/api/contractors/login` | Contractor Service | Public |
| `/api/contractors/register` | Contractor Service | Public |
| `/api/contractors/**` | Contractor Service | `ROLE_ADMIN` or Owner |
| `GET /api/equipment/**` | Equipment Service | Authenticated (`CONTRACTOR` / `ADMIN`) |
| `POST/PUT/PATCH/DELETE /api/equipment/**` | Equipment Service | `ROLE_ADMIN` |
| `POST /api/rentals` | Rental Service | Authenticated (`CONTRACTOR` / `ADMIN`) |
| `PUT /api/rentals/*/status` | Rental Service | `ROLE_ADMIN` |
| `POST /api/dispatch` | Dispatch Service | Authenticated (Must own `ACTIVE` rental) |
| `PUT /api/dispatch/*/status` | Dispatch Service | `ROLE_ADMIN` |

---

## 9. Authentication & Token Handling

- Stateless JWT authentication returned on `POST /api/contractors/login`.
- Tokens are automatically attached by the Axios request interceptor:
  ```http
  Authorization: Bearer <JWT>
  ```
- Claims extracted by frontend:
  - `sub`: User email
  - `contractorId`: Contractor numeric ID for resource ownership
  - `role`: `ADMIN` or `CONTRACTOR`
- Response Interceptor:
  - `401 Unauthorized` &rarr; Clears local storage and redirects to `/login`.
  - `403 Forbidden` &rarr; Emits permission denied notification.
  - `502 / 503 / 504` &rarr; Displays clean service temporarily unavailable banner.

---

## 10. Vercel Deployment

1. Push code to GitHub repository.
2. In Vercel, click **Add New Project** &rarr; Select repository.
3. Set **Framework Preset**: `Vite`.
4. Set **Root Directory**: `frontend`.
5. Set **Build Command**: `npm run build`.
6. Set **Output Directory**: `dist`.
7. Add Environment Variable:
   - `VITE_API_BASE_URL` = `https://YOUR-RENDER-GATEWAY.onrender.com`
8. Deploy.

### SPA Fallback (`vercel.json`)
Client-side routing across `/dashboard`, `/equipment`, `/rentals`, and `/dispatch` is handled by `frontend/vercel.json`:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

---

## 11. Render Backend Deployment

Deploy backend services to Render:
1. `api-gateway` (Web Service, exposes public HTTPS URL).
2. `eureka-server` (Internal Private Service).
3. `contractor-service`, `equipment-service`, `rental-service`, `dispatch-service` (Private Services).
4. `PostgreSQL` (Render Managed Database).

---

## 12. CORS Configuration

In `api-gateway/src/main/resources/application.properties` (or Render Environment Variable):
```properties
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-origins[0]=http://localhost:3000
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-origins[1]=http://localhost:5173
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowed-origins[2]=https://YOUR-PROJECT.vercel.app
spring.cloud.gateway.globalcors.cors-configurations.[/**].allow-credentials=true
```

---

## 13. Production Troubleshooting

| Issue | Root Cause | Solution |
|-------|------------|----------|
| Network Error / 503 on login | Render free tier spin-down | Allow 30–50s for API Gateway spin-up; check Render logs |
| 401 Unauthorized loops | Expired JWT | Log out and sign in with valid credentials |
| 403 on Dispatch creation | Rental not ACTIVE | Admin must transition rental from REQUESTED &rarr; CONFIRMED &rarr; ACTIVE |
| 404 on page refresh on Vercel | Missing SPA rewrite | Verify `frontend/vercel.json` exists with `/(.*)` rewrites |

---

## 14. Known Backend Limitations (Documented Per Contract)

1. **Hardware IoT GPS Tracking:** Real-time satellite GPS telemetry streaming is not integrated in current backend. MapView renders route between origin yard and destination site.
2. **Dedicated Maintenance Microservice:** Maintenance tracking is handled via `MAINTENANCE` status on `Equipment`.
3. **Payment Gateway Integration:** Rentals calculate billing totals, but no credit card/payment gateway service is implemented.
4. **Self-Service Password Reset:** Password updates are managed by administrators via contractor profile update APIs.
