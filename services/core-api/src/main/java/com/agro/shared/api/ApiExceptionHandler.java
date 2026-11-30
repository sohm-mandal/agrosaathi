package com.agro.shared.api;

import com.agro.shared.language.UnknownLanguageException;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(UnknownLanguageException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError unknownLanguage(UnknownLanguageException exception) {
        return new ApiError("unknown_language", exception.getMessage());
    }

    @ExceptionHandler({
        MethodArgumentNotValidException.class,
        HttpMessageNotReadableException.class,
        MethodArgumentTypeMismatchException.class,
        MissingServletRequestParameterException.class
    })
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError invalidRequest(Exception exception) {
        return new ApiError("invalid_request", "The request is missing or has invalid fields");
    }

    @ExceptionHandler(InvalidRequestException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError rejected(InvalidRequestException exception) {
        return new ApiError("invalid_request", exception.getMessage());
    }
}
