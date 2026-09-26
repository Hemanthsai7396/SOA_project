# Eureka Server (Service Discovery)

PS048 – On-Demand Construction Equipment Rental & Asset Dispatch System

## Specifications
1. **Java Version**: 21 (`<java.version>21</java.version>`)
2. **Maven Project**: Standard Maven Spring Boot project (`eureka-server`)
3. **STS Import**:
   - In Spring Tools for Eclipse (STS): `File` -> `Import...` -> `Maven` -> `Existing Maven Projects`
   - Select the `eureka-server` directory and click `Finish`
4. **Run in STS**:
   - Right-click project -> `Run As` -> `Spring Boot App` (or run `EurekaServerApplication.java`)
5. **Port**: `8761`
6. **PostgreSQL Database**: None (in-memory discovery registry)
7. **Environment Variables**: None required for local development
8. **Eureka Startup Requirement**: Must be started **FIRST** before all other services
9. **Gateway Startup Requirement**: `api-gateway` and business microservices register with Eureka after it is up
