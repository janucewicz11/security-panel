-- AlterTable
ALTER TABLE "Target" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Target_baseUrl_key" ON "Target"("baseUrl");

-- CreateIndex
CREATE INDEX "Target_deletedAt_idx" ON "Target"("deletedAt");
