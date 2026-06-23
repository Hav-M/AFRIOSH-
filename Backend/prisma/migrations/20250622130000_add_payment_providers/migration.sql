-- Payment gateway management + enrollment link to providers

CREATE TABLE IF NOT EXISTS `payment_categories` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `type` ENUM('bank', 'mobile', 'chapa') NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(80) NOT NULL,
    `description` TEXT NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    UNIQUE INDEX `payment_categories_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payment_providers` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `category_id` INTEGER UNSIGNED NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `slug` VARCHAR(80) NOT NULL,
    `logo_path` VARCHAR(500) NULL,
    `bank_name` VARCHAR(120) NULL,
    `account_holder` VARCHAR(200) NULL,
    `account_number` VARCHAR(120) NULL,
    `branch_name` VARCHAR(120) NULL,
    `swift_code` VARCHAR(50) NULL,
    `wallet_number` VARCHAR(40) NULL,
    `instructions` TEXT NULL,
    `requires_proof` BOOLEAN NOT NULL DEFAULT true,
    `is_instant` BOOLEAN NOT NULL DEFAULT false,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    UNIQUE INDEX `payment_providers_slug_key`(`slug`),
    INDEX `payment_providers_category_id_idx`(`category_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `payment_providers`
    ADD CONSTRAINT `payment_providers_category_id_fkey`
    FOREIGN KEY (`category_id`) REFERENCES `payment_categories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `training_enrollments`
    ADD COLUMN `payment_provider_id` INTEGER UNSIGNED NULL;

ALTER TABLE `training_enrollments`
    ADD CONSTRAINT `training_enrollments_payment_provider_id_fkey`
    FOREIGN KEY (`payment_provider_id`) REFERENCES `payment_providers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX `training_enrollments_payment_provider_id_idx` ON `training_enrollments`(`payment_provider_id`);
