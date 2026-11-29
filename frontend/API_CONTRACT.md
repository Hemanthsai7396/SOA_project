# BuildAsset Logistics — Backend REST API Contract & Specification

This document details the exact REST API contract of the BuildAsset Logistics microservices architecture, as implemented in the Spring Boot backend (`contractor-service`, `equipment-service`, `rental-service`, `dispatch-service`, routed through `api-gateway`).

---

## 1. Architecture & Gateway Routing

All frontend requests in production and local development route strictly through the **API Gateway**:
- **Local Dev URL:** `http://localhost:8080`
- **Render Production URL:** Configured via `VITE_API_BASE_URL` (e.g., `https://buildasset-api-gateway.onrender.com`)

| Gateway Route Prefix | Target Microservice | Internal Discovery ID |
|----------------------|---------------------|-----------------------|
| `/api/contractors/**` | Contractor Service | `lb://contractor-service` |
| `/api/equipment/**`   | Equipment Service  | `lb://equipment-service`  |
| `/api/rentals/**`     | Rental Service     | `lb://rental-service`     |
| `/api/dispatch/**`    | Dispatch Service   | `lb://dispatch-service`   |

> **Note on Eureka:** Service discovery is internal to the backend. The frontend never communicates with Eureka (`http://localhost:8761`).

---

## 2. Authentication & Authorization Standard

- **Mechanism:** Stateless JSON Web Token (JWT) in `Authorization: Bearer <token>` header.
- **Roles:**
  - `ADMIN`: Full read/write management across all contractors, equipment, rentals, and dispatches.
  - `CONTRACTOR`: Read/write access limited to own profile, browsable equipment, own rental bookings, and own dispatches.
- **JWT Claims:**
  - `sub`: Contractor/Admin email
  - `contractorId`: Contractor numeric ID (used by services for ownership validation)
  - `role`: `ADMIN` or `CONTRACTOR`
  - `iat`, `exp`: Issued-at and expiry timestamps (default 24h)

---

## 3. Contractor Service (`/api/contractors`)

### 3.1 Register Contractor
- **Endpoint:** `POST /api/contractors/register`
- **Auth:** Public (`permitAll`)
- **Request Body (`ContractorRegistrationRequest`):**
  ```json
  {
    "firstName": "string (required)",
    "lastName": "string (required)",
    "email": "string (required, valid email)",
    "password": "string (required, 8-72 chars)",
    "phone": "string (optional, valid phone pattern)",
    "companyName": "string (required)",
    "address": "string (optional)"
  }
  ```
- **Response (`201 Created` - `ContractorResponse`):**
  ```json
  {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "+1-555-0199",
    "companyName": "Apex Infra Ltd",
    "address": "123 Industrial Way, Sector 4",
    "role": "CONTRACTOR",
    "createdAt": "2026-10-03T04:00:00Z"
  }
  ```
- **Errors:** `400 Bad Request` (validation errors), `409 Conflict` (duplicate email).

---

### 3.2 Login
- **Endpoint:** `POST /api/contractors/login`
- **Auth:** Public (`permitAll`)
- **Request Body (`ContractorLoginRequest`):**
  ```json
  {
    "email": "string (required)",
    "password": "string (required)"
  }
  ```
- **Response (`200 OK` - `LoginResponse`):**
  ```json
  {
    "token": "eyJhbGciOi...",
    "tokenType": "Bearer",
    "contractorId": 1,
    "email": "john.doe@example.com",
    "role": "CONTRACTOR"
  }
  ```
- **Errors:** `401 Unauthorized` / `InvalidCredentialsException` ("Invalid email or password").

---

### 3.3 Get All Contractors
- **Endpoint:** `GET /api/contractors`
- **Auth:** `ROLE_ADMIN`
- **Response (`200 OK`):** `ContractorResponse[]`
- **Errors:** `401 Unauthorized`, `403 Forbidden`.

---

### 3.4 Get Contractor by ID
- **Endpoint:** `GET /api/contractors/{id}`
- **Auth:** `ROLE_ADMIN` or owner (`contractorId` in JWT must match `{id}`)
- **Response (`200 OK`):** `ContractorResponse`
- **Errors:** `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.

---

### 3.5 Update Contractor
- **Endpoint:** `PUT /api/contractors/{id}`
- **Auth:** `ROLE_ADMIN` or owner
- **Request Body (`ContractorUpdateRequest`):**
  ```json
  {
    "firstName": "string (required)",
    "lastName": "string (required)",
    "email": "string (required)",
    "phone": "string (optional)",
    "companyName": "string (required)",
    "address": "string (optional)",
    "password": "string (optional, 8-72 chars, omit or blank to keep existing)"
  }
  ```
- **Response (`200 OK`):** `ContractorResponse`
- **Errors:** `400 Bad Request`, `403 Forbidden`, `404 Not Found`, `409 Conflict`.

---

### 3.6 Delete Contractor
- **Endpoint:** `DELETE /api/contractors/{id}`
- **Auth:** `ROLE_ADMIN` or owner
- **Response (`200 OK`):** `{"message": "Contractor deleted successfully"}`

---

## 4. Equipment Service (`/api/equipment`)

### 4.1 List All Equipment
- **Endpoint:** `GET /api/equipment`
- **Auth:** Authenticated (`ADMIN` or `CONTRACTOR`)
- **Response (`200 OK` - `EquipmentResponse[]`):**
  ```json
  [
    {
      "id": 1,
      "equipmentCode": "EQ-CAT-320",
      "name": "CAT 320 Hydraulic Excavator",
      "description": "20-ton hydraulic excavator for heavy earthmoving",
      "category": "Excavators",
      "brand": "Caterpillar",
      "model": "320D",
      "dailyRate": 12500.00,
      "status": "AVAILABLE",
      "location": "North Hub Yard, Zone 1",
      "createdAt": "2026-10-01T10:00:00Z",
      "updatedAt": "2026-10-01T10:00:00Z"
    }
  ]
  ```

---

### 4.2 List Available Equipment
- **Endpoint:** `GET /api/equipment/available`
- **Auth:** Authenticated (`ADMIN` or `CONTRACTOR`)
- **Response (`200 OK`):** `EquipmentResponse[]` (filtered by `status = AVAILABLE`)

---

### 4.3 List Equipment by Category
- **Endpoint:** `GET /api/equipment/category/{category}`
- **Auth:** Authenticated (`ADMIN` or `CONTRACTOR`)
- **Response (`200 OK`):** `EquipmentResponse[]`

---

### 4.4 Get Equipment by ID
- **Endpoint:** `GET /api/equipment/{id}`
- **Auth:** Authenticated (`ADMIN` or `CONTRACTOR`)
- **Response (`200 OK`):** `EquipmentResponse`
- **Errors:** `404 Not Found`.

---

### 4.5 Create Equipment
- **Endpoint:** `POST /api/equipment`
- **Auth:** `ROLE_ADMIN`
- **Request Body (`EquipmentCreateRequest`):**
  ```json
  {
    "equipmentCode": "string (required)",
    "name": "string (required)",
    "description": "string (optional)",
    "category": "string (required)",
    "brand": "string (optional)",
    "model": "string (optional)",
    "dailyRate": 12500.00,
    "location": "string (required)"
  }
  ```
  *(Status automatically starts as `AVAILABLE`)*
- **Response (`201 Created`):** `EquipmentResponse`
- **Errors:** `400 Bad Request`, `403 Forbidden`, `409 Conflict` (duplicate equipmentCode).

---

### 4.6 Update Equipment
- **Endpoint:** `PUT /api/equipment/{id}`
- **Auth:** `ROLE_ADMIN`
- **Request Body (`EquipmentUpdateRequest`):**
  ```json
  {
    "equipmentCode": "string (required)",
    "name": "string (required)",
    "description": "string (optional)",
    "category": "string (required)",
    "brand": "string (optional)",
    "model": "string (optional)",
    "dailyRate": 12500.00,
    "location": "string (required)"
  }
  ```
- **Response (`200 OK`):** `EquipmentResponse`
- **Errors:** `400 Bad Request`, `403 Forbidden`, `404 Not Found`.

---

### 4.7 Update Equipment Status
- **Endpoint:** `PATCH /api/equipment/{id}/status`
- **Auth:** `ROLE_ADMIN`
- **Request Body (`EquipmentStatusUpdateRequest`):**
  ```json
  {
    "status": "AVAILABLE" // AVAILABLE | RENTED | DISPATCHED | MAINTENANCE | UNAVAILABLE
  }
  ```
- **Response (`200 OK`):** `EquipmentResponse`

---

### 4.8 Delete Equipment
- **Endpoint:** `DELETE /api/equipment/{id}`
- **Auth:** `ROLE_ADMIN`
- **Response (`200 OK`):** `{"message": "Equipment deleted successfully"}`

---

## 5. Rental Service (`/api/rentals`)

### 5.1 Create Rental Booking
- **Endpoint:** `POST /api/rentals`
- **Auth:** Authenticated (`CONTRACTOR` for own `contractorId`, or `ADMIN`)
- **Request Body (`RentalCreateRequest`):**
  ```json
  {
    "contractorId": 1,
    "equipmentId": 2,
    "startDate": "2026-10-10",
    "endDate": "2026-10-15"
  }
  ```
- **Preconditions & Orchestration:**
  1. Validates `endDate >= startDate`.
  2. Calls Equipment Service via internal load-balanced REST.
  3. Verifies equipment exists and `status == AVAILABLE`.
  4. Calculates `durationDays = (endDate - startDate) + 1`.
  5. Computes `totalAmount = dailyRate * durationDays`.
  6. Sets initial status to `REQUESTED`.
  7. Updates equipment status to `RENTED` in Equipment Service.
- **Response (`201 Created` - `RentalResponse`):**
  ```json
  {
    "id": 1,
    "rentalNumber": "RNT-20261003-0001",
    "contractorId": 1,
    "equipmentId": 2,
    "startDate": "2026-10-10",
    "endDate": "2026-10-15",
    "durationDays": 6,
    "dailyRate": 12500.00,
    "totalAmount": 75000.00,
    "status": "REQUESTED",
    "createdAt": "2026-10-03T04:15:00Z",
    "updatedAt": "2026-10-03T04:15:00Z"
  }
  ```
- **Errors:** `400 Bad Request` (invalid dates), `403 Forbidden` (not own account), `404 Not Found` (equipment not found), `409 Conflict` (equipment not available), `503 Service Unavailable` (equipment-service unreachable).

---

### 5.2 Get Rentals
- **Endpoint:** `GET /api/rentals`
- **Auth:** Authenticated.
  - If `ADMIN`: returns **all rentals** across all contractors.
  - If `CONTRACTOR`: returns **only the authenticated contractor's rentals**.
- **Response (`200 OK`):** `RentalResponse[]`

---

### 5.3 Get Rental by ID
- **Endpoint:** `GET /api/rentals/{id}`
- **Auth:** `ROLE_ADMIN` or owner (`contractorId` match)
- **Response (`200 OK`):** `RentalResponse`
- **Errors:** `403 Forbidden`, `404 Not Found`.

---

### 5.4 Get Rentals by Contractor
- **Endpoint:** `GET /api/rentals/contractor/{contractorId}`
- **Auth:** `ROLE_ADMIN` or owner
- **Response (`200 OK`):** `RentalResponse[]`

---

### 5.5 Update Rental Status
- **Endpoint:** `PUT /api/rentals/{id}/status`
- **Auth:** `ROLE_ADMIN`
- **Request Body (`RentalUpdateStatusRequest`):**
  ```json
  {
    "status": "CONFIRMED" // REQUESTED | CONFIRMED | ACTIVE | COMPLETED | CANCELLED
  }
  ```
- **Enforced State Machine Transitions:**
  - `REQUESTED` -> `CONFIRMED`, `CANCELLED`
  - `CONFIRMED` -> `ACTIVE`, `CANCELLED`
  - `ACTIVE` -> `COMPLETED`
  - `COMPLETED` -> (terminal)
  - `CANCELLED` -> (terminal)
  *(When transitioned to `COMPLETED` or `CANCELLED`, backend automatically sets equipment status back to `AVAILABLE`)*
- **Response (`200 OK`):** `RentalResponse`

---

## 6. Dispatch Service (`/api/dispatch`)

### 6.1 Create Dispatch Request
- **Endpoint:** `POST /api/dispatch`
- **Auth:** Authenticated (`CONTRACTOR` for own rental, or `ADMIN`)
- **Request Body (`DispatchCreateRequest`):**
  ```json
  {
    "rentalId": 1,
    "pickupLocation": "Main Yard Alpha, Bay 3",
    "deliveryLocation": "Metro Expressway Site C, Gate 2",
    "dispatchDate": "2026-10-10",
    "estimatedArrival": "2026-10-10T14:30:00",
    "notes": "Escort vehicle required for oversize load"
  }
  ```
- **Preconditions & Orchestration:**
  1. Validates `rentalId` with Rental Service.
  2. Checks that rental `status == ACTIVE`.
  3. Verifies contractor ownership (`contractorId` in rental matches caller).
  4. Verifies equipment `status == RENTED`.
  5. Sets initial status to `CREATED`.
- **Response (`201 Created` - `DispatchResponse`):**
  ```json
  {
    "id": 1,
    "dispatchNumber": "DSP-20261003-0001",
    "rentalId": 1,
    "equipmentId": 2,
    "contractorId": 1,
    "pickupLocation": "Main Yard Alpha, Bay 3",
    "deliveryLocation": "Metro Expressway Site C, Gate 2",
    "dispatchDate": "2026-10-10",
    "estimatedArrival": "2026-10-10T14:30:00",
    "status": "CREATED",
    "notes": "Escort vehicle required for oversize load",
    "createdAt": "2026-10-03T04:20:00Z",
    "updatedAt": "2026-10-03T04:20:00Z"
  }
  ```
- **Errors:** `400 Bad Request` (invalid dates/fields), `403 Forbidden` ("You may only create dispatches for your own rentals"), `404 Not Found` (rental not found), `409 Conflict` ("Only ACTIVE rentals can be dispatched").

---

### 6.2 Get Dispatches
- **Endpoint:** `GET /api/dispatch`
- **Auth:** Authenticated.
  - If `ADMIN`: returns all dispatches.
  - If `CONTRACTOR`: returns caller's dispatches.
- **Response (`200 OK`):** `DispatchResponse[]`

---

### 6.3 Get Dispatch by ID
- **Endpoint:** `GET /api/dispatch/{id}`
- **Auth:** `ROLE_ADMIN` or owner
- **Response (`200 OK`):** `DispatchResponse`

---

### 6.4 Get Dispatches by Rental ID
- **Endpoint:** `GET /api/dispatch/rental/{rentalId}`
- **Auth:** `ROLE_ADMIN` or owner
- **Response (`200 OK`):** `DispatchResponse[]`

---

### 6.5 Update Dispatch Status
- **Endpoint:** `PUT /api/dispatch/{id}/status`
- **Auth:** `ROLE_ADMIN`
- **Request Body (`DispatchStatusUpdateRequest`):**
  ```json
  {
    "status": "ASSIGNED" // CREATED | ASSIGNED | IN_TRANSIT | DELIVERED | CANCELLED
  }
  ```
- **Enforced State Machine Transitions:**
  - `CREATED` -> `ASSIGNED`, `CANCELLED`
  - `ASSIGNED` -> `IN_TRANSIT`, `CANCELLED`
  - `IN_TRANSIT` -> `DELIVERED`
  - `DELIVERED` -> (terminal)
  - `CANCELLED` -> (terminal)
  *(When transitioned to `IN_TRANSIT`, backend sets equipment to `DISPATCHED`. When `DELIVERED`, equipment sets back to `RENTED`)*
- **Response (`200 OK`):** `DispatchResponse`

---

## 7. Unsupported Backend Features (Documented Per Section 42 & 58)

The following capabilities are **not** present in the current Spring Boot microservices backend and are transparently flagged as unsupported in the frontend rather than fabricated:

1. **Real-time Live GPS Telemetry Stream:**
   - *Backend state:* Locations are managed as text strings (`location`, `pickupLocation`, `deliveryLocation`). No WebSocket/IoT GPS lat/lng streaming service exists.
   - *Frontend behavior:* Map renders location hubs with coordinates geocoded or default industrial yard coordinates, with clear notice: *"Live GPS tracking hardware telemetry is not integrated in current backend. Showing scheduled route origin & destination."*

2. **Dedicated Maintenance Service (`/api/maintenance`):**
   - *Backend state:* Equipment entity supports status `MAINTENANCE` via `PATCH /api/equipment/{id}/status`. No standalone maintenance logs or work order microservice exists.
   - *Frontend behavior:* The Maintenance view lists equipment currently in `MAINTENANCE` status and allows Admins to toggle maintenance status via the official `PATCH /api/equipment/{id}/status` endpoint.

3. **Payment Processing Service:**
   - *Backend state:* Rentals calculate and store `dailyRate`, `durationDays`, and `totalAmount`. There is no payment gateway integration (Stripe/Razorpay).
   - *Frontend behavior:* Total rental costs are shown clearly as backend-calculated billing totals.

4. **Self-Service Password Reset / Forgot Password:**
   - *Backend state:* No email service or password reset token endpoint exists.
   - *Frontend behavior:* `/forgot-password` provides enterprise contact instructions to reach administrator support (`admin@buildasset.local`).
