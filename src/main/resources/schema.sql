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
    userid BIGSERIAL PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    firstname VARCHAR(50),
    lastname VARCHAR(50),
    phonenumber VARCHAR(20),
    role VARCHAR(20) DEFAULT 'CUSTOMER',
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLE: courts
CREATE TABLE courts (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255),
    description TEXT,
    priceperhour DOUBLE PRECISION NOT NULL,
    imageurl VARCHAR(255),
    isactive BOOLEAN DEFAULT TRUE,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLE: bookings
CREATE TABLE bookings (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    court_id BIGINT NOT NULL,
    starttime TIMESTAMP NOT NULL,
    endtime TIMESTAMP NOT NULL,
    totalprice DOUBLE PRECISION,
    status VARCHAR(20) DEFAULT 'PENDING',
    note TEXT,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(userid) ON DELETE CASCADE,
    CONSTRAINT fk_bookings_court FOREIGN KEY (court_id) REFERENCES courts(id) ON DELETE CASCADE
);

-- TABLE: payments
CREATE TABLE payments (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    amount DOUBLE PRECISION NOT NULL,
    transactionid VARCHAR(100),
    status VARCHAR(20) DEFAULT 'PENDING',
    method VARCHAR(50) DEFAULT 'MoMo',
    paidat TIMESTAMP,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- TABLE: reviews
CREATE TABLE reviews (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    court_id BIGINT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(userid) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_court FOREIGN KEY (court_id) REFERENCES courts(id) ON DELETE CASCADE
);

-- TABLE: promotions
CREATE TABLE promotions (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    discountpercent DOUBLE PRECISION,
    validfrom TIMESTAMP,
    validuntil TIMESTAMP,
    usagelimit INT,
    isactive BOOLEAN DEFAULT TRUE,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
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
INSERT INTO users (username, email, password, firstname, lastname, phonenumber, role)
VALUES ('admin', 'admin@tennis.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjqQBWRQAROMPabcdef', 'Admin', 'System', '0123456789', 'ADMIN');

INSERT INTO courts (name, address, description, priceperhour, imageurl, isactive)
VALUES
    ('Sân A1', '123 Đường ABC, Quận 1', 'Sân tennis tiêu chuẩn quốc tế', 150000.00, '/images/court-a1.jpg', true),
    ('Sân A2', '123 Đường ABC, Quận 1', 'Sân tennis trong nhà có điều hòa', 200000.00, '/images/court-a2.jpg', true),
    ('Sân B1', '456 Đường XYZ, Quận 2', 'Sân tennis mặt cỏ nhân tạo', 180000.00, '/images/court-b1.jpg', true);

INSERT INTO promotions (code, discountpercent, validfrom, validuntil, usagelimit, isactive)
VALUES
    ('NEWUSER10', 10.0, '2026-01-01', '2026-12-31', 100, true),
    ('SUMMER20', 20.0, '2026-06-01', '2026-08-31', 50, true);

