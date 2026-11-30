package com.agro.content;

public class GuideNotFoundException extends RuntimeException {

    public GuideNotFoundException() {
        super("This guide was not found");
    }
}
