-- Networking module tables (applied automatically on server start via migrate.js)

CREATE TABLE IF NOT EXISTS networking_job_seekers (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  given_name VARCHAR(150) NOT NULL,
  citizenship VARCHAR(150) NOT NULL,
  authorized_countries VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  telephone VARCHAR(40) NOT NULL,
  hse_experience TEXT NOT NULL,
  cv_file_path VARCHAR(500) NOT NULL,
  credentials_file_path VARCHAR(500) NOT NULL,
  advertise_text TEXT NULL,
  feedback_text TEXT NULL,
  feedback_name VARCHAR(150) NULL,
  feedback_country VARCHAR(10) NULL,
  feedback_email VARCHAR(255) NULL,
  feedback_phone VARCHAR(40) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_networking_job_seekers_email (email),
  KEY idx_networking_job_seekers_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS networking_recruiters (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_name VARCHAR(200) NOT NULL,
  contact_person VARCHAR(150) NOT NULL,
  job_position VARCHAR(200) NOT NULL,
  duration VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  job_description TEXT NOT NULL,
  job_location VARCHAR(200) NOT NULL,
  requirement TEXT NOT NULL,
  province_city VARCHAR(150) NOT NULL,
  telephone VARCHAR(40) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_networking_recruiters_email (email),
  KEY idx_networking_recruiters_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
