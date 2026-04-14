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
(1, 'Chào mừng Tân Thủ', 'WELCOME10', 'PERCENTAGE', 10.0, 0, 'UNLIMITED', '2024-01-01', NULL, 1, 'ACTIVE'),
(2, 'KHUYẾN MÃI HÈ rực rỡ', 'SUMMER20', 'PERCENTAGE', 20.0, 500000, 'UNLIMITED', '2024-06-01', '2024-08-31', 1, 'ACTIVE'),
(3, 'Thể thao bền bỉ (Hằng tuần)', 'TENNISFAST', 'FIXED_AMOUNT', 50000, 200000, 'UNLIMITED', '2024-01-01', NULL, 1, 'ACTIVE'),
(4, 'Cuối tuần vui vẻ', 'WEEKEND5', 'PERCENTAGE', 5.0, 0, 'UNLIMITED', '2024-01-01', NULL, 1, 'ACTIVE'),
(5, 'Ưu đãi Sinh Viên', 'STUDENT25', 'PERCENTAGE', 25.0, 0, 'UNLIMITED', '2024-01-01', NULL, 0, 'ACTIVE'),
(6, 'Duy nhất hôm nay', 'PRO30', 'PERCENTAGE', 30.0, 0, 'LIMITED', '2024-04-01', '2024-04-30', 1, 'ACTIVE'),
(7, 'Cú đêm (22h-0h)', 'MIDNIGHT', 'FIXED_AMOUNT', 100000, 300000, 'LIMITED', '2024-01-01', NULL, 1, 'ACTIVE'),
(8, 'Tri ân khách hàng VIP', 'LUCKY99', 'PERCENTAGE', 99.0, 1000000, 'LIMITED', '2024-01-01', '2024-01-31', 0, 'ACTIVE'),
(9, 'Bảo trì hệ thống (Tạm khóa)', 'FREESLOT', 'PERCENTAGE', 100.0, 0, 'UNLIMITED', '2024-01-01', NULL, 1, 'INACTIVE'),
(10, 'Khai trương cơ sở mới', 'GRANDOPEN', 'PERCENTAGE', 50.0, 0, 'LIMITED', '2024-04-01', '2024-04-30', 1, 'ACTIVE');

-- 2. Insert 6 Users (Required for Bookings & Reviews)
INSERT INTO users (user_id, username, email, password, first_name, last_name, phone_number, role) 
VALUES 
(1, 'admin', 'admin@tennis.com', '$2a$10$Xk.v/P/U6P.vUoGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvG', 'Admin', 'User', '0123456789', 'ADMIN'),
(2, 'user1', 'user1@gmail.com', '$2a$10$Xk.v/P/U6P.vUoGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvG', 'Nguyen', 'An', '0987654321', 'USER'),
(3, 'user2', 'user2@gmail.com', '$2a$10$Xk.v/P/U6P.vUoGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvG', 'Tran', 'Binh', '0987654322', 'USER'),
(4, 'user3', 'user3@gmail.com', '$2a$10$Xk.v/P/U6P.vUoGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvG', 'Le', 'Chi', '0987654323', 'USER'),
(5, 'user4', 'user5@gmail.com', '$2a$10$Xk.v/P/U6P.vUoGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvG', 'Pham', 'Dung', '0987654324', 'USER'),
(6, 'user5', 'user6@gmail.com', '$2a$10$Xk.v/P/U6P.vUoGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvGvG', 'Hoang', 'Em', '0987654325', 'USER');


-- 4. Insert 12 Bookings
INSERT INTO bookings (id, user_id, court_id, start_time, end_time, total_price, status, note) 
VALUES 
(1, 2, 1, '2024-04-07 08:00:00', '2024-04-07 10:00:00', 300000, 'COMPLETED', 'Buổi tập sáng'),
(2, 3, 2, '2024-04-07 15:00:00', '2024-04-07 17:00:00', 400000, 'COMPLETED', 'Trận đấu giao hữu'),
(3, 4, 3, '2024-04-08 19:00:00', '2024-04-08 21:00:00', 600000, 'CONFIRMED', 'Chơi đêm dưới đèn'),
(4, 6, 4, '2024-04-09 10:00:00', '2024-04-09 11:30:00', 270000, 'PENDING', 'Tập một mình'),
(5, 2, 5, '2024-04-10 16:00:00', '2024-04-10 18:00:00', 500000, 'CONFIRMED', 'Team building'),
(6, 3, 1, '2024-04-05 09:00:00', '2024-04-05 11:00:00', 300000, 'COMPLETED', 'Tập cuối tuần'),
(7, 4, 2, '2024-04-06 14:00:00', '2024-04-06 15:00:00', 200000, 'COMPLETED', 'Đánh đơn'),
(8, 6, 3, '2024-04-03 18:00:00', '2024-04-03 20:00:00', 600000, 'COMPLETED', 'Sân đẹp nhất'),
(9, 2, 4, '2024-04-02 07:00:00', '2024-04-02 09:00:00', 360000, 'COMPLETED', 'Sáng sớm cho khỏe'),
(10, 3, 5, '2024-04-01 19:00:00', '2024-04-01 21:00:00', 500000, 'COMPLETED', 'Danh doi cuoi ngay'),
(11, 2, 1, '2024-04-11 08:00:00', '2024-04-11 09:00:00', 150000, 'COMPLETED', 'Bo sung cho review'),
(12, 6, 5, '2024-04-11 17:00:00', '2024-04-11 19:00:00', 500000, 'COMPLETED', 'Bo sung cho review');

-- 5. Insert 10 Reviews
INSERT INTO reviews (id, user_id, court_id, booking_id, rating, comment) 
VALUES 
(1, 2, 1, 1, 5, 'Sân rất tốt, giá cả phải chăng, nhân viên nhiệt tình hỗ trợ.'),
(2, 3, 2, 2, 4, 'Mặt sân clay hơi trơn nhưng sạch sẽ. Có chỗ ngồi nghỉ mát mẻ.'),
(3, 3, 1, 6, 5, 'Lần thứ 2 chơi ở đây, vẫn rất ổn. Mặt sân bền.'),
(4, 4, 2, 7, 3, 'Hơi xa trung tâm một chút, nhưng chất lượng sân bù lại được.'),
(5, 2, 4, 9, 5, 'Trải nghiệm đất nện tuyệt vời, sân Thủy Lợi duy nhất có loại này!'),
(6, 6, 3, 8, 5, 'Sân Mỹ Đình đúng đẳng cấp VIP, đèn sáng trưng, rất hài lòng.'),
(7, 3, 5, 10, 4, 'Sân Cầu Giấy rộng rải, bãi gửi xe thoải mái, giá hơi cao.'),
(8, 2, 1, 11, 2, 'Hôm nay trời mưa nên sân hơi trơn, hy vọng lần sau tốt hơn.'),
(9, 4, 3, 3, 5, 'Tuyệt vời, sẽ còn quay lại nhiều lần.'),
(10, 6, 5, 12, 4, 'Review này không có ảnh nhưng sân rất đẹp nhé mọi người.');

-- 6. Insert Images
DELETE FROM images;
-- Cloudinary sample URLs (replace 'sample-cloud' and paths with your real assets if needed)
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



