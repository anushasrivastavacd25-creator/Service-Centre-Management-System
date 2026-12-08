package com.example.servicecentre.util;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

public final class NumberGenerator {
    private NumberGenerator() {}

    /** e.g. JC-20261207-A1B2 */
    public static String next(String prefix) {
        return prefix + "-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE)
                + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
    }

    /** "ka 01-ab 1234" -> "KA01AB1234" so the same vehicle always matches across tables. */
    public static String vehicleNo(String raw) {
        return raw == null ? null : raw.replaceAll("[\\s-]+", "").toUpperCase();
    }
}
