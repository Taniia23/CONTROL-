-- CreateTable
CREATE TABLE `Equipos` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fecha` VARCHAR(191) NOT NULL,
    `cliente` VARCHAR(191) NOT NULL,
    `movimiento` VARCHAR(191) NOT NULL,
    `codigo` VARCHAR(191) NOT NULL,
    `horometro_inicio` VARCHAR(191) NOT NULL,
    `horometro_fin` VARCHAR(191) NOT NULL,
    `total_horometro` VARCHAR(191) NOT NULL,
    `ubicacion` VARCHAR(191) NOT NULL,
    `operador` VARCHAR(191) NOT NULL,
    `observacion` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
