# API Gateway

PS048 – On-Demand Construction Equipment Rental & Asset Dispatch System

## Specifications
1. **Java Version**: 21 (`<java.version>21</java.version>`)
2. **Maven Project**: Standard Maven Spring Boot project (`api-gateway`)
3. **STS Import**:
   - In Spring Tools for Eclipse (STS): `File` -> `Import...` -> `Maven` -> `Existing Maven Projects`
   - Select the `api-gateway` directory and click `Finish`
4. **Run in STS**:
   - Right-click project -> `Run As` -> `Spring Boot App` (or run `ApiGatewayApplication.java`)
5. **Port**: `8080` (configurable via `${SERVER_PORT:8080}`)
6. **PostgreSQL Database**: None (stateless reactive gateway)
7. **Environment Variables**:
   - `SERVER_PORT`: Port to listen on (default `8080`)
8. **Eureka Startup Requirement**: Eureka Server must be running on `http://localhost:8761/eureka/`
9. **Gateway Startup Requirement**: Routes external traffic to discovery services:
   - `/api/contractors/**` -> `lb://contractor-service`
   - `/api/equipment/**` -> `lb://equipment-service`
   - `/api/rentals/**` -> `lb://rental-service`
   - `/api/dispatch/**` -> `lb://dispatch-service`
