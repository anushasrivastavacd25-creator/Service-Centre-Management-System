package com.example.servicecentre.exception;

public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) { super(message); }
}
