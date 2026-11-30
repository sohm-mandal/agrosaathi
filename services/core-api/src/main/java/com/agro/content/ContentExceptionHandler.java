package com.agro.content;

import com.agro.shared.api.ApiError;
import org.springframework.http.HttpStatus;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ContentExceptionHandler {

    @ExceptionHandler(GuideNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError guideNotFound(GuideNotFoundException exception) {
        return new ApiError("guide_not_found", exception.getMessage());
    }

    @ExceptionHandler(InvalidTransitionException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ApiError invalidTransition(InvalidTransitionException exception) {
        return new ApiError("invalid_transition", exception.getMessage());
    }

    @ExceptionHandler({StaleSummaryException.class, ObjectOptimisticLockingFailureException.class})
    @ResponseStatus(HttpStatus.CONFLICT)
    public ApiError staleSummary(RuntimeException exception) {
        return new ApiError("stale_summary", "This summary was changed. Reload it and try again.");
    }
}
