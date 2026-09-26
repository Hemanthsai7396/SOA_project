# Dispatch Service

PS048 – On-Demand Construction Equipment Rental & Asset Dispatch System

## Specifications
1. **Java Version**: 21 (`<java.version>21</java.version>`)
2. **Maven Project**: Standard Maven Spring Boot project (`dispatch-service`)
3. **STS Import**:
   - In Spring Tools for Eclipse (STS): `File` -> `Import...` -> `Maven` -> `Existing Maven Projects`
   - Select the `dispatch-service` directory and click `Finish`
4. **Run in STS**:
   - Right-click project -> `Run As` -> `Spring Boot App` (or run `DispatchServiceApplication.java`)
5. **Port**: `8084` (configurable via `${SERVER_PORT:8084}`)
6. **PostgreSQL Database**: `dispatch_db` on `localhost:5432` (`spring.jpa.hibernate.ddl-auto=update`)
7. **Environment Variables**:
   - `POSTGRES_USER`: (default `postgres`)
   - `POSTGRES_PASSWORD`: (default `1234`)
   - `JWT_SECRET`: Shared HMAC-SHA256 signing key (min 32 bytes)
   - `JWT_EXPIRATION_MS`: Token lifetime (default `86400000`)
   - `SERVICE_CLIENT_USERNAME`: Service account user (default `admin@buildasset.local`)
   - `SERVICE_CLIENT_PASSWORD`: Service account password
8. **Eureka Startup Requirement**: Registers with Eureka Server on `http://localhost:8761/eureka/`. Discovers and communicates with `RENTAL-SERVICE`, `EQUIPMENT-SERVICE`, and `CONTRACTOR-SERVICE` via Spring Cloud LoadBalancer.
9. **Gateway Startup Requirement**: Accessible directly or through API Gateway via `http://localhost:8080/api/dispatch/**`
