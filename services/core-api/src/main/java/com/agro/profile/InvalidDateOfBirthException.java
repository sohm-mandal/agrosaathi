package com.agro.profile;

public class InvalidDateOfBirthException extends RuntimeException {

    public InvalidDateOfBirthException() {
        super("Enter a real date of birth");
    }
}
