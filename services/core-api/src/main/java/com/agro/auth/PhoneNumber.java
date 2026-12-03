package com.agro.auth;

import java.util.regex.Pattern;

/** Normalises Indian mobile numbers to E.164 (+91XXXXXXXXXX). */
final class PhoneNumber {

    private static final Pattern INDIAN_MOBILE = Pattern.compile("[6-9][0-9]{9}");
    /** Local admin sign-in. Real Indian mobiles still have to start with 6–9. */
    private static final String LOCAL_ADMIN_NUMBER = "1234567890";

    private PhoneNumber() {
    }

    static String normalize(String raw) {
        String digits = raw == null ? "" : raw.replaceAll("[\\s\\-()]", "");
        if (digits.startsWith("+91")) {
            digits = digits.substring(3);
        } else if (digits.startsWith("91") && digits.length() == 12) {
            digits = digits.substring(2);
        } else if (digits.startsWith("0") && digits.length() == 11) {
            digits = digits.substring(1);
        }
        if (!INDIAN_MOBILE.matcher(digits).matches() && !LOCAL_ADMIN_NUMBER.equals(digits)) {
            throw new InvalidPhoneException();
        }
        return "+91" + digits;
    }
}
