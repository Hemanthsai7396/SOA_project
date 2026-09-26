package com.buildasset.rental.config;

import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Scope;
import org.springframework.web.client.RestClient;

/**
 * Load-balanced REST clients. Service names resolve through Eureka - no
 * hard-coded host URLs.
 */
@Configuration
public class RestClientConfig {

    @Bean
    @LoadBalanced
    @Scope("prototype")
    public RestClient.Builder loadBalancedRestClientBuilder() {
        return RestClient.builder();
    }

    @Bean
    public RestClient equipmentRestClient(RestClient.Builder loadBalancedRestClientBuilder) {
        return loadBalancedRestClientBuilder
                .baseUrl("http://EQUIPMENT-SERVICE")
                .build();
    }

    @Bean
    public RestClient contractorRestClient(RestClient.Builder loadBalancedRestClientBuilder) {
        return loadBalancedRestClientBuilder
                .baseUrl("http://CONTRACTOR-SERVICE")
                .build();
    }
}
