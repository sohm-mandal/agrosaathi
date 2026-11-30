package com.agro.auth;

import com.agro.shared.api.ApiError;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(basePackageClasses = AuthController.class)
public class AuthExceptionHandler {

    @ExceptionHandler(InvalidPhoneException.class)
    public ResponseEntity<ApiError> invalidPhone(InvalidPhoneException e) {
        return respond(HttpStatus.BAD_REQUEST, "invalid_phone", e);
    }

    @ExceptionHandler(InvalidCodeException.class)
    public ResponseEntity<ApiError> invalidCode(InvalidCodeException e) {
        return respond(HttpStatus.BAD_REQUEST, "invalid_code", e);
    }

    @ExceptionHandler(TooManyRequestsException.class)
    public ResponseEntity<ApiError> tooManyRequests(TooManyRequestsException e) {
        return respond(HttpStatus.TOO_MANY_REQUESTS, "too_many_requests", e);
    }

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ApiError> unauthorized(UnauthorizedException e) {
        return respond(HttpStatus.UNAUTHORIZED, "unauthorized", e);
    }

    private static ResponseEntity<ApiError> respond(HttpStatus status, String code, RuntimeException e) {
        return ResponseEntity.status(status).body(new ApiError(code, e.getMessage()));
    }
}
