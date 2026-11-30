package com.agro.auth;

public class UnauthorizedException extends RuntimeException {

    public UnauthorizedException() {
        super("Login required");
    }
}
