USE cambodia_travel_guide;

ALTER TABLE guides
  ADD COLUMN is_demo TINYINT(1) NOT NULL DEFAULT 0;

UPDATE guides SET is_demo = 1;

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

ALTER TABLE bookings
  ADD COLUMN account_id INT NULL AFTER code,
  ADD INDEX idx_bookings_account_id (account_id),
  ADD CONSTRAINT fk_bookings_account
    FOREIGN KEY (account_id) REFERENCES accounts(id)
    ON DELETE SET NULL;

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
