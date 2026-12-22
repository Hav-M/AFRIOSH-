-- Digital training certificates: trainer role and approval status, admin lists
-- (trainings, partners, locations), trainee records, history and site settings.
-- Adds tables and columns only; no existing data is changed or removed.
-- AlterTable
ALTER TABLE `users` ADD COLUMN `trainer_reviewed_at` DATETIME(3) NULL,
    ADD COLUMN `trainer_reviewed_by` INTEGER UNSIGNED NULL,
    ADD COLUMN `trainer_status` ENUM('pending', 'approved', 'rejected') NULL,
    MODIFY `role` ENUM('admin', 'staff', 'user', 'trainer') NOT NULL DEFAULT 'user';

-- CreateTable
CREATE TABLE `cert_trainings` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(200) NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `subtitle` VARCHAR(255) NULL,
    `components` JSON NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `cert_trainings_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cert_partners` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(200) NOT NULL,
    `logo_path` VARCHAR(500) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `cert_partners_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cert_locations` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(200) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `cert_locations_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cert_batches` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `trainer_id` INTEGER UNSIGNED NOT NULL,
    `training_id` INTEGER UNSIGNED NULL,
    `training_name` VARCHAR(200) NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `subtitle` VARCHAR(255) NULL,
    `components` JSON NOT NULL,
    `partner_id` INTEGER UNSIGNED NULL,
    `location` VARCHAR(200) NOT NULL,
    `training_date` DATE NOT NULL,
    `issue_date` DATE NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `cert_batches_trainer_id_idx`(`trainer_id`),
    INDEX `cert_batches_training_date_idx`(`training_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cert_records` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `batch_id` INTEGER UNSIGNED NOT NULL,
    `trainee_name` VARCHAR(150) NOT NULL,
    `trainee_email` VARCHAR(255) NOT NULL,
    `company` VARCHAR(200) NOT NULL,
    `result` ENUM('passed', 'not_passed') NOT NULL,
    `status` ENUM('submitted', 'returned', 'approved') NOT NULL DEFAULT 'submitted',
    `return_comment` TEXT NULL,
    `submitted_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `certificate_number` VARCHAR(60) NULL,
    `expiry_date` DATE NULL,
    `no_expiry` BOOLEAN NOT NULL DEFAULT false,
    `verify_code` VARCHAR(20) NULL,
    `approved_at` DATETIME(3) NULL,
    `approved_by` INTEGER UNSIGNED NULL,
    `issued_data` JSON NULL,
    `pdf_path` VARCHAR(500) NULL,
    `revoked_at` DATETIME(3) NULL,
    `revoked_by` INTEGER UNSIGNED NULL,
    `revoke_reason` TEXT NULL,
    `email_status` ENUM('pending', 'sent', 'failed', 'not_configured') NULL,
    `email_error` VARCHAR(500) NULL,
    `email_sent_at` DATETIME(3) NULL,
    `email_send_count` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `cert_records_certificate_number_key`(`certificate_number`),
    UNIQUE INDEX `cert_records_verify_code_key`(`verify_code`),
    INDEX `cert_records_batch_id_idx`(`batch_id`),
    INDEX `cert_records_status_idx`(`status`),
    INDEX `cert_records_trainee_email_idx`(`trainee_email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cert_events` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `record_id` INTEGER UNSIGNED NULL,
    `batch_id` INTEGER UNSIGNED NULL,
    `actor_id` INTEGER UNSIGNED NULL,
    `action` VARCHAR(40) NOT NULL,
    `note` TEXT NULL,
    `changes` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `cert_events_record_id_idx`(`record_id`),
    INDEX `cert_events_batch_id_idx`(`batch_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `app_settings` (
    `key` VARCHAR(100) NOT NULL,
    `value` TEXT NOT NULL,
    `updated_at` DATETIME(3) NOT NULL,
    `updated_by` INTEGER UNSIGNED NULL,

    PRIMARY KEY (`key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `users_role_trainer_status_idx` ON `users`(`role`, `trainer_status`);

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_trainer_reviewed_by_fkey` FOREIGN KEY (`trainer_reviewed_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cert_batches` ADD CONSTRAINT `cert_batches_trainer_id_fkey` FOREIGN KEY (`trainer_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cert_batches` ADD CONSTRAINT `cert_batches_training_id_fkey` FOREIGN KEY (`training_id`) REFERENCES `cert_trainings`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cert_batches` ADD CONSTRAINT `cert_batches_partner_id_fkey` FOREIGN KEY (`partner_id`) REFERENCES `cert_partners`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cert_records` ADD CONSTRAINT `cert_records_batch_id_fkey` FOREIGN KEY (`batch_id`) REFERENCES `cert_batches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cert_records` ADD CONSTRAINT `cert_records_approved_by_fkey` FOREIGN KEY (`approved_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cert_records` ADD CONSTRAINT `cert_records_revoked_by_fkey` FOREIGN KEY (`revoked_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cert_events` ADD CONSTRAINT `cert_events_record_id_fkey` FOREIGN KEY (`record_id`) REFERENCES `cert_records`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cert_events` ADD CONSTRAINT `cert_events_batch_id_fkey` FOREIGN KEY (`batch_id`) REFERENCES `cert_batches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cert_events` ADD CONSTRAINT `cert_events_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `app_settings` ADD CONSTRAINT `app_settings_updated_by_fkey` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
