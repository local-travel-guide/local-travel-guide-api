CREATE DATABASE IF NOT EXISTS cambodia_travel_guide
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cambodia_travel_guide;

DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS account_favorites;
DROP TABLE IF EXISTS auth_sessions;
DROP TABLE IF EXISTS accounts;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS destinations;
DROP TABLE IF EXISTS guides;
DROP TABLE IF EXISTS provinces;

CREATE TABLE provinces (
  id INT NOT NULL,
  code VARCHAR(8) NOT NULL,
  name VARCHAR(100) NOT NULL,
  name_km VARCHAR(150) NOT NULL,
  is_capital TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_provinces_code (code),
  CONSTRAINT chk_provinces_is_capital CHECK (is_capital IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE destinations (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  name_km VARCHAR(150) NULL,
  province_id INT NOT NULL,
  category ENUM('temple','beach','mountain','waterfall','culture','nature','other') NOT NULL,
  description TEXT NOT NULL,
  description_km TEXT NULL,
  image_url VARCHAR(255) NULL,
  map_url VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_destinations_province_id (province_id),
  CONSTRAINT fk_destinations_province
    FOREIGN KEY (province_id) REFERENCES provinces(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE reviews (
  id INT NOT NULL AUTO_INCREMENT,
  destination_id INT NOT NULL,
  author_name VARCHAR(100) NOT NULL,
  rating TINYINT NOT NULL,
  comment TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_reviews_destination_id (destination_id),
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT fk_reviews_destination
    FOREIGN KEY (destination_id) REFERENCES destinations(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE guides (
  id INT NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(150) NOT NULL,
  full_name_km VARCHAR(150) NULL,
  province_id INT NOT NULL,
  languages VARCHAR(50) NOT NULL,
  years_experience TINYINT UNSIGNED NOT NULL,
  bio_en TEXT NOT NULL,
  bio_km TEXT NULL,
  price_half_day DECIMAL(8,2) NOT NULL,
  price_full_day DECIMAL(8,2) NOT NULL,
  multi_day_discount_percent TINYINT UNSIGNED NOT NULL DEFAULT 10,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  INDEX idx_guides_province_id (province_id),
  CONSTRAINT chk_guides_experience CHECK (years_experience BETWEEN 0 AND 60),
  CONSTRAINT chk_guides_half_day_price CHECK (price_half_day BETWEEN 1 AND 1000),
  CONSTRAINT chk_guides_full_day_price CHECK (
    price_full_day BETWEEN price_half_day AND 1000
  ),
  CONSTRAINT chk_guides_discount CHECK (multi_day_discount_percent BETWEEN 0 AND 50),
  CONSTRAINT chk_guides_is_active CHECK (is_active IN (0, 1)),
  CONSTRAINT chk_guides_is_demo CHECK (is_demo IN (0, 1)),
  CONSTRAINT fk_guides_province
    FOREIGN KEY (province_id) REFERENCES provinces(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE accounts (
  id INT NOT NULL AUTO_INCREMENT,
  email VARCHAR(254) NOT NULL,
  password_hash VARCHAR(200) NOT NULL,
  role ENUM('customer','guide') NOT NULL,
  display_name VARCHAR(100) NULL,
  customer_phone VARCHAR(30) NULL,
  guide_id INT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  must_change_password TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_accounts_email (email),
  UNIQUE KEY uq_accounts_guide (guide_id),
  CONSTRAINT chk_accounts_is_active CHECK (is_active IN (0, 1)),
  CONSTRAINT chk_accounts_must_change_password CHECK (must_change_password IN (0, 1)),
  CONSTRAINT fk_accounts_guide
    FOREIGN KEY (guide_id) REFERENCES guides(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE auth_sessions (
  id BIGINT NOT NULL AUTO_INCREMENT,
  account_id INT NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_auth_sessions_token_hash (token_hash),
  INDEX idx_auth_sessions_expiration (expires_at),
  CONSTRAINT fk_auth_sessions_account
    FOREIGN KEY (account_id) REFERENCES accounts(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE account_favorites (
  account_id INT NOT NULL,
  destination_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (account_id, destination_id),
  INDEX idx_account_favorites_destination_id (destination_id),
  CONSTRAINT fk_account_favorites_account
    FOREIGN KEY (account_id) REFERENCES accounts(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_account_favorites_destination
    FOREIGN KEY (destination_id) REFERENCES destinations(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE bookings (
  id INT NOT NULL AUTO_INCREMENT,
  code VARCHAR(12) NOT NULL,
  account_id INT NULL,
  guide_id INT NOT NULL,
  destination_id INT NOT NULL,
  customer_name VARCHAR(100) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  customer_email VARCHAR(254) NULL,
  group_size TINYINT UNSIGNED NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  session ENUM('morning','afternoon','full_day') NOT NULL,
  total_price DECIMAL(8,2) NOT NULL,
  status ENUM('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
  note VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_bookings_code (code),
  INDEX idx_bookings_guide_dates (guide_id, start_date, end_date),
  INDEX idx_bookings_account_id (account_id),
  CONSTRAINT chk_bookings_group_size CHECK (group_size BETWEEN 1 AND 15),
  CONSTRAINT chk_bookings_date_order CHECK (end_date >= start_date),
  CONSTRAINT fk_bookings_guide
    FOREIGN KEY (guide_id) REFERENCES guides(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_bookings_destination
    FOREIGN KEY (destination_id) REFERENCES destinations(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_bookings_account
    FOREIGN KEY (account_id) REFERENCES accounts(id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
