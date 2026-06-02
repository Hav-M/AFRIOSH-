-- Training module tables (run after schema.sql or via migrate.js)

CREATE TABLE IF NOT EXISTS training_courses (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(80) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  image_url VARCHAR(500) NULL,
  category VARCHAR(100) NULL,
  duration_label VARCHAR(80) NULL,
  price_amount DECIMAL(12, 2) NULL,
  price_currency CHAR(3) NOT NULL DEFAULT 'ETB',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY unique_training_courses_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS training_sessions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  course_id INT UNSIGNED NOT NULL,
  starts_at DATETIME NOT NULL,
  ends_at DATETIME NULL,
  location VARCHAR(255) NULL,
  max_seats INT UNSIGNED NOT NULL DEFAULT 20,
  seats_reserved INT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('open', 'full', 'cancelled') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_training_sessions_course (course_id),
  KEY idx_training_sessions_starts (starts_at),
  CONSTRAINT fk_training_sessions_course
    FOREIGN KEY (course_id) REFERENCES training_courses (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS training_enrollments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference_code VARCHAR(20) NOT NULL,
  session_id INT UNSIGNED NOT NULL,
  course_id INT UNSIGNED NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  organization VARCHAR(200) NULL,
  role_title VARCHAR(150) NULL,
  note TEXT NULL,
  status ENUM('pending', 'payment_verified', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
  payment_method ENUM('bank', 'chapa', 'mobile') NOT NULL,
  tx_ref VARCHAR(120) NULL,
  proof_file_path VARCHAR(500) NULL,
  chapa_tx_ref VARCHAR(120) NULL,
  assigned_seat VARCHAR(40) NULL,
  reviewed_by INT UNSIGNED NULL,
  reviewed_at TIMESTAMP NULL,
  admin_notes TEXT NULL,
  notified_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY unique_training_enrollments_reference (reference_code),
  KEY idx_training_enrollments_status (status),
  KEY idx_training_enrollments_session (session_id),
  KEY idx_training_enrollments_email (email),
  CONSTRAINT fk_training_enrollments_session
    FOREIGN KEY (session_id) REFERENCES training_sessions (id),
  CONSTRAINT fk_training_enrollments_course
    FOREIGN KEY (course_id) REFERENCES training_courses (id),
  CONSTRAINT fk_training_enrollments_reviewer
    FOREIGN KEY (reviewed_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
