-- Active: 1771890011053@@127.0.0.1@3306@afriosh
CREATE DATABASE IF NOT EXISTS afriosh;
USE afriosh;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'staff', 'user') NOT NULL DEFAULT 'user',
  last_login_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY unique_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_messages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(40) NULL,
  company VARCHAR(200) NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Default admin: admin@afriosh.com / Admin@12345 (change after first login in production)
INSERT INTO users (first_name, last_name, email, password_hash, role)
SELECT 'Admin', 'User', 'admin@afriosh.com', '$2b$10$pIdT.Z6uG3VE.0XWXefTZeUOzGHos.95bDFYKCf8BhAwlO8x5X8rq', 'admin'
WHERE NOT EXISTS (
  SELECT 1 FROM users WHERE email = 'admin@afriosh.com'
);

-- Training tables: see training_schema.sql (applied automatically on server start via migrate.js)
