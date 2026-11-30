package com.agro.admin;

import com.agro.shared.api.ApiError;
import com.agro.storage.FileTooLargeException;
import com.agro.storage.InvalidFileException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

@RestControllerAdvice
public class AdminExceptionHandler {

    @ExceptionHandler(ForbiddenException.class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    public ApiError forbidden(ForbiddenException exception) {
        return new ApiError("forbidden", exception.getMessage());
    }

    @ExceptionHandler(NotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError missing(NotFoundException exception) {
        return new ApiError("not_found", exception.getMessage());
    }

    @ExceptionHandler(DuplicateCodeException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ApiError duplicate(DuplicateCodeException exception) {
        return new ApiError("duplicate_code", exception.getMessage());
    }

    @ExceptionHandler(InvalidFileException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError invalidFile(InvalidFileException exception) {
        return new ApiError("invalid_file", exception.getMessage());
    }

    @ExceptionHandler({FileTooLargeException.class, MaxUploadSizeExceededException.class})
    @ResponseStatus(HttpStatus.PAYLOAD_TOO_LARGE)
    public ApiError tooLarge(Exception exception) {
        String message = exception instanceof FileTooLargeException tooLarge
                ? tooLarge.getMessage()
                : "The file is too large";
        return new ApiError("file_too_large", message);
    }
}
