package com.group5.TennisCourtManagementSystem.exception;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

@AllArgsConstructor
@Getter
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@NoArgsConstructor(force = true)
public enum ErrorCode {
    UNCATEGORIZED_EXCEPTION(998, "Uncategorized Exception", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_KEY(999, "Invalid Key", HttpStatus.BAD_REQUEST),
    USER_NOT_FOUND(1001, "User not found", HttpStatus.NOT_FOUND),
    USER_EXISTED(1002, "User already exists", HttpStatus.BAD_REQUEST),
    INVALID_USERNAME(1003, "Invalid Username", HttpStatus.BAD_REQUEST),
    INVALID_PASSWORD(1004, "Invalid Password", HttpStatus.BAD_REQUEST),
    UNAUTHENTICATED(1005, "Unauthenticated", HttpStatus.UNAUTHORIZED),
    INVALID_EMAIL(1006, "Invalid Email", HttpStatus.BAD_REQUEST),
    INVALID_DOB(1007, "Your age must be at least {minAge}", HttpStatus.BAD_REQUEST),
    
    // lỗi bên Courts (2001-2099)
    COURT_NOT_FOUND(2001, "Court not found", HttpStatus.NOT_FOUND),
    COURT_EXISTED(2002, "Court already exists", HttpStatus.BAD_REQUEST),
    INVALID_COURT_NAME(2003, "Court name is required and must not be blank", HttpStatus.BAD_REQUEST),
    INVALID_PRICE(2004, "Price per hour must be positive", HttpStatus.BAD_REQUEST),
    IMAGE_UPLOAD_FAILED(2005, "Failed to upload court image", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_SURFACE_TYPE(2006, "Invalid surface type", HttpStatus.BAD_REQUEST),
    COURT_ALREADY_INACTIVE(2007, "Court is already inactive", HttpStatus.BAD_REQUEST),
    COURT_IN_USE(2008, "Cannot delete court as it has active bookings", HttpStatus.CONFLICT),
    ;

    private int code;
    private String message;
    private HttpStatusCode statusCode;
}