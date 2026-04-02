INSERT INTO users (username, email, password, first_name, last_name, phone_number, role)
VALUES ('admin', 'admin@tennis.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjqQBWRQAROMPabcdef', 'Admin', 'System', '0123456789', 'ADMIN');

INSERT INTO courts (name, address, description, price_per_hour, image_url, is_active)
VALUES
    ('San A1', '123 Duong ABC, Quan 1', 'San tennis tieu chuan quoc te', 150000.00, '/images/court-a1.jpg', true),
    ('San A2', '123 Duong ABC, Quan 1', 'San tennis trong nha co dieu hoa', 200000.00, '/images/court-a2.jpg', true),
    ('San B1', '456 Duong XYZ, Quan 2', 'San tennis mat co nhan tao', 180000.00, '/images/court-b1.jpg', true);

INSERT INTO promotions (code, discount_percent, valid_from, valid_until, usage_limit, is_active)
VALUES
    ('NEWUSER10', 10.0, '2026-01-01', '2026-12-31', 100, true),
    ('SUMMER20', 20.0, '2026-06-01', '2026-08-31', 50, true);
