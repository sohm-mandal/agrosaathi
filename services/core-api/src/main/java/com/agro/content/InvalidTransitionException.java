package com.agro.content;

public class InvalidTransitionException extends RuntimeException {

    public InvalidTransitionException() {
        super("That status change is not allowed");
    }
}
