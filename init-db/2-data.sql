SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- Insert 5 Courts
INSERT INTO courts (id, name, address, description, price_per_hour, surface_type, is_active, is_deleted) 
VALUES 
(1, 'Sân Sinh Viên', 'Số 1, Đại Cồ Việt, Hai Bà Trưng, Hà Nội', 'Sân chất lượng cao dành cho thi đấu nghiệp dư', 150000, 'HARD', 1, 0),
(2, 'Sân Bách Khoa', 'Số 2, Trần Đại Nghĩa, Hai Bà Trưng, Hà Nội', 'Khu vực yên tĩnh, có mái che', 200000, 'CLAY', 1, 0),
(3, 'Sân Mỹ Đình', 'Lê Đức Thọ, Nam Từ Liêm, Hà Nội', 'Sân tennis tiêu chuẩn VIP', 300000, 'GRASS', 1, 0),
(4, 'Sân Thủy Lợi', 'Chùa Bộc, Đống Đa, Hà Nội', 'Sân mặt đất nện độc đáo', 180000, 'CLAY', 1, 0),
(5, 'Sân Cầu Giấy', 'Dịch Vọng, Cầu Giấy, Hà Nội', 'Khuôn viên rộng rãi, thoáng mát, có bãi để xe', 250000, 'HARD', 1, 0);

-- Insert 5 Images for the 5 courts above (Polymorphic Mapping)
INSERT INTO images (id, url, media_type, entity_type, entity_id) 
VALUES 
(1, 'images/courts/image_1.jpg', 'IMAGE', 'COURT', 1),
(2, 'images/courts/image_2.jpg', 'IMAGE', 'COURT', 2),
(3, 'images/courts/image_3.jpg', 'IMAGE', 'COURT', 3),
(4, 'images/courts/image_4.jpg', 'IMAGE', 'COURT', 4),
(5, 'images/courts/image_5.jpg', 'IMAGE', 'COURT', 5);
