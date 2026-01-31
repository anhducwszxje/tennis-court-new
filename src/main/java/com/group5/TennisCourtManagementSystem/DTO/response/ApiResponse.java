package com.group5.TennisCourtManagementSystem.DTO.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;

/**
 * API Response wrapper chuẩn cho toàn bộ hệ thống.
 * Tất cả các endpoint đều phải trả về định dạng này.
 *
 * // Trả về thành công với data
 * return ResponseEntity.ok(ApiResponse.success(userList));
 *
 * // Trả về thành công với message
 * return ResponseEntity.ok(ApiResponse.success("Đăng ký thành công", user));
 *
 * // Trả về lỗi
 * return ResponseEntity.badRequest().body(ApiResponse.error(1200, "User không tồn tại"));
 *
 * @param <T> Kiểu dữ liệu của result
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL) // Không trả về field null nếu bị lỗi
public class ApiResponse<T> {

    /**
     * Mã lỗi (0 = thành công, các mã khác là lỗi)
     */
    @Builder.Default
    private int code = 0;

    /**
     * Thông báo mô tả kết quả
     */
    private String message;

    /**
     * Dữ liệu trả về (có thể là object, list, hoặc null)
     */
    private T result;


    /**
     * Tạo response thành công với data
     * @param data Dữ liệu trả về
     * @return ApiResponse với code 0 và data
     */
    public static <T> ApiResponse<T> success(T data) {
        return ApiResponse.<T>builder()
                .code(0)
                .message("Thành công")
                .result(data)
                .build();
    }

    /**
     * Tạo response thành công với message tùy chỉnh
     * @param message Thông báo tùy chỉnh
     * @param data Dữ liệu trả về
     * @return ApiResponse với code 0, message và data
     */
    public static <T> ApiResponse<T> success(String message, T data) {
        return ApiResponse.<T>builder()
                .code(0)
                .message(message)
                .result(data)
                .build();
    }

    /**
     * Tạo response thành công chỉ với message (không có data)
     * @param message Thông báo
     * @return ApiResponse với code 0 và message
     */
    public static <T> ApiResponse<T> success(String message) {
        return ApiResponse.<T>builder()
                .code(0)
                .message(message)
                .build();
    }

    /**
     * Tạo response lỗi
     * @param code Mã lỗi
     * @param message Thông báo lỗi
     * @return ApiResponse với code lỗi và message
     */
    public static <T> ApiResponse<T> error(int code, String message) {
        return ApiResponse.<T>builder()
                .code(code)
                .message(message)
                .build();
    }

    /**
     * Tạo response lỗi từ ErrorCode
     * @param errorCode ErrorCode enum
     * @return ApiResponse với code và message từ ErrorCode
     */
    public static <T> ApiResponse<T> error(com.group5.TennisCourtManagementSystem.exception.ErrorCode errorCode) {
        return ApiResponse.<T>builder()
                .code(errorCode.getCode())
                .message(errorCode.getMessage())
                .build();
    }
}
