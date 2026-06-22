-- Consulting & PPE inquiry tables (applied automatically on server start via migrate.js)

CREATE TABLE IF NOT EXISTS consulting_inquiries (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  service_id VARCHAR(100) NULL,
  delivery_mode VARCHAR(50) NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  organization VARCHAR(200) NULL,
  role_title VARCHAR(150) NULL,
  project_description TEXT NULL,
  preferred_timeline VARCHAR(100) NULL,
  status ENUM('new', 'reviewed', 'contacted', 'archived') NOT NULL DEFAULT 'new',
  admin_notes TEXT NULL,
  reviewed_by INT UNSIGNED NULL,
  reviewed_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_consulting_inquiries_email (email),
  KEY idx_consulting_inquiries_status (status),
  KEY idx_consulting_inquiries_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ppe_inquiries (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  item_name VARCHAR(200) NULL,
  item_category VARCHAR(100) NULL,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  company VARCHAR(200) NULL,
  quantity VARCHAR(100) NULL,
  message TEXT NULL,
  status ENUM('new', 'reviewed', 'contacted', 'archived') NOT NULL DEFAULT 'new',
  admin_notes TEXT NULL,
  reviewed_by INT UNSIGNED NULL,
  reviewed_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_ppe_inquiries_email (email),
  KEY idx_ppe_inquiries_status (status),
  KEY idx_ppe_inquiries_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
