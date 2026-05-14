package com.group5.TennisCourtManagementSystem.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

// Danh sách mã lỗi, code = 0 là thành công
@Getter
public enum ErrorCode {
    // thành công
    SUCCESS(0, "Thành công", HttpStatus.OK),

    // lỗi hệ thống 1000-1099
    UNCATEGORIZED_EXCEPTION(1000, "Lỗi không xác định", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_KEY(1001, "Key không hợp lệ", HttpStatus.BAD_REQUEST),
    INVALID_REQUEST(1002, "Yêu cầu không hợp lệ", HttpStatus.BAD_REQUEST),
    DATABASE_ERROR(1003, "Lỗi cơ sở dữ liệu", HttpStatus.INTERNAL_SERVER_ERROR),

    // lỗi auth 1100-1199
    UNAUTHENTICATED(1100, "Chưa xác thực", HttpStatus.UNAUTHORIZED),
    UNAUTHORIZED(1101, "Không có quyền truy cập", HttpStatus.FORBIDDEN),
    TOKEN_EXPIRED(1102, "Token đã hết hạn", HttpStatus.UNAUTHORIZED),
    TOKEN_INVALID(1103, "Token không hợp lệ", HttpStatus.UNAUTHORIZED),
    LOGIN_FAILED(1104, "Tài khoản hoặc mật khẩu chưa chính xác", HttpStatus.UNAUTHORIZED),

    // lỗi user 1200-1299
    USER_NOT_FOUND(1200, "Người dùng không tồn tại", HttpStatus.NOT_FOUND),
    USER_EXISTED(1201, "Người dùng đã tồn tại", HttpStatus.BAD_REQUEST),
    USERNAME_EXISTED(1202, "Tên đăng nhập đã tồn tại", HttpStatus.BAD_REQUEST),
    EMAIL_EXISTED(1203, "Email đã được sử dụng", HttpStatus.BAD_REQUEST),
    PHONE_EXISTED(1204, "Số điện thoại đã được sử dụng", HttpStatus.BAD_REQUEST),
    USERNAME_INVALID(1205, "Tên đăng nhập phải có ít nhất {min} ký tự", HttpStatus.BAD_REQUEST),
    PASSWORD_INVALID(1206, "Mật khẩu phải có ít nhất {min} ký tự", HttpStatus.BAD_REQUEST),
    EMAIL_INVALID(1207, "Email không đúng định dạng", HttpStatus.BAD_REQUEST),
    PHONE_INVALID(1208, "Số điện thoại không đúng định dạng", HttpStatus.BAD_REQUEST),
    PASSWORD_NOT_MATCH(1209, "Mật khẩu không khớp", HttpStatus.BAD_REQUEST),
    USER_DISABLED(1210, "Tài khoản đã bị vô hiệu hóa", HttpStatus.FORBIDDEN),
    OTP_REQUIRED(1211, "Vui lòng nhập mã OTP", HttpStatus.BAD_REQUEST),
    OTP_INVALID(1212, "Mã OTP không hợp lệ", HttpStatus.BAD_REQUEST),
    OTP_EXPIRED(1213, "Mã OTP đã hết hạn", HttpStatus.BAD_REQUEST),
    OTP_NOT_REQUESTED(1214, "Vui lòng yêu cầu mã OTP trước khi đăng ký", HttpStatus.BAD_REQUEST),
    OTP_RESEND_TOO_SOON(1215, "Bạn vừa yêu cầu OTP. Vui lòng thử lại sau", HttpStatus.TOO_MANY_REQUESTS),
    OTP_ATTEMPTS_EXCEEDED(1216, "Bạn đã nhập sai OTP quá số lần cho phép. Vui lòng yêu cầu OTP mới",
            HttpStatus.BAD_REQUEST),

    // lỗi sân 1300-1399
    COURT_NOT_FOUND(1300, "Sân không tồn tại", HttpStatus.NOT_FOUND),
    COURT_EXISTED(1301, "Sân đã tồn tại", HttpStatus.BAD_REQUEST),
    COURT_NOT_AVAILABLE(1302, "Sân không khả dụng", HttpStatus.BAD_REQUEST),
    COURT_INACTIVE(1303, "Sân đã ngừng hoạt động", HttpStatus.BAD_REQUEST),
    COURT_NAME_REQUIRED(1304, "Tên sân không được để trống", HttpStatus.BAD_REQUEST),
    COURT_PRICE_INVALID(1305, "Giá sân không hợp lệ", HttpStatus.BAD_REQUEST),

    // lỗi booking 1400-1499
    BOOKING_NOT_FOUND(1400, "Đơn đặt sân không tồn tại", HttpStatus.NOT_FOUND),
    BOOKING_TIME_INVALID(1401, "Thời gian đặt sân không hợp lệ", HttpStatus.BAD_REQUEST),
    BOOKING_TIME_OVERLAP(1402, "Thời gian đặt sân bị trùng với đơn khác", HttpStatus.CONFLICT),
    BOOKING_TIME_PAST(1403, "Không thể đặt sân trong quá khứ", HttpStatus.BAD_REQUEST),
    BOOKING_ALREADY_CANCELLED(1404, "Đơn đặt sân đã bị hủy", HttpStatus.BAD_REQUEST),
    BOOKING_ALREADY_COMPLETED(1405, "Đơn đặt sân đã hoàn thành", HttpStatus.BAD_REQUEST),
    BOOKING_CANNOT_CANCEL(1406, "Không thể hủy đơn đặt sân này", HttpStatus.BAD_REQUEST),
    BOOKING_MIN_DURATION(1407, "Thời gian đặt sân tối thiểu là {min} phút", HttpStatus.BAD_REQUEST),
    BOOKING_MAX_DURATION(1408, "Thời gian đặt sân tối đa là {max} giờ", HttpStatus.BAD_REQUEST),
    BOOKING_CANNOT_CONFIRM(1409, "Không thể xác nhận sân đặt!", HttpStatus.BAD_REQUEST),
    BOOKING_CANNOT_COMPLETE(1410, "Không thể hoàn thiện đơn đặt sân!", HttpStatus.BAD_REQUEST),
    BOOKING_INVALID_STATUS_TRANSITION(1411, "Chuyển trạng thái đơn không hợp lệ", HttpStatus.BAD_REQUEST),
    BOOKING_CANNOT_PENDING(1412, " Không thể chuyển đổi trạng thái khi đã \"Đã hoàn tất\"", HttpStatus.BAD_REQUEST),
    BOOKING_CANNOT_APPROVE(1413, "Không thể duyệt đơn đặt sân", HttpStatus.BAD_REQUEST),
    BOOKING_CANNOT_REJECT(1414, "Không thể từ chối đơn đặt sân", HttpStatus.BAD_REQUEST),
    BOOKING_CANNOT_START(1415, "Không thể bắt đầu đơn đặt sân", HttpStatus.BAD_REQUEST),
    BOOKING_CANNOT_END(1416, "Không thể kết thúc đơn đặt sân", HttpStatus.BAD_REQUEST),
    BOOKING_ALREADY_CONFIRMED(1417, "Đơn đã được xác nhận trước đó", HttpStatus.BAD_REQUEST),
    BOOKING_ALREADY_IN_PROGRESS(1418, "Đơn đang được sử dụng", HttpStatus.BAD_REQUEST),
    BOOKING_NOT_READY_TO_START(1419, "Chưa đến thời gian bắt đầu", HttpStatus.BAD_REQUEST),
    BOOKING_NOT_IN_PROGRESS(1420, "Đơn chưa ở trạng thái đang sử dụng", HttpStatus.BAD_REQUEST),
    BOOKING_ALREADY_EXPIRED(1421, "Đơn đã hết hạn", HttpStatus.BAD_REQUEST),
    BOOKING_CANNOT_REOPEN(1422, "Không thể mở lại đơn đã huỷ", HttpStatus.BAD_REQUEST),
    BOOKING_ALREADY_CHECKIN(1423, "Đơn đặt sân đã checkin!", HttpStatus.BAD_REQUEST),
    BOOKING_CHECKIN_BEFORE_CHECKOUT(1424, "Đơn đặt sân phải checkin trước khi checkout!", HttpStatus.BAD_REQUEST),
    BOOKING_ALREADY_CHECKOUT(1425, "Đơn đặt sân đã checkout rồi!", HttpStatus.BAD_REQUEST),
    OUT_TIME_CHECKIN(1426, "Ngoài thời gian checkin, chỉ được checkin trước thời gian bắt đầu 5 phút và sau 10 phút!", HttpStatus.BAD_REQUEST),

    // lỗi thanh toán 1500-1599
    PAYMENT_NOT_FOUND(1500, "Giao dịch thanh toán không tồn tại", HttpStatus.NOT_FOUND),
    PAYMENT_FAILED(1501, "Thanh toán thất bại", HttpStatus.BAD_REQUEST),
    PAYMENT_ALREADY_COMPLETED(1502, "Giao dịch đã được thanh toán", HttpStatus.BAD_REQUEST),
    PAYMENT_AMOUNT_INVALID(1503, "Số tiền thanh toán không hợp lệ", HttpStatus.BAD_REQUEST),
    PAYMENT_METHOD_INVALID(1504, "Phương thức thanh toán không hợp lệ", HttpStatus.BAD_REQUEST),
    INSUFFICIENT_BALANCE(1505, "Số dư không đủ", HttpStatus.BAD_REQUEST),

    // lỗi review 1600-1699
    REVIEW_NOT_FOUND(1600, "Đánh giá không tồn tại", HttpStatus.NOT_FOUND),
    REVIEW_ALREADY_EXISTS(1601, "Bạn đã đánh giá đơn đặt sân này", HttpStatus.BAD_REQUEST),
    REVIEW_NOT_ALLOWED(1602, "Chỉ được đánh giá sau khi hoàn thành đặt sân", HttpStatus.BAD_REQUEST),
    REVIEW_RATING_INVALID(1603, "Điểm đánh giá phải từ 1 đến 5", HttpStatus.BAD_REQUEST),

    // lỗi notification 1700-1799
    NOTIFICATION_NOT_FOUND(1700, "Thông báo không tồn tại", HttpStatus.NOT_FOUND),
    NOTIFICATION_SEND_FAILED(1701, "Gửi thông báo thất bại", HttpStatus.INTERNAL_SERVER_ERROR),

    // lỗi validation 1800-1899
    FIELD_REQUIRED(1800, "Trường {field} không được để trống", HttpStatus.BAD_REQUEST),
    FIELD_INVALID(1801, "Trường {field} không hợp lệ", HttpStatus.BAD_REQUEST),
    FIELD_TOO_SHORT(1802, "Trường {field} phải có ít nhất {min} ký tự", HttpStatus.BAD_REQUEST),
    FIELD_TOO_LONG(1803, "Trường {field} không được vượt quá {max} ký tự", HttpStatus.BAD_REQUEST),

    // lỗi file 1900-1999
    FILE_NOT_FOUND(1900, "File không tồn tại", HttpStatus.NOT_FOUND),
    FILE_UPLOAD_FAILED(1901, "Upload file thất bại", HttpStatus.INTERNAL_SERVER_ERROR),
    IMAGE_UPLOAD_FAILED(1904, "Upload ảnh thất bại", HttpStatus.INTERNAL_SERVER_ERROR),
    FILE_TYPE_NOT_SUPPORTED(1902, "Định dạng file không được hỗ trợ", HttpStatus.BAD_REQUEST),
    FILE_SIZE_EXCEEDED(1903, "Kích thước file vượt quá giới hạn cho phép", HttpStatus.BAD_REQUEST),

    // lỗi promotion 2000-2099
    PROMOTION_NOT_FOUND(2000, "Khuyến mãi không tồn tại", HttpStatus.NOT_FOUND),
    PROMOTION_NOT_ELIGIBLE(2001, "Khuyến mãi không đủ điều kiện", HttpStatus.BAD_REQUEST),
    PROMOTION_CODE_INVALID(2002, "Mã khuyến mãi không hợp lệ", HttpStatus.BAD_REQUEST),
    PROMOTION_DISCOUNT_INVALID(2003, "Loại giảm giá không hợp lệ", HttpStatus.BAD_REQUEST),

    // lỗi marketing ai 2100-2199
    MARKETING_CAMPAIGN_NOT_FOUND(2100, "Phiên chiến dịch marketing không tồn tại", HttpStatus.NOT_FOUND);

    // lỗi
    private final int code;
    private final String message;
    private final HttpStatusCode statusCode;

    ErrorCode(int code, String message, HttpStatusCode statusCode) {
        this.code = code;
        this.message = message;
        this.statusCode = statusCode;
    }
}
