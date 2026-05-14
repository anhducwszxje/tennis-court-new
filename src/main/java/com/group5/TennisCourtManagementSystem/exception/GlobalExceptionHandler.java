package com.group5.TennisCourtManagementSystem.exception;

import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import jakarta.validation.ConstraintViolation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.util.Map;
import java.util.Objects;

// Bắt tất cả exception, trả về ApiResponse cho frontend dễ xử lý
@ControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    private static final String MIN_ATTRIBUTE = "min";
    private static final String MAX_ATTRIBUTE = "max";
    private static final String FIELD_ATTRIBUTE = "field";

    // xử lý AppException của mình
    @ExceptionHandler(value = AppException.class)
    public ResponseEntity<ApiResponse<Void>> handlingAppException(AppException exception) {
        ErrorCode errorCode = exception.getErrorCode();

        log.error("AppException: {} - {}", errorCode.getCode(), exception.getMessage());

        return ResponseEntity
                .status(errorCode.getStatusCode())
                .body(ApiResponse.error(errorCode.getCode(), exception.getMessage()));
    }

    // xử lý lỗi validation từ @Valid
    @ExceptionHandler(value = MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handlingValidation(MethodArgumentNotValidException exception) {
        String enumKey = null;
        ErrorCode errorCode = ErrorCode.INVALID_KEY;
        String validationMessage = null;
        Map<String, Object> attributes = null;

        try {
            if (exception.getFieldError() != null) {
                enumKey = exception.getFieldError().getDefaultMessage();
            }

            if (enumKey != null) {
                errorCode = ErrorCode.valueOf(enumKey);

                // lấy attributes từ annotation (min, max,...)
                var constraintViolation = exception.getBindingResult()
                        .getAllErrors()
                        .get(0)
                        .unwrap(ConstraintViolation.class);

                attributes = constraintViolation.getConstraintDescriptor().getAttributes();

                log.warn("Validation failed: {} - attributes: {}", enumKey, attributes);
            }

        } catch (IllegalArgumentException e) {
            log.error("Invalid ErrorCode key: {}", enumKey);
            errorCode = ErrorCode.INVALID_REQUEST;
            validationMessage = enumKey;
        } catch (Exception e) {
            log.error("Error processing validation: {}", e.getMessage());
            errorCode = ErrorCode.INVALID_REQUEST;
        }

        String message;
        if (validationMessage != null && !validationMessage.isBlank()) {
            message = validationMessage;
        } else if (Objects.nonNull(attributes)) {
            message = mapAttribute(errorCode.getMessage(), attributes);
        } else {
            message = errorCode.getMessage();
        }

        return ResponseEntity
                .status(errorCode.getStatusCode())
                .body(ApiResponse.error(errorCode.getCode(), message));
    }

    @ExceptionHandler(value = IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> handlingIllegalArgumentException(IllegalArgumentException exception) {
        log.error("IllegalArgumentException: {}", exception.getMessage());

        return ResponseEntity
                .badRequest()
                .body(ApiResponse.error(ErrorCode.INVALID_REQUEST.getCode(), exception.getMessage()));
    }

    @ExceptionHandler(value = RuntimeException.class)
    public ResponseEntity<ApiResponse<Void>> handlingRuntimeException(RuntimeException exception) {
        log.error("RuntimeException: ", exception);

        ErrorCode errorCode = ErrorCode.UNCATEGORIZED_EXCEPTION;

        return ResponseEntity
                .status(errorCode.getStatusCode())
                .body(ApiResponse.error(errorCode.getCode(), exception.getMessage()));
    }

    // fallback cho mọi exception khác
    @ExceptionHandler(value = Exception.class)
    public ResponseEntity<ApiResponse<Void>> handlingException(Exception exception) {
        log.error("Unhandled Exception: ", exception);

        ErrorCode errorCode = ErrorCode.UNCATEGORIZED_EXCEPTION;

        return ResponseEntity
                .status(errorCode.getStatusCode())
                .body(ApiResponse.error(errorCode));
    }

    // thay {min}, {max}, {field} trong message
    private String mapAttribute(String message, Map<String, Object> attributes) {
        String result = message;

        if (attributes.containsKey(MIN_ATTRIBUTE)) {
            result = result.replace("{" + MIN_ATTRIBUTE + "}", attributes.get(MIN_ATTRIBUTE).toString());
        }

        if (attributes.containsKey(MAX_ATTRIBUTE)) {
            result = result.replace("{" + MAX_ATTRIBUTE + "}", attributes.get(MAX_ATTRIBUTE).toString());
        }

        if (attributes.containsKey(FIELD_ATTRIBUTE)) {
            result = result.replace("{" + FIELD_ATTRIBUTE + "}", attributes.get(FIELD_ATTRIBUTE).toString());
        }

        return result;
    }
}
