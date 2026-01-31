-- ============================================================
-- TENNIS COURT MANAGEMENT SYSTEM - DATABASE SCHEMA (PostgreSQL/Supabase)
-- Compatible with: Supabase (PostgreSQL)
-- ============================================================

-- ============================================================
-- BƯỚC 1: XÓA TẤT CẢ BẢNG CŨ (theo thứ tự dependency)
-- ============================================================
DROP TABLE IF EXISTS promotions CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS courts CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================
-- BƯỚC 2: TẠO BẢNG MỚI
-- ============================================================

-- TABLE: users
CREATE TABLE users (
    user_id BIGSERIAL PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    phone_number VARCHAR(20),
    role VARCHAR(20) DEFAULT 'CUSTOMER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLE: courts
CREATE TABLE courts (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255),
    description TEXT,
    price_per_hour DOUBLE PRECISION NOT NULL,
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLE: bookings
CREATE TABLE bookings (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    court_id BIGINT NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    total_price DOUBLE PRECISION,
    status VARCHAR(20) DEFAULT 'PENDING',
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_bookings_court FOREIGN KEY (court_id) REFERENCES courts(id) ON DELETE CASCADE
);

-- TABLE: payments
CREATE TABLE payments (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    amount DOUBLE PRECISION NOT NULL,
    transaction_id VARCHAR(100),
    status VARCHAR(20) DEFAULT 'PENDING',
    method VARCHAR(50) DEFAULT 'MoMo',
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- TABLE: reviews
CREATE TABLE reviews (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    court_id BIGINT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_court FOREIGN KEY (court_id) REFERENCES courts(id) ON DELETE CASCADE
);

-- TABLE: promotions
CREATE TABLE promotions (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    discount_percent DOUBLE PRECISION,
    valid_from TIMESTAMP,
    valid_until TIMESTAMP,
    usage_limit INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- BƯỚC 3: TẠO INDEXES
-- ============================================================
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_courts_name ON courts(name);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_court_id ON bookings(court_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_payments_booking_id ON payments(booking_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_court_id ON reviews(court_id);
CREATE INDEX idx_promotions_code ON promotions(code);

-- ============================================================
-- BƯỚC 4: SAMPLE DATA
-- ============================================================
INSERT INTO users (username, email, password, first_name, last_name, phone_number, role)
VALUES ('admin', 'admin@tennis.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjqQBWRQAROMPabcdef', 'Admin', 'System', '0123456789', 'ADMIN');

INSERT INTO courts (name, address, description, price_per_hour, image_url, is_active)
VALUES
    ('Sân A1', '123 Đường ABC, Quận 1', 'Sân tennis tiêu chuẩn quốc tế', 150000.00, '/images/court-a1.jpg', true),
    ('Sân A2', '123 Đường ABC, Quận 1', 'Sân tennis trong nhà có điều hòa', 200000.00, '/images/court-a2.jpg', true),
    ('Sân B1', '456 Đường XYZ, Quận 2', 'Sân tennis mặt cỏ nhân tạo', 180000.00, '/images/court-b1.jpg', true);

INSERT INTO promotions (code, discount_percent, valid_from, valid_until, usage_limit, is_active)
VALUES
    ('NEWUSER10', 10.0, '2026-01-01', '2026-12-31', 100, true),
    ('SUMMER20', 20.0, '2026-06-01', '2026-08-31', 50, true);

