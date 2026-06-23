-- Flatten payment categories + providers into payment_methods

CREATE TABLE `payment_methods` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `type` ENUM('bank', 'mobile', 'chapa') NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `logo_path` VARCHAR(500) NULL,
    `bank_name` VARCHAR(120) NULL,
    `account_holder` VARCHAR(200) NULL,
    `account_number` VARCHAR(120) NULL,
    `wallet_number` VARCHAR(40) NULL,
    `requires_proof` BOOLEAN NOT NULL DEFAULT true,
    `is_instant` BOOLEAN NOT NULL DEFAULT false,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `payment_methods` (
    `id`, `type`, `name`, `logo_path`, `bank_name`, `account_holder`, `account_number`,
    `wallet_number`, `requires_proof`, `is_instant`, `is_active`, `sort_order`, `created_at`, `updated_at`
)
SELECT
    p.`id`,
    c.`type`,
    p.`name`,
    p.`logo_path`,
    p.`bank_name`,
    p.`account_holder`,
    p.`account_number`,
    p.`wallet_number`,
    p.`requires_proof`,
    p.`is_instant`,
    p.`is_active`,
    p.`sort_order`,
    p.`created_at`,
    p.`updated_at`
FROM `payment_providers` p
INNER JOIN `payment_categories` c ON c.`id` = p.`category_id`;

ALTER TABLE `training_enrollments` ADD COLUMN `payment_method_id` INTEGER UNSIGNED NULL;

UPDATE `training_enrollments`
SET `payment_method_id` = `payment_provider_id`
WHERE `payment_provider_id` IS NOT NULL;

ALTER TABLE `training_enrollments`
    DROP FOREIGN KEY `training_enrollments_payment_provider_id_fkey`;

DROP INDEX `training_enrollments_payment_provider_id_idx` ON `training_enrollments`;

ALTER TABLE `training_enrollments` DROP COLUMN `payment_provider_id`;

CREATE INDEX `training_enrollments_payment_method_id_idx` ON `training_enrollments`(`payment_method_id`);

ALTER TABLE `training_enrollments`
    ADD CONSTRAINT `training_enrollments_payment_method_id_fkey`
    FOREIGN KEY (`payment_method_id`) REFERENCES `payment_methods`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

DROP TABLE `payment_providers`;
DROP TABLE `payment_categories`;
