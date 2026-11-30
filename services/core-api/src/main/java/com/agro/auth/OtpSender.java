package com.agro.auth;

/** Delivers a one-time code to a phone number (E.164, e.g. +919876543210). */
public interface OtpSender {

    void send(String phone, String code);
}
