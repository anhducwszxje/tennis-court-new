package com.group5.TennisCourtManagementSystem.util;

import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;

import java.time.LocalDateTime;
import java.util.regex.Pattern;

/**
 * Check valid toàn dự án
 */

public class ValidationUtil {
    /**
     * Email pattern: abc@domain.com
     */
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
    );

    /**
     * Phone pattern: 10-11 số, bắt đầu bằng 0
     */
    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "^0[0-9]{9,10}$"
    );

    /**
     * Username pattern: 3-50 ký tự, chỉ chứa chữ, số và underscore
     */
    private static final Pattern USERNAME_PATTERN = Pattern.compile(
            "^[a-zA-Z0-9_]{3,50}$"
    );

    /**
     * Password pattern: ít nhất 6 ký tự, có chữ và số
     */
    private static final Pattern PASSWORD_PATTERN = Pattern.compile(
            "^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d@$!%*#?&]{6,}$"
    );


    /**
     * @param email Email cần validate
     * @throws AppException nếu email không hợp lệ
     */
    public static void validateEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new AppException(ErrorCode.FIELD_REQUIRED, "Email không được để trống");
        }
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new AppException(ErrorCode.EMAIL_INVALID);
        }
    }

    /**
     * @param phone Số điện thoại cần validate
     * @throws AppException nếu số điện thoại không hợp lệ
     */
    public static void validatePhone(String phone) {
        if (phone == null || phone.isBlank()) {
            throw new AppException(ErrorCode.FIELD_REQUIRED, "Số điện thoại không được để trống");
        }
        if (!PHONE_PATTERN.matcher(phone).matches()) {
            throw new AppException(ErrorCode.PHONE_INVALID);
        }
    }

    /**
     * @param username Username cần validate
     * @throws AppException nếu username không hợp lệ
     */
    public static void validateUsername(String username) {
        if (username == null || username.isBlank()) {
            throw new AppException(ErrorCode.FIELD_REQUIRED, "Tên đăng nhập không được để trống");
        }
        if (!USERNAME_PATTERN.matcher(username).matches()) {
            throw new AppException(ErrorCode.USERNAME_INVALID,
                    "Tên đăng nhập phải từ 3-50 ký tự, chỉ chứa chữ, số và underscore");
        }
    }

    /**
     * @param password Password cần validate
     * @throws AppException nếu password không đủ mạnh
     */
    public static void validatePassword(String password) {
        if (password == null || password.isBlank()) {
            throw new AppException(ErrorCode.FIELD_REQUIRED, "Mật khẩu không được để trống");
        }
        if (password.length() < 6) {
            throw new AppException(ErrorCode.PASSWORD_INVALID, "Mật khẩu phải có ít nhất 6 ký tự");
        }
         if (!PASSWORD_PATTERN.matcher(password).matches()) {
             throw new AppException(ErrorCode.PASSWORD_INVALID,
                     "Mật khẩu phải chứa ít nhất 1 chữ cái và 1 số");
         }
    }

    /**
     * @param startTime Thời gian bắt đầu
     * @param endTime Thời gian kết thúc
     * @throws AppException nếu thời gian không hợp lệ
     */
    public static void validateBookingTime(LocalDateTime startTime, LocalDateTime endTime) {
        if (startTime == null || endTime == null) {
            throw new AppException(ErrorCode.BOOKING_TIME_INVALID,
                    "Thời gian bắt đầu và kết thúc không được để trống");
        }

        // Kiểm tra không đặt trong quá khứ
        if (startTime.isBefore(LocalDateTime.now())) {
            throw new AppException(ErrorCode.BOOKING_TIME_PAST);
        }

        // Kiểm tra endTime phải sau startTime
        if (endTime.isBefore(startTime) || endTime.isEqual(startTime)) {
            throw new AppException(ErrorCode.BOOKING_TIME_INVALID,
                    "Thời gian kết thúc phải sau thời gian bắt đầu");
        }

        // Kiểm tra thời gian đặt tối thiểu 30 phút
        long durationMinutes = java.time.Duration.between(startTime, endTime).toMinutes();
        if (durationMinutes < 30) {
            throw new AppException(ErrorCode.BOOKING_MIN_DURATION,
                    "Thời gian đặt sân tối thiểu là 30 phút");
        }

        // Kiểm tra thời gian đặt tối đa 4 giờ (Cái này có thể chỉnh dài hơn nếu cần)
        if (durationMinutes > 240) {
            throw new AppException(ErrorCode.BOOKING_MAX_DURATION,
                    "Thời gian đặt sân tối đa là 4 giờ");
        }
    }

    /**
     * Validate rating (1-5 stars)
     * @param rating Điểm đánh giá
     * @throws AppException nếu rating không hợp lệ
     */
    public static void validateRating(Integer rating) {
        if (rating == null) {
            throw new AppException(ErrorCode.FIELD_REQUIRED, "Điểm đánh giá không được để trống");
        }
        if (rating < 1 || rating > 5) {
            throw new AppException(ErrorCode.REVIEW_RATING_INVALID);
        }
    }

    /**
     * @param price Giá tiền
     * @throws AppException nếu giá không hợp lệ
     */
    public static void validatePrice(Double price) {
        if (price == null) {
            throw new AppException(ErrorCode.FIELD_REQUIRED, "Giá không được để trống");
        }
        if (price <= 0) {
            throw new AppException(ErrorCode.COURT_PRICE_INVALID);
        }
    }

    /**
     * @param value Giá trị cần kiểm tra
     * @param fieldName Tên trường (để hiển thị trong message lỗi)
     * @throws AppException nếu giá trị rỗng
     */
    public static void validateNotBlank(String value, String fieldName) {
        if (value == null || value.isBlank()) {
            throw new AppException(ErrorCode.FIELD_REQUIRED,
                    String.format("Trường %s không được để trống", fieldName));
        }
    }

    /**
     * Validate object not null
     * @param value Giá trị cần kiểm tra
     * @param fieldName Tên trường (để hiển thị trong message lỗi)
     * @throws AppException nếu giá trị null
     */
    public static void validateNotNull(Object value, String fieldName) {
        if (value == null) {
            throw new AppException(ErrorCode.FIELD_REQUIRED,
                    String.format("Trường %s không được để trống", fieldName));
        }
    }

    /**
     * @param id ID cần kiểm tra
     * @param fieldName Tên trường
     * @throws AppException nếu ID không hợp lệ
     */
    public static void validateId(Long id, String fieldName) {
        if (id == null || id <= 0) {
            throw new AppException(ErrorCode.FIELD_INVALID,
                    String.format("%s không hợp lệ", fieldName));
        }
    }

    // Check trả về true/false

    /**
     * Kiểm tra email có hợp lệ không (không throw exception)
     * @param email Email cần kiểm tra
     * @return true nếu hợp lệ
     */
    public static boolean isValidEmail(String email) {
        return email != null && EMAIL_PATTERN.matcher(email).matches();
    }

    /**
     * Kiểm tra phone có hợp lệ không (không throw exception)
     * @param phone Số điện thoại cần kiểm tra
     * @return true nếu hợp lệ
     */
    public static boolean isValidPhone(String phone) {
        return phone != null && PHONE_PATTERN.matcher(phone).matches();
    }

    /**
     * Kiểm tra username có hợp lệ không (không throw exception)
     * @param username Username cần kiểm tra
     * @return true nếu hợp lệ
     */
    public static boolean isValidUsername(String username) {
        return username != null && USERNAME_PATTERN.matcher(username).matches();
    }
}

