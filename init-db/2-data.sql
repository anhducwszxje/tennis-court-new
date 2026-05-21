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

-- 2. Insert 19 Additional Courts
INSERT INTO courts (name, address, description, price_per_hour, surface_type, is_active, is_deleted) VALUES
('Sân Đại Lộ Xanh', '12 Phạm Hùng, Nam Từ Liêm, Hà Nội', 'Sân ngoài trời mặt cứng, phối màu xanh dương theo bố cục sân thi đấu tiêu chuẩn.', 240000, 'HARD', 1, 0),
('Sân Câu Lạc Bộ', '88 Nguyễn Hữu Cảnh, Bình Thạnh, TP. Hồ Chí Minh', 'Không gian sân mở, phù hợp đánh cặp buổi chiều.', 260000, 'HARD', 1, 0),
('Cụm Sân Cao Nguyên', '25 Hoàng Văn Thụ, Phường 4, Đà Lạt, Lâm Đồng', 'Cụm nhiều sân ngoài trời, thoáng và mát, phù hợp luyện tập theo nhóm.', 230000, 'SYNTHETIC', 1, 0),
('Sân Tập Chuẩn', '17 Lê Quang Đạo, Mỹ Đình, Hà Nội', 'Bố trí vạch sân rõ, hợp cho lớp cơ bản và luyện giao bóng.', 200000, 'HARD', 1, 0),
('Sân Ánh Đèn Đêm', '3 Lê Duẩn, Hải Châu, Đà Nẵng', 'Phong cách sân thi đấu sự kiện, đèn sáng tốt, phù hợp trận tối.', 320000, 'HARD', 1, 0),
('Sân Chuẩn ITF', '6 Trần Phú, Nha Trang, Khánh Hòa', 'Tỷ lệ sân cân đối, phù hợp luyện bài di chuyển theo kích thước chuẩn.', 210000, 'HARD', 1, 0),
('Sân Thi Đấu Chuẩn', '150 Lạch Tray, Ngô Quyền, Hải Phòng', 'Mặt sân ổn định, độ nảy đều, hợp thi đấu phong trào.', 255000, 'CLAY', 1, 0),
('Sân Đa Năng Mới', '45 Nguyễn Văn Linh, Ninh Kiều, Cần Thơ', 'Sân cải tạo đa năng, phù hợp cả tennis giải trí và lớp căn bản.', 190000, 'SYNTHETIC', 1, 0),
('Sân Phổ Thông', '22 Võ Văn Tần, Thanh Khê, Đà Nẵng', 'Sân dễ chơi, mức giá vừa phải, phù hợp khách đặt giờ lẻ.', 180000, 'CLAY', 1, 0),
('Sân Palm Nắng', '9 Thùy Vân, Vũng Tàu, Bà Rịa - Vũng Tàu', 'Khung cảnh nhiều cây và nắng, hợp đánh sáng sớm hoặc chiều muộn.', 280000, 'GRASS', 1, 0),
('Sân Ven Biển', '35 Trần Phú, Hồng Bàng, Hải Phòng', 'Sân công cộng gọn gàng, phù hợp nhóm bạn và CLB địa phương.', 175000, 'CLAY', 1, 0),
('Cụm Sân Trung Tâm', '101 Nguyễn Trãi, Hà Đông, Hà Nội', 'Cụm nhiều sân liền kề, tiện tổ chức mini tournament.', 295000, 'HARD', 1, 0),
('Sân Công Viên', '60 Điện Biên Phủ, Bình Thạnh, TP. Hồ Chí Minh', 'Sân cạnh công viên, thoáng gió, phù hợp khách chơi cuối tuần.', 220000, 'HARD', 1, 0),
('Sân Phong Trào', '27 Nguyễn Văn Cừ, Ninh Kiều, Cần Thơ', 'Sân tiêu chuẩn phong trào, phù hợp đánh đơn và đánh đôi.', 205000, 'SYNTHETIC', 1, 0),
('Sân Vật Liệu', '14 Bạch Đằng, Hải Châu, Đà Nẵng', 'Mặt sân chú trọng độ bám và thoát nước, phù hợp luyện cường độ cao.', 310000, 'SYNTHETIC', 1, 0),
('Sân Bề Mặt Cứng', '75 Trường Chinh, Thanh Xuân, Hà Nội', 'Mặt sân đồng đều, bật nảy ổn định, thiên về lối đánh cuối sân.', 245000, 'HARD', 1, 0),
('Sân Kỹ Thuật', '55 Phan Chu Trinh, Ninh Kiều, Cần Thơ', 'Sân có độ nảy dễ kiểm soát, phù hợp cả người mới và người chơi lâu năm.', 215000, 'CLAY', 1, 0),
('Sân Chiến Thuật', '8 Nguyễn Du, Quận 1, TP. Hồ Chí Minh', 'Mặt sân cân bằng tốc độ và độ bám, phù hợp tập chiến thuật.', 235000, 'GRASS', 1, 0),
('Sân Kiến Trúc Mở', '120 Võ Nguyên Giáp, Sơn Trà, Đà Nẵng', 'Thiết kế mở, phối màu hiện đại, phù hợp thi đấu giao hữu và chụp ảnh.', 300000, 'HARD', 1, 0);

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
(5, 'https://res.cloudinary.com/sample-cloud/image/upload/v1712577605/tennis-court-management/courts/image_5.jpg', 'IMAGE', 'COURT', 5);

-- 7. Insert Images for Additional Courts
INSERT INTO images (url, media_type, entity_type, entity_id)
SELECT x.image_url, 'IMAGE', 'COURT', c.id
FROM (
    SELECT 'Sân Đại Lộ Xanh' AS court_name, '12 Phạm Hùng, Nam Từ Liêm, Hà Nội' AS court_address, 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351793/tennis-court-management/1N9A7185-1024x683-2680490707_fegvih.jpg' AS image_url UNION ALL
    SELECT 'Sân Câu Lạc Bộ', '88 Nguyễn Hữu Cảnh, Bình Thạnh, TP. Hồ Chí Minh', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351797/tennis-court-management/aee1a92d-217e-4ace-9ae1-c41ef07137eb_vyzqdt.jpg' UNION ALL
    SELECT 'Cụm Sân Cao Nguyên', '25 Hoàng Văn Thụ, Phường 4, Đà Lạt, Lâm Đồng', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351802/tennis-court-management/Canmore-courts-scaled-3546100600_lzfjmc.jpg' UNION ALL
    SELECT 'Sân Tập Chuẩn', '17 Lê Quang Đạo, Mỹ Đình, Hà Nội', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351805/tennis-court-management/Document-3459952656_ynyk2p.jpg' UNION ALL
    SELECT 'Sân Ánh Đèn Đêm', '3 Lê Duẩn, Hải Châu, Đà Nẵng', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351807/tennis-court-management/Dubai-Tennis-2019-WTA-Highlights-Roger-Federer-1-1024x645_d8ra6i.jpg' UNION ALL
    SELECT 'Sân Chuẩn ITF', '6 Trần Phú, Nha Trang, Khánh Hòa', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351810/tennis-court-management/how-large-is-a-tennis-court-1657798701_l7siij.jpg' UNION ALL
    SELECT 'Sân Thi Đấu Chuẩn', '150 Lạch Tray, Ngô Quyền, Hải Phòng', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351814/tennis-court-management/master-systems-courts-tennis-court-1-991x605l-1473366796_cnlp9c.jpg' UNION ALL
    SELECT 'Sân Đa Năng Mới', '45 Nguyễn Văn Linh, Ninh Kiều, Cần Thơ', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351821/tennis-court-management/Noe-Pond-Chatham-NJ-Tennis-to-pickleball-court-conversion-DeShayes-Dream-Courts-scaled-1432245026_pvdhz5.jpg' UNION ALL
    SELECT 'Sân Phổ Thông', '22 Võ Văn Tần, Thanh Khê, Đà Nẵng', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351823/tennis-court-management/OIP-2691265226_xemza2.jpg' UNION ALL
    SELECT 'Sân Palm Nắng', '9 Thùy Vân, Vũng Tàu, Bà Rịa - Vũng Tàu', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351826/tennis-court-management/palm-springs-tennis-courts-single-02-3869721358_p6ucj4.jpg' UNION ALL
    SELECT 'Sân Ven Biển', '35 Trần Phú, Hồng Bàng, Hải Phòng', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351829/tennis-court-management/silivri-ibb-tenis-kortlari-1_kwalvz.jpg' UNION ALL
    SELECT 'Cụm Sân Trung Tâm', '101 Nguyễn Trãi, Hà Đông, Hà Nội', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351834/tennis-court-management/Tennis_Courts_Banner_hksnsn.jpg' UNION ALL
    SELECT 'Sân Công Viên', '60 Điện Biên Phủ, Bình Thạnh, TP. Hồ Chí Minh', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351839/tennis-court-management/tennis_courts_at_the_park-3601730785_hje5ka.jpg' UNION ALL
    SELECT 'Sân Phong Trào', '27 Nguyễn Văn Cừ, Ninh Kiều, Cần Thơ', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351843/tennis-court-management/tennis10_rwsjwa-1975900688_wa2fqb.jpg' UNION ALL
    SELECT 'Sân Vật Liệu', '14 Bạch Đằng, Hải Châu, Đà Nẵng', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351846/tennis-court-management/tennis-court-materials-2304788880_lkh8yy.jpg' UNION ALL
    SELECT 'Sân Bề Mặt Cứng', '75 Trường Chinh, Thanh Xuân, Hà Nội', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351848/tennis-court-management/Tennis-Court-Surfaces-323020363_seuzax.jpg' UNION ALL
    SELECT 'Sân Kỹ Thuật', '55 Phan Chu Trinh, Ninh Kiều, Cần Thơ', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351852/tennis-court-management/types-of-tennis-courts_h2vpki.webp' UNION ALL
    SELECT 'Sân Chiến Thuật', '8 Nguyễn Du, Quận 1, TP. Hồ Chí Minh', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351854/tennis-court-management/types-of-tennis-courts-in-depth-guide-for-every-surface-705x376-1522445087_rmd35j.jpg' UNION ALL
    SELECT 'Sân Kiến Trúc Mở', '120 Võ Nguyên Giáp, Sơn Trà, Đà Nẵng', 'https://res.cloudinary.com/deskwhqvp/image/upload/v1779351856/tennis-court-management/victor-ortiz-GS-tennis-court-cuiaba-brazil-designboom-01-2044303036_hvgejo.jpg'
) x
JOIN courts c ON c.name = x.court_name AND c.address = x.court_address
WHERE NOT EXISTS (
    SELECT 1
    FROM images i
    WHERE i.url = x.image_url
      AND i.entity_type = 'COURT'
);

