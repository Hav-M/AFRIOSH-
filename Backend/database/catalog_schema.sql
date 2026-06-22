-- Public marketing catalog (training + consulting services, PPE products).
-- Admin-managed; drives the public browse/detail pages. Kept separate from the
-- enrollment-bound training_courses/sessions and linked by slug. Applied
-- automatically on server start via migrate.js.

CREATE TABLE IF NOT EXISTS catalog_services (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(100) NOT NULL,
  type ENUM('training', 'consulting') NOT NULL,
  title VARCHAR(255) NOT NULL,
  title_lines JSON NULL,
  image_url VARCHAR(1000) NULL,
  show_hazard_icon TINYINT(1) NOT NULL DEFAULT 0,
  tagline VARCHAR(500) NULL,
  duration VARCHAR(120) NULL,
  format VARCHAR(150) NULL,
  level VARCHAR(120) NULL,
  certificate VARCHAR(120) NULL,
  language VARCHAR(120) NULL,
  target_audience TEXT NULL,
  delivery_modes JSON NULL,
  key_points JSON NULL,
  overview JSON NULL,
  objectives JSON NULL,
  modules JSON NULL,
  includes JSON NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY unique_catalog_services_slug (slug),
  KEY idx_catalog_services_type (type),
  KEY idx_catalog_services_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ppe_products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255) NULL,
  standard VARCHAR(255) NULL,
  description TEXT NULL,
  image_url VARCHAR(1000) NULL,
  specs JSON NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  in_stock TINYINT(1) NOT NULL DEFAULT 1,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY unique_ppe_products_slug (slug),
  KEY idx_ppe_products_category (category),
  KEY idx_ppe_products_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
