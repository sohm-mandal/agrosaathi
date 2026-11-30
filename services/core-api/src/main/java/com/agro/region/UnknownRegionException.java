package com.agro.region;

public class UnknownRegionException extends RuntimeException {

    public UnknownRegionException(String code) {
        super("Unknown region: " + code);
    }
}
