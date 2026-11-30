package com.agro.admin;

public class DuplicateCodeException extends RuntimeException {

    public DuplicateCodeException() {
        super("That code is already used");
    }
}
