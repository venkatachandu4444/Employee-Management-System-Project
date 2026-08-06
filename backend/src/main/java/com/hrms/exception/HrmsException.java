package com.hrms.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class HrmsException extends RuntimeException {
    private final HttpStatus status;
    private final String errorCode;

    public HrmsException(String message, HttpStatus status, String errorCode) {
        super(message);
        this.status = status;
        this.errorCode = errorCode;
    }

    public static HrmsException notFound(String resource, Object id) {
        return new HrmsException(
                resource + " not found with id: " + id,
                HttpStatus.NOT_FOUND,
                "RESOURCE_NOT_FOUND"
        );
    }

    public static HrmsException conflict(String message) {
        return new HrmsException(message, HttpStatus.CONFLICT, "RESOURCE_CONFLICT");
    }

    public static HrmsException badRequest(String message) {
        return new HrmsException(message, HttpStatus.BAD_REQUEST, "BAD_REQUEST");
    }

    public static HrmsException forbidden(String message) {
        return new HrmsException(message, HttpStatus.FORBIDDEN, "ACCESS_DENIED");
    }

    public static HrmsException unauthorized(String message) {
        return new HrmsException(message, HttpStatus.UNAUTHORIZED, "UNAUTHORIZED");
    }
}
