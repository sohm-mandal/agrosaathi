package com.agro.shared.api;

import com.agro.shared.language.UnknownLanguageException;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(UnknownLanguageException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError unknownLanguage(UnknownLanguageException exception) {
        return new ApiError("unknown_language", exception.getMessage());
    }

    @ExceptionHandler({MethodArgumentNotValidException.class, HttpMessageNotReadableException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError invalidRequest(Exception exception) {
        return new ApiError("invalid_request", "The request is missing required fields");
    }
}
