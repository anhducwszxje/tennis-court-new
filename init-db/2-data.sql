SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- 1. Insert 5 Courts
INSERT INTO courts (id, name, address, description, price_per_hour, surface_type, is_active, is_deleted) 
VALUES 
(1, 'Sân Sinh Viên', 'Số 1, Đại Cồ Việt, Hai Bà Trưng, Hà Nội', 'Sân chất lượng cao dành cho thi đấu nghiệp dư', 150000, 'HARD', 1, 0),
(2, 'Sân Bách Khoa', 'Số 2, Trần Đại Nghĩa, Hai Bà Trưng, Hà Nội', 'Khu vực yên tĩnh, có mái che', 200000, 'CLAY', 1, 0),
(3, 'Sân Mỹ Đình', 'Lê Đức Thọ, Nam Từ Liêm, Hà Nội', 'Sân tennis tiêu chuẩn VIP', 300000, 'GRASS', 1, 0),
(4, 'Sân Thủy Lợi', 'Chùa Bộc, Đống Đa, Hà Nội', 'Sân mặt đất nện độc đáo', 180000, 'CLAY', 1, 0),
(5, 'Sân Cầu Giấy', 'Dịch Vọng, Cầu Giấy, Hà Nội', 'Khuôn viên rộng rãi, thoáng mát, có bãi để xe', 250000, 'HARD', 1, 0);

-- 3. Insert 10 Promotions
-- valid_until = NULL là vô thời hạn
INSERT INTO promotions (id, name, promotion_code, discount_type, discount_value, min_booking_value, promotion_type, start_date, end_date, auto_apply, status) 
VALUES 
(1, 'Chào mừng Tân Thủ', 'WELCOME10', 'PERCENTAGE', 10.0, 0, 'UNLIMITED', '2026-01-01', NULL, 1, 'ACTIVE'),
(2, 'KHUYẾN MÃI HÈ rực rỡ', 'SUMMER20', 'PERCENTAGE', 20.0, 500000, 'UNLIMITED', '2026-06-01', '2026-08-31', 1, 'ACTIVE'),
(3, 'Thể thao bền bỉ (Hằng tuần)', 'TENNISFAST', 'FIXED_AMOUNT', 50000, 200000, 'UNLIMITED', '2026-01-01', NULL, 1, 'ACTIVE'),
(4, 'Cuối tuần vui vẻ', 'WEEKEND5', 'PERCENTAGE', 5.0, 0, 'UNLIMITED', '2026-01-01', NULL, 1, 'ACTIVE'),
(5, 'Ưu đãi Sinh Viên', 'STUDENT25', 'PERCENTAGE', 25.0, 0, 'UNLIMITED', '2026-01-01', NULL, 0, 'ACTIVE'),
(6, 'Duy nhất hôm nay', 'PRO30', 'PERCENTAGE', 30.0, 0, 'LIMITED', '2026-04-01', '2026-04-30', 1, 'ACTIVE'),
(7, 'Cú đêm (22h-0h)', 'MIDNIGHT', 'FIXED_AMOUNT', 100000, 300000, 'LIMITED', '2026-01-01', NULL, 1, 'ACTIVE'),
(8, 'Tri ân khách hàng VIP', 'LUCKY99', 'PERCENTAGE', 99.0, 1000000, 'LIMITED', '2026-01-01', '2026-01-31', 0, 'ACTIVE'),
(9, 'Bảo trì hệ thống (Tạm khóa)', 'FREESLOT', 'PERCENTAGE', 100.0, 0, 'UNLIMITED', '2026-01-01', NULL, 1, 'INACTIVE'),
(10, 'Khai trương cơ sở mới', 'GRANDOPEN', 'PERCENTAGE', 50.0, 0, 'LIMITED', '2026-04-01', '2026-04-30', 1, 'ACTIVE');

-- 4. Insert 12 Bookings
INSERT INTO bookings (id, user_id, court_id, start_time, end_time, total_price, status, note, created_at) 
VALUES 
(1, 1, 1, '2026-04-07 08:00:00', '2026-04-07 10:00:00', 300000, 'COMPLETED', 'Buổi tập sáng', '2026-04-05 08:00:00'),
(2, 2, 2, '2026-04-07 15:00:00', '2026-04-07 17:00:00', 400000, 'COMPLETED', 'Trận đấu giao hữu', '2026-04-05 09:00:00'),
(3, 3, 3, '2026-04-08 19:00:00', '2026-04-08 21:00:00', 600000, 'CONFIRMED', 'Chơi đêm dưới đèn', '2026-04-06 10:00:00'),
(4, 5, 4, '2026-04-09 10:00:00', '2026-04-09 11:30:00', 270000, 'PENDING', 'Tập một mình', '2026-04-07 11:00:00'),
(5, 1, 5, '2026-04-10 16:00:00', '2026-04-10 18:00:00', 500000, 'CONFIRMED', 'Team building', '2026-04-08 12:00:00'),
(6, 2, 1, '2026-04-05 09:00:00', '2026-04-05 11:00:00', 300000, 'COMPLETED', 'Tập cuối tuần', '2026-04-02 14:00:00'),
(7, 3, 2, '2026-04-06 14:00:00', '2026-04-06 15:00:00', 200000, 'COMPLETED', 'Đánh đơn', '2026-04-04 15:00:00'),
(8, 5, 3, '2026-04-03 18:00:00', '2026-04-03 20:00:00', 600000, 'COMPLETED', 'Sân đẹp nhất', '2026-04-01 16:00:00'),
(9, 1, 4, '2026-04-02 07:00:00', '2026-04-02 09:00:00', 360000, 'COMPLETED', 'Sáng sớm cho khỏe', '2026-04-01 07:00:00'),
(10, 2, 5, '2026-04-01 19:00:00', '2026-04-01 21:00:00', 500000, 'COMPLETED', 'Danh doi cuoi ngay', '2026-03-30 18:00:00'),
(11, 1, 1, '2026-04-11 08:00:00', '2026-04-11 09:00:00', 150000, 'COMPLETED', 'Bo sung cho review', '2026-04-09 08:00:00'),
(12, 5, 5, '2026-04-11 17:00:00', '2026-04-11 19:00:00', 500000, 'COMPLETED', 'Bo sung cho review', '2026-04-09 17:00:00');

-- 5. Insert 10 Reviews
INSERT INTO reviews (id, user_id, court_id, booking_id, rating, comment, created_at) 
VALUES 
(1, 1, 1, 1, 5, 'Sân rất tốt, giá cả phải chăng, nhân viên nhiệt tình hỗ trợ.', '2026-04-08 08:00:00'),
(2, 2, 2, 2, 4, 'Mặt sân clay hơi trơn nhưng sạch sẽ. Có chỗ ngồi nghỉ mát mẻ.', '2026-04-08 09:00:00'),
(3, 2, 1, 6, 5, 'Lần thứ 2 chơi ở đây, vẫn rất ổn. Mặt sân bền.', '2026-04-06 10:00:00'),
(4, 3, 2, 7, 3, 'Hơi xa trung tâm một chút, nhưng chất lượng sân bù lại được.', '2026-04-07 11:00:00'),
(5, 1, 4, 9, 5, 'Trải nghiệm đất nện tuyệt vời, sân Thủy Lợi duy nhất có loại này!', '2026-04-03 12:00:00'),
(6, 5, 3, 8, 5, 'Sân Mỹ Đình đúng đẳng cấp VIP, đèn sáng trưng, rất hài lòng.', '2026-04-04 14:00:00'),
(7, 2, 5, 10, 4, 'Sân Cầu Giấy rộng rãi, bãi gửi xe thoải mái, giá hơi cao.', '2026-04-02 15:00:00'),
(8, 1, 1, 11, 2, 'Hôm nay trời mưa nên sân hơi trơn, hy vọng lần sau tốt hơn.', '2026-04-12 16:00:00'),
(9, 3, 3, 3, 5, 'Tuyệt vời, sẽ còn quay lại nhiều lần.', '2026-04-10 17:00:00'),
(10, 5, 5, 12, 4, 'Review này không có ảnh nhưng sân rất đẹp nhé mọi người.', '2026-04-12 18:00:00');

-- 6. Insert Images
DELETE FROM images;
-- Use working unsplash placeholder URLs
INSERT INTO images (id, url, media_type, entity_type, entity_id) 
VALUES 
-- Court Images
(1, 'https://res.cloudinary.com/sample-cloud/image/upload/v1712577601/tennis-court-management/courts/image_1.jpg', 'IMAGE', 'COURT', 1),
(2, 'https://res.cloudinary.com/sample-cloud/image/upload/v1712577602/tennis-court-management/courts/image_2.jpg', 'IMAGE', 'COURT', 2),
(3, 'https://res.cloudinary.com/sample-cloud/image/upload/v1712577603/tennis-court-management/courts/image_3.jpg', 'IMAGE', 'COURT', 3),
(4, 'https://res.cloudinary.com/sample-cloud/image/upload/v1712577604/tennis-court-management/courts/image_4.jpg', 'IMAGE', 'COURT', 4),
(5, 'https://res.cloudinary.com/sample-cloud/image/upload/v1712577605/tennis-court-management/courts/image_5.jpg', 'IMAGE', 'COURT', 5),
-- Review Images
(6, 'https://res.cloudinary.com/sample-cloud/image/upload/v1712577611/tennis-court-management/reviews/review_1.jpg', 'IMAGE', 'REVIEW', 1),
(7, 'https://res.cloudinary.com/sample-cloud/image/upload/v1712577612/tennis-court-management/reviews/review_2.jpg', 'IMAGE', 'REVIEW', 2),
(8, 'https://res.cloudinary.com/sample-cloud/image/upload/v1712577613/tennis-court-management/reviews/review_3.jpg', 'IMAGE', 'REVIEW', 5),
(9, 'https://res.cloudinary.com/sample-cloud/image/upload/v1712577614/tennis-court-management/reviews/review_4.jpg', 'IMAGE', 'REVIEW', 6),
(10, 'https://res.cloudinary.com/sample-cloud/image/upload/v1712577615/tennis-court-management/reviews/review_5.jpg', 'IMAGE', 'REVIEW', 9);



