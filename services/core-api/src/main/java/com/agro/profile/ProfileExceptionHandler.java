package com.agro.profile;

import com.agro.shared.api.ApiError;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ProfileExceptionHandler {

    @ExceptionHandler(InvalidDateOfBirthException.class)
    public ResponseEntity<ApiError> invalidDateOfBirth(InvalidDateOfBirthException e) {
        return ResponseEntity.badRequest().body(new ApiError("invalid_date", e.getMessage()));
    }
}
