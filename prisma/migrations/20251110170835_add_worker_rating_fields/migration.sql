/*
  Warnings:

  - You are about to drop the column `reviewText` on the `review` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `review` DROP FOREIGN KEY `Review_jobId_fkey`;

-- DropIndex
DROP INDEX `Review_jobId_fkey` ON `review`;

-- AlterTable
ALTER TABLE `review` DROP COLUMN `reviewText`,
    ADD COLUMN `comment` VARCHAR(191) NULL,
    MODIFY `jobId` INTEGER NULL;

-- AlterTable
ALTER TABLE `worker` ADD COLUMN `avgRating` DOUBLE NULL DEFAULT 0,
    ADD COLUMN `totalReviews` INTEGER NULL DEFAULT 0;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_jobId_fkey` FOREIGN KEY (`jobId`) REFERENCES `Job`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
