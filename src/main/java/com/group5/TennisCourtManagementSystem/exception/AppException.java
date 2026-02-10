package com.group5.TennisCourtManagementSystem.exception;

import lombok.Getter;
import lombok.Setter;

// Exception dùng chung, không phải tự code từng cái
@Getter
@Setter
public class AppException extends RuntimeException {

    private ErrorCode errorCode;

    /**
     * Tạo AppException với ErrorCode
     * @param errorCode Mã lỗi từ enum ErrorCode
     */
    public AppException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    /**
     * Tạo AppException với ErrorCode và message tùy chỉnh
     * @param errorCode Mã lỗi từ enum ErrorCode
     * @param customMessage Message tùy chỉnh thay thế message mặc định
     */
    public AppException(ErrorCode errorCode, String customMessage) {
        super(customMessage);
        this.errorCode = errorCode;
    }

    /**
     * Tạo AppException với ErrorCode và cause - cái này ít dùng vì khó dùng
     * @param errorCode Mã lỗi từ enum ErrorCode
     * @param cause Exception gốc gây ra lỗi
     */
    public AppException(ErrorCode errorCode, Throwable cause) {
        super(errorCode.getMessage(), cause);
        this.errorCode = errorCode;
    }
}
