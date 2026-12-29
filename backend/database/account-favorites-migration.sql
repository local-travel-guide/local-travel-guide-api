USE cambodia_travel_guide;

CREATE TABLE IF NOT EXISTS account_favorites (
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
