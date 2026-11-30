package com.agro.auth;

public class TooManyRequestsException extends RuntimeException {

    public TooManyRequestsException() {
        super("Too many code requests. Please wait and try again");
    }
}
