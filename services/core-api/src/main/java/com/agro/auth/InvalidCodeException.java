package com.agro.auth;

public class InvalidCodeException extends RuntimeException {

    public InvalidCodeException() {
        super("The code is wrong or has expired");
    }
}
