package com.agro.admin;

public class ForbiddenException extends RuntimeException {

    public ForbiddenException() {
        super("This number is not an admin");
    }
}
