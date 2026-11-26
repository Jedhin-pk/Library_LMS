CREATE TABLE IF NOT EXISTS "CirculationRecords" (
	"CirculationRecordId" INTEGER NOT NULL CONSTRAINT "PK_CirculationRecords" PRIMARY KEY AUTOINCREMENT,
	"BookId" INTEGER NOT NULL,
	"UserId" INTEGER NOT NULL,
	"CheckedOutAt" TEXT NOT NULL,
	"DueAt" TEXT NOT NULL,
	"ReturnedAt" TEXT NULL,
	"TenantId" INTEGER NULL,
	"Active" INTEGER NULL,
	"CreatedById" INTEGER NULL,
	"CreatedDate" TEXT NULL,
	"UpdatedById" INTEGER NULL,
	"UpdatedDate" TEXT NULL,
	CONSTRAINT "FK_CirculationRecords_Books_BookId" FOREIGN KEY ("BookId") REFERENCES "Books" ("BookId") ON DELETE RESTRICT,
	CONSTRAINT "FK_CirculationRecords_Users_UserId" FOREIGN KEY ("UserId") REFERENCES "Users" ("UserId") ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS "IX_CirculationRecords_BookId" ON "CirculationRecords" ("BookId");
CREATE INDEX IF NOT EXISTS "IX_CirculationRecords_UserId" ON "CirculationRecords" ("UserId");
CREATE INDEX IF NOT EXISTS "IX_CirculationRecords_ReturnedAt" ON "CirculationRecords" ("ReturnedAt");
