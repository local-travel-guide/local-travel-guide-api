USE cambodia_travel_guide;

ALTER TABLE accounts
  MODIFY COLUMN password_hash VARCHAR(200) NOT NULL;
