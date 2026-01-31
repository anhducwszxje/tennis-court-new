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

/**
 * Global Exception Handler - Xử lý tất cả exception trong ứng dụng.
 * Đảm bảo mọi lỗi đều trả về format ApiResponse thống nhất.
 */
@ControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    // Các thuộc tính để map từ annotation validation
    private static final String MIN_ATTRIBUTE = "min";
    private static final String MAX_ATTRIBUTE = "max";
    private static final String FIELD_ATTRIBUTE = "field";

    /**
     * Xử lý AppException - Exception tùy chỉnh của ứng dụng
     */
    @ExceptionHandler(value = AppException.class)
    public ResponseEntity<ApiResponse<Void>> handlingAppException(AppException exception) {
        ErrorCode errorCode = exception.getErrorCode();

        log.error("AppException: {} - {}", errorCode.getCode(), exception.getMessage());

        return ResponseEntity
                .status(errorCode.getStatusCode())
                .body(ApiResponse.error(errorCode.getCode(), exception.getMessage()));
    }

    /**
     * Xử lý Validation Exception - Lỗi từ @Valid annotation
     */
    @ExceptionHandler(value = MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handlingValidation(MethodArgumentNotValidException exception) {
        String enumKey = null;
        ErrorCode errorCode = ErrorCode.INVALID_KEY;
        Map<String, Object> attributes = null;

        try {
            // Lấy message từ field error
            if (exception.getFieldError() != null) {
                enumKey = exception.getFieldError().getDefaultMessage();
            }

            if (enumKey != null) {
                errorCode = ErrorCode.valueOf(enumKey);

                // Lấy attributes từ ConstraintViolation (min, max, field, etc.)
                var constraintViolation = exception.getBindingResult()
                        .getAllErrors()
                        .get(0)
                        .unwrap(ConstraintViolation.class);

                attributes = constraintViolation.getConstraintDescriptor().getAttributes();

                log.warn("Validation failed: {} - attributes: {}", enumKey, attributes);
            }

        } catch (IllegalArgumentException e) {
            log.error("Invalid ErrorCode key: {}", enumKey);
        } catch (Exception e) {
            log.error("Error processing validation: {}", e.getMessage());
        }

        String message = Objects.nonNull(attributes)
                ? mapAttribute(errorCode.getMessage(), attributes)
                : errorCode.getMessage();

        return ResponseEntity
                .status(errorCode.getStatusCode())
                .body(ApiResponse.error(errorCode.getCode(), message));
    }

    /**
     * Xử lý IllegalArgumentException
     */
    @ExceptionHandler(value = IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> handlingIllegalArgumentException(IllegalArgumentException exception) {
        log.error("IllegalArgumentException: {}", exception.getMessage());

        return ResponseEntity
                .badRequest()
                .body(ApiResponse.error(ErrorCode.INVALID_REQUEST.getCode(), exception.getMessage()));
    }

    /**
     * Xử lý RuntimeException
     */
    @ExceptionHandler(value = RuntimeException.class)
    public ResponseEntity<ApiResponse<Void>> handlingRuntimeException(RuntimeException exception) {
        log.error("RuntimeException: ", exception);

        ErrorCode errorCode = ErrorCode.UNCATEGORIZED_EXCEPTION;

        return ResponseEntity
                .status(errorCode.getStatusCode())
                .body(ApiResponse.error(errorCode.getCode(), exception.getMessage()));
    }

    /**
     * Xử lý tất cả Exception còn lại (Fallback)
     */
    @ExceptionHandler(value = Exception.class)
    public ResponseEntity<ApiResponse<Void>> handlingException(Exception exception) {
        log.error("Unhandled Exception: ", exception);

        ErrorCode errorCode = ErrorCode.UNCATEGORIZED_EXCEPTION;

        return ResponseEntity
                .status(errorCode.getStatusCode())
                .body(ApiResponse.error(errorCode));
    }

    /**
     * Map các thuộc tính vào message (ví dụ: {min}, {max}, {field})
     */
    private String mapAttribute(String message, Map<String, Object> attributes) {
        String result = message;

        // Replace {min}
        if (attributes.containsKey(MIN_ATTRIBUTE)) {
            result = result.replace("{" + MIN_ATTRIBUTE + "}", attributes.get(MIN_ATTRIBUTE).toString());
        }

        // Replace {max}
        if (attributes.containsKey(MAX_ATTRIBUTE)) {
            result = result.replace("{" + MAX_ATTRIBUTE + "}", attributes.get(MAX_ATTRIBUTE).toString());
        }

        // Replace {field}
        if (attributes.containsKey(FIELD_ATTRIBUTE)) {
            result = result.replace("{" + FIELD_ATTRIBUTE + "}", attributes.get(FIELD_ATTRIBUTE).toString());
        }

        return result;
    }
}
