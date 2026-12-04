CREATE TABLE "SupportCase" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "reviewerId" TEXT,
    "scenario" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    CONSTRAINT "SupportCase_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "SupportCase_institutionId_studentId_createdAt_idx"
    ON "SupportCase"("institutionId", "studentId", "createdAt");
CREATE INDEX "SupportCase_institutionId_reviewerId_resolvedAt_idx"
    ON "SupportCase"("institutionId", "reviewerId", "resolvedAt");
