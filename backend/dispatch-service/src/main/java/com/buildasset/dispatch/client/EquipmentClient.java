package com.buildasset.dispatch.client;

import com.buildasset.dispatch.exception.EquipmentNotFoundException;
import com.buildasset.dispatch.exception.EquipmentServiceException;
import com.buildasset.dispatch.exception.EquipmentNotAvailableException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.util.function.Supplier;

/**
 * Load-balanced REST client for EQUIPMENT-SERVICE (URI: http://EQUIPMENT-SERVICE
 * resolved via Eureka). Attaches a cached service JWT and converts remote
 * errors into Dispatch Service exceptions.
 */
@Component
public class EquipmentClient {

    private final RestClient equipmentRestClient;
    private final ServiceTokenProvider tokenProvider;

    public EquipmentClient(RestClient equipmentRestClient, ServiceTokenProvider tokenProvider) {
        this.equipmentRestClient = equipmentRestClient;
        this.tokenProvider = tokenProvider;
    }

    public EquipmentView getEquipment(Long equipmentId) {
        return execute(() -> equipmentRestClient.get()
                .uri("/api/equipment/{id}", equipmentId)
                .header("Authorization", "Bearer " + tokenProvider.getToken())
                .retrieve()
                .body(EquipmentView.class));
    }

    public void updateStatus(Long equipmentId, String status) {
        execute(() -> {
            ResponseEntity<Void> response = equipmentRestClient.patch()
                    .uri("/api/equipment/{id}/status", equipmentId)
                    .header("Authorization", "Bearer " + tokenProvider.getToken())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new EquipmentStatusPatch(status))
                    .retrieve()
                    .toBodilessEntity();
            return response;
        });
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
                    throw new EquipmentServiceException("Equipment Service is unavailable", retryEx);
                }
            }
            throw mapResponse(ex);
        } catch (ResourceAccessException ex) {
            throw new EquipmentServiceException("Equipment Service is unavailable", ex);
        }
    }

    private RuntimeException mapResponse(RestClientResponseException ex) {
        HttpStatus code = (HttpStatus) ex.getStatusCode();
        return switch (code) {
            case NOT_FOUND -> new EquipmentNotFoundException("Equipment not found");
            case CONFLICT -> new EquipmentNotAvailableException(
                    "Equipment Service rejected the update: the equipment state does not allow this transition");
            case UNAUTHORIZED, FORBIDDEN -> new EquipmentServiceException(
                    "Equipment Service rejected the service credentials (" + code.value() + ")");
            default -> code.is5xxServerError()
                    ? new EquipmentServiceException("Equipment Service error: " + code.value())
                    : new EquipmentServiceException("Unexpected Equipment Service response: " + code.value());
        };
    }
}