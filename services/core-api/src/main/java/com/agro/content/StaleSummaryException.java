package com.agro.content;

public class StaleSummaryException extends RuntimeException {

    public StaleSummaryException() {
        super("This summary was changed. Reload it and try again.");
    }
}
