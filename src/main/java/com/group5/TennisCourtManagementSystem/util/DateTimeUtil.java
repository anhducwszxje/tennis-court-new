package com.group5.TennisCourtManagementSystem.util;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

public final class DateTimeUtil {

    public static final String DEFAULT_PATTERN = "yyyy-MM-dd HH:mm:ss";
    private static final DateTimeFormatter DEFAULT_FORMATTER = DateTimeFormatter.ofPattern(DEFAULT_PATTERN);

    private DateTimeUtil() {
    }

    public static String format(LocalDateTime dateTime) {
        if (dateTime == null) {
            return null;
        }
        return dateTime.format(DEFAULT_FORMATTER);
    }

    public static String format(LocalDateTime dateTime, String pattern) {
        if (dateTime == null) {
            return null;
        }
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern(pattern);
        return dateTime.format(formatter);
    }

    public static LocalDateTime parse(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Date time string must not be blank");
        }

        try {
            return LocalDateTime.parse(value, DEFAULT_FORMATTER);
        } catch (DateTimeParseException ex) {
            throw new IllegalArgumentException("Invalid date time format, expected: " + DEFAULT_PATTERN, ex);
        }
    }

    public static LocalDateTime parse(String value, String pattern) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Date time string must not be blank");
        }

        try {
            return LocalDateTime.parse(value, DateTimeFormatter.ofPattern(pattern));
        } catch (DateTimeParseException ex) {
            throw new IllegalArgumentException("Invalid date time format, expected pattern: " + pattern, ex);
        }
    }

    public static long durationInMinutes(LocalDateTime start, LocalDateTime end) {
        validateRange(start, end);
        return Duration.between(start, end).toMinutes();
    }

    public static long durationInHours(LocalDateTime start, LocalDateTime end) {
        validateRange(start, end);
        return Duration.between(start, end).toHours();
    }

    public static long durationInSeconds(LocalDateTime start, LocalDateTime end) {
        validateRange(start, end);
        return Duration.between(start, end).toSeconds();
    }

    private static void validateRange(LocalDateTime start, LocalDateTime end) {
        if (start == null || end == null) {
            throw new IllegalArgumentException("Start and end time must not be null");
        }
        if (end.isBefore(start)) {
            throw new IllegalArgumentException("End time must be after or equal to start time");
        }
    }
}
