package com.buildasset.dispatch.client;

import com.buildasset.dispatch.exception.RentalNotFoundException;
import com.buildasset.dispatch.exception.RentalServiceException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.util.function.Supplier;

/**
 * Load-balanced REST client for RENTAL-SERVICE (URI: http://RENTAL-SERVICE
 * resolved via Eureka). Attaches a cached service JWT and converts remote
 * errors into Dispatch Service exceptions.
 */
@Component
public class RentalClient {

    private final RestClient rentalRestClient;
    private final ServiceTokenProvider tokenProvider;

    public RentalClient(RestClient rentalRestClient, ServiceTokenProvider tokenProvider) {
        this.rentalRestClient = rentalRestClient;
        this.tokenProvider = tokenProvider;
    }

    public RentalView getRental(Long rentalId) {
        return execute(() -> rentalRestClient.get()
                .uri("/api/rentals/{id}", rentalId)
                .header("Authorization", "Bearer " + tokenProvider.getToken())
                .retrieve()
                .body(RentalView.class));
    }

    private <T> T execute(Supplier<T> call) {
        try {
            return call.get();
        } catch (RestClientResponseException ex) {
            if (ex.getStatusCode() == HttpStatus.UNAUTHORIZED) {
                // Service token expired/invalid: re-authenticate once and retry.
                tokenProvider.invalidate();
                try {
                    return call.get();
                } catch (RestClientResponseException retryEx) {
                    throw mapResponse(retryEx);
                } catch (ResourceAccessException retryEx) {
                    throw new RentalServiceException("Rental Service is unavailable", retryEx);
                }
            }
            throw mapResponse(ex);
        } catch (ResourceAccessException ex) {
            throw new RentalServiceException("Rental Service is unavailable", ex);
        }
    }

    private RuntimeException mapResponse(RestClientResponseException ex) {
        HttpStatus code = (HttpStatus) ex.getStatusCode();
        return switch (code) {
            case NOT_FOUND -> new RentalNotFoundException("Rental not found");
            case UNAUTHORIZED, FORBIDDEN -> new RentalServiceException(
                    "Rental Service rejected the service credentials (" + code.value() + ")");
            default -> code.is5xxServerError()
                    ? new RentalServiceException("Rental Service error: " + code.value())
                    : new RentalServiceException("Unexpected Rental Service response: " + code.value());
        };
    }
}