-- AlterTable
ALTER TABLE "public"."Match" ADD COLUMN     "bracketType" TEXT NOT NULL DEFAULT 'winner';

-- AlterTable
ALTER TABLE "public"."Tournament" ADD COLUMN     "bracketType" TEXT NOT NULL DEFAULT 'single';
