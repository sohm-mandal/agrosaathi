package com.agro.auth;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OtpChallengeRepository extends JpaRepository<OtpChallenge, UUID> {

    Optional<OtpChallenge> findFirstByPhoneAndConsumedFalseAndExpiresAtAfterOrderByCreatedAtDesc(
            String phone, LocalDateTime now);

    boolean existsByPhoneAndCreatedAtAfter(String phone, LocalDateTime since);

    long countByPhoneAndCreatedAtAfter(String phone, LocalDateTime since);
}
