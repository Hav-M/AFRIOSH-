-- Delivery mode per enrollment (user_id column is ensured by legacy migrate.js)

ALTER TABLE `training_enrollments`
  ADD COLUMN `delivery_mode` ENUM('classroom', 'elearning', 'webinar') NOT NULL DEFAULT 'classroom';
