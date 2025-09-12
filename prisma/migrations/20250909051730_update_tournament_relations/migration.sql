-- CreateIndex
CREATE INDEX "History_userId_idx" ON "public"."History"("userId");

-- CreateIndex
CREATE INDEX "History_tournamentId_idx" ON "public"."History"("tournamentId");

-- CreateIndex
CREATE INDEX "Tournament_organizerId_idx" ON "public"."Tournament"("organizerId");
