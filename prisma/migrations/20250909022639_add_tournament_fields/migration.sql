/*
  Warnings:

  - You are about to drop the column `endDate` on the `Tournament` table. All the data in the column will be lost.
  - You are about to drop the column `startDate` on the `Tournament` table. All the data in the column will be lost.
  - Added the required column `closeRegistrationDate` to the `Tournament` table without a default value. This is not possible if the table is not empty.
  - Added the required column `openRegistrationDate` to the `Tournament` table without a default value. This is not possible if the table is not empty.
  - Added the required column `startEventDate` to the `Tournament` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Tournament" DROP COLUMN "endDate",
DROP COLUMN "startDate",
ADD COLUMN     "closeRegistrationDate" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "game" TEXT,
ADD COLUMN     "maxParticipants" INTEGER,
ADD COLUMN     "openRegistrationDate" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "prizePool" DOUBLE PRECISION,
ADD COLUMN     "startEventDate" TIMESTAMP(3) NOT NULL;
