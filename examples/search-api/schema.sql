-- Table used by the search API examples (MySQL 8).
CREATE TABLE customers (
  id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(120) NOT NULL,
  email   VARCHAR(190) NOT NULL,
  phone   VARCHAR(30)  NULL,
  city    VARCHAR(80)  NULL,
  company VARCHAR(120) NULL,
  INDEX idx_customers_name (name)  -- serves startsWith (name LIKE 'go%'); contains/endsWith scan
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;  -- _ci: case-insensitive search
