package com.parksmart.util;

import java.util.regex.Pattern;

public final class PlateUtil {
    private static final Pattern VALID = Pattern.compile("^[A-Z0-9-]{3,20}$");
    private PlateUtil() {}

    /** trim, whitespace -> '-', uppercase (mirrors the frontend). */
    public static String normalize(String raw) {
        return raw == null ? "" : raw.trim().replaceAll("\\s+", "-").toUpperCase();
    }

    public static boolean isValid(String normalized) {
        return VALID.matcher(normalized).matches();
    }
}
