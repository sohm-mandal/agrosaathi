package com.agro.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final Duration OTP_TTL = Duration.ofMinutes(5);
    private static final Duration RESEND_COOLDOWN = Duration.ofSeconds(30);
    private static final Duration REQUEST_WINDOW = Duration.ofHours(1);
    private static final int MAX_REQUESTS_PER_WINDOW = 5;
    private static final int MAX_VERIFY_ATTEMPTS = 5;
    private static final Duration SESSION_TTL = Duration.ofDays(30);
    private static final String BEARER_PREFIX = "Bearer ";

    private final SecureRandom random = new SecureRandom();
    private final AppUserRepository users;
    private final OtpChallengeRepository challenges;
    private final AuthSessionRepository sessions;
    private final OtpSender otpSender;
    private final Clock clock;

    public AuthService(
            AppUserRepository users,
            OtpChallengeRepository challenges,
            AuthSessionRepository sessions,
            OtpSender otpSender,
            Clock clock) {
        this.users = users;
        this.challenges = challenges;
        this.sessions = sessions;
        this.otpSender = otpSender;
        this.clock = clock;
    }

    @Transactional
    public OtpRequestResponse requestOtp(String rawPhone) {
        String phone = PhoneNumber.normalize(rawPhone);
        LocalDateTime now = LocalDateTime.now(clock);
        boolean tooSoon = challenges.existsByPhoneAndCreatedAtAfter(phone, now.minus(RESEND_COOLDOWN));
        boolean overLimit = challenges.countByPhoneAndCreatedAtAfter(phone, now.minus(REQUEST_WINDOW))
                >= MAX_REQUESTS_PER_WINDOW;
        if (tooSoon || overLimit) {
            throw new TooManyRequestsException();
        }
        String code = String.format("%06d", random.nextInt(1_000_000));
        challenges.save(new OtpChallenge(UUID.randomUUID(), phone, hashCode(phone, code), now, now.plus(OTP_TTL)));
        otpSender.send(phone, code);
        return new OtpRequestResponse((int) RESEND_COOLDOWN.toSeconds());
    }

    /** Failed attempts are persisted, so the exception must not roll the transaction back. */
    @Transactional(noRollbackFor = InvalidCodeException.class)
    public SessionResponse verifyOtp(String rawPhone, String rawCode) {
        String phone = PhoneNumber.normalize(rawPhone);
        String code = rawCode == null ? "" : rawCode.trim();
        LocalDateTime now = LocalDateTime.now(clock);

        OtpChallenge challenge = challenges
                .findFirstByPhoneAndConsumedFalseAndExpiresAtAfterOrderByCreatedAtDesc(phone, now)
                .orElseThrow(InvalidCodeException::new);
        if (challenge.getAttempts() >= MAX_VERIFY_ATTEMPTS) {
            throw new InvalidCodeException();
        }
        challenge.recordAttempt();
        if (!matches(challenge, phone, code)) {
            throw new InvalidCodeException();
        }
        challenge.markConsumed();

        AppUser user = users.findByPhone(phone)
                .orElseGet(() -> users.save(new AppUser(UUID.randomUUID(), phone, now)));
        String token = newToken();
        sessions.save(new AuthSession(UUID.randomUUID(), user, hashToken(token), now, now.plus(SESSION_TTL)));
        return new SessionResponse(token);
    }

    @Transactional(readOnly = true)
    public MeResponse currentUser(String authorization) {
        AppUser user = requireUser(authorization);
        return new MeResponse(user.getId(), user.getPhone());
    }

    /** Resolves the logged-in user from an Authorization header, or throws {@link UnauthorizedException}. */
    @Transactional(readOnly = true)
    public AppUser requireUser(String authorization) {
        return sessions
                .findByTokenHashAndExpiresAtAfter(hashToken(bearerToken(authorization)), LocalDateTime.now(clock))
                .map(AuthSession::getUser)
                .orElseThrow(UnauthorizedException::new);
    }

    /** A missing header is anonymous. A present but invalid token is rejected. */
    @Transactional(readOnly = true)
    public AppUser optionalUser(String authorization) {
        if (authorization == null || authorization.isBlank()) {
            return null;
        }
        return requireUser(authorization);
    }

    @Transactional
    public void logout(String authorization) {
        sessions.findByTokenHash(hashToken(bearerToken(authorization))).ifPresent(sessions::delete);
    }

    private boolean matches(OtpChallenge challenge, String phone, String code) {
        byte[] expected = challenge.getCodeHash().getBytes(StandardCharsets.UTF_8);
        byte[] actual = hashCode(phone, code).getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(expected, actual);
    }

    private String newToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String bearerToken(String authorization) {
        if (authorization == null || !authorization.startsWith(BEARER_PREFIX)) {
            throw new UnauthorizedException();
        }
        String token = authorization.substring(BEARER_PREFIX.length()).trim();
        if (token.isEmpty()) {
            throw new UnauthorizedException();
        }
        return token;
    }

    private static String hashCode(String phone, String code) {
        return sha256(phone + ":" + code);
    }

    private static String hashToken(String token) {
        return sha256(token);
    }

    private static String sha256(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is not available", e);
        }
    }
}
