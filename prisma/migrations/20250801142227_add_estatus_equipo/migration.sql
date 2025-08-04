/*
  Warnings:

  - You are about to drop the column `created_at` on the `equipos` table. All the data in the column will be lost.
  - You are about to drop the column `horometro_fin` on the `equipos` table. All the data in the column will be lost.
  - You are about to drop the column `horometro_inicio` on the `equipos` table. All the data in the column will be lost.
  - You are about to drop the column `total_horometro` on the `equipos` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `equipos` table. All the data in the column will be lost.
  - Added the required column `horometroFin` to the `Equipos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `horometroInicio` to the `Equipos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `totalHorometro` to the `Equipos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Equipos` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `equipos` DROP COLUMN `created_at`,
    DROP COLUMN `horometro_fin`,
    DROP COLUMN `horometro_inicio`,
    DROP COLUMN `total_horometro`,
    DROP COLUMN `updated_at`,
    ADD COLUMN `completo` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `estatus` VARCHAR(191) NOT NULL DEFAULT 'BORRADOR',
    ADD COLUMN `horometroFin` VARCHAR(191) NOT NULL,
    ADD COLUMN `horometroInicio` VARCHAR(191) NOT NULL,
    ADD COLUMN `totalHorometro` VARCHAR(191) NOT NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    ADD COLUMN `user_id` INTEGER NULL;

-- CreateTable
CREATE TABLE `roles` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `roles_id_key`(`id`),
    UNIQUE INDEX `roles_nombre_key`(`nombre`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuarios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(191) NOT NULL,
    `nombre_completo` VARCHAR(191) NULL,
    `codigo` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `password` VARCHAR(191) NOT NULL,
    `eliminado` BOOLEAN NOT NULL DEFAULT false,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `role_id` INTEGER NOT NULL,

    UNIQUE INDEX `usuarios_id_key`(`id`),
    UNIQUE INDEX `usuarios_username_key`(`username`),
    INDEX `users_role_id_fkey`(`role_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ChecklistEquipo` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `equipoId` INTEGER NOT NULL,
    `checklist` JSON NOT NULL,
    `fechaExtintor` DATETIME(3) NOT NULL,
    `puntuacion` INTEGER NOT NULL,
    `requiereAccion` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ReporteEquipo` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fecha` VARCHAR(191) NOT NULL,
    `equipo` VARCHAR(191) NOT NULL,
    `tipo` VARCHAR(191) NOT NULL,
    `fotoUrl` VARCHAR(191) NULL,
    `comentarios` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `equipos_fecha_idx` ON `Equipos`(`fecha`);

-- CreateIndex
CREATE INDEX `equipos_cliente_idx` ON `Equipos`(`cliente`);

-- CreateIndex
CREATE INDEX `equipos_codigo_idx` ON `Equipos`(`codigo`);

-- CreateIndex
CREATE INDEX `equipos_operador_idx` ON `Equipos`(`operador`);

-- CreateIndex
CREATE INDEX `equipos_created_at_idx` ON `Equipos`(`createdAt`);

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Equipos` ADD CONSTRAINT `Equipos_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `usuarios`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChecklistEquipo` ADD CONSTRAINT `ChecklistEquipo_equipoId_fkey` FOREIGN KEY (`equipoId`) REFERENCES `Equipos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
