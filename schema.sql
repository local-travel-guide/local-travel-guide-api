CREATE DATABASE IF NOT EXISTS travel_guide CHARACTER SET utf8mb4;
USE travel_guide;

CREATE TABLE IF NOT EXISTS provinces (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS destinations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  province_id INT NOT NULL,
  category ENUM('temple','beach','mountain','waterfall','culture','nature','other') NOT NULL,
  description TEXT NOT NULL,
  image_url VARCHAR(500),
  map_url VARCHAR(500),
  FOREIGN KEY (province_id) REFERENCES provinces(id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  destination_id INT NOT NULL,
  author_name VARCHAR(100) NOT NULL,
  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
);

INSERT IGNORE INTO provinces (id, name) VALUES
(1,'Banteay Meanchey'),(2,'Battambang'),(3,'Kampong Cham'),(4,'Kampong Chhnang'),
(5,'Kampong Speu'),(6,'Kampong Thom'),(7,'Kampot'),(8,'Kandal'),(9,'Kep'),
(10,'Koh Kong'),(11,'Kratie'),(12,'Mondulkiri'),(13,'Oddar Meanchey'),(14,'Pailin'),
(15,'Phnom Penh'),(16,'Preah Sihanouk'),(17,'Preah Vihear'),(18,'Prey Veng'),
(19,'Pursat'),(20,'Ratanakiri'),(21,'Siem Reap'),(22,'Stung Treng'),
(23,'Svay Rieng'),(24,'Takeo'),(25,'Tboung Khmum');

INSERT IGNORE INTO destinations (id, name, province_id, category, description)
VALUES (1,'Angkor Wat',21,'temple','The largest religious monument in the world.');