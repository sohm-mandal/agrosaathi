package com.agro.region;

import com.agro.shared.api.ApiError;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class RegionExceptionHandler {

    @ExceptionHandler(UnknownRegionException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError unknownRegion(UnknownRegionException exception) {
        return new ApiError("unknown_region", exception.getMessage());
    }
}
