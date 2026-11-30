package com.agro.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Development-only sender: writes the code to the application log instead of sending an SMS.
 * Selected by {@code agro.auth.otp-sender=log}. A real SMS sender must be added before production.
 */
@Component
@ConditionalOnProperty(name = "agro.auth.otp-sender", havingValue = "log")
public class LoggingOtpSender implements OtpSender {

    private static final Logger log = LoggerFactory.getLogger(LoggingOtpSender.class);

    @Override
    public void send(String phone, String code) {
        log.info("DEV OTP for {}: {}", phone, code);
    }
}
