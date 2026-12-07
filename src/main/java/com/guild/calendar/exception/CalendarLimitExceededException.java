package com.guild.calendar.exception;

public class CalendarLimitExceededException extends RuntimeException {

    public CalendarLimitExceededException() {
    }

    public CalendarLimitExceededException(String message) {
        super(message);
    }

    public CalendarLimitExceededException(String message, Throwable cause) {
        super(message, cause);
    }

    public CalendarLimitExceededException(Throwable cause) {
        super(cause);
    }
}
