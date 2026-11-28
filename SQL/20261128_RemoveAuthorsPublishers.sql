-- SQLite catalog migration. Back up the database before running this once.
-- Copies existing author/publisher labels and current stock into Books before removing lookup tables.
PRAGMA foreign_keys = OFF;
BEGIN IMMEDIATE;

CREATE TABLE "Books__CatalogMigration" (
    "BookId" INTEGER NOT NULL CONSTRAINT "PK_Books" PRIMARY KEY AUTOINCREMENT,
    "Title" TEXT NOT NULL,
    "Author" TEXT NULL,
    "ISBN" TEXT NULL,
    "Publisher" TEXT NULL,
    "TotalCopies" INTEGER NOT NULL,
    "Language" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "TenantId" INTEGER NULL,
    "Active" INTEGER NULL,
    "CreatedById" INTEGER NULL,
    "CreatedDate" TEXT NULL,
    "UpdatedById" INTEGER NULL,
    "UpdatedDate" TEXT NULL
);

INSERT INTO "Books__CatalogMigration" (
    "BookId", "Title", "Author", "ISBN", "Publisher", "TotalCopies",
    "Language", "location", "TenantId", "Active", "CreatedById",
    "CreatedDate", "UpdatedById", "UpdatedDate"
)
SELECT
    books."BookId",
    books."Title",
    NULLIF(trim(COALESCE(authors."FirstName", '') || ' ' || COALESCE(authors."LastName", '')), ''),
    books."ISBN",
    publishers."Name",
    COALESCE(books."CopiesAvailable", 0) + (
        SELECT COUNT(1)
        FROM "CirculationRecords" AS records
        WHERE records."BookId" = books."BookId"
          AND records."ReturnedAt" IS NULL
          AND COALESCE(records."Active", 1) <> -1
    ),
    books."Language",
    books."location",
    books."TenantId",
    books."Active",
    books."CreatedById",
    books."CreatedDate",
    books."UpdatedById",
    books."UpdatedDate"
FROM "Books" AS books
LEFT JOIN "Authors" AS authors ON authors."AuthorId" = books."AuthorId"
LEFT JOIN "Publishers" AS publishers ON publishers."PublisherId" = books."PublisherId";

DROP TABLE "Books";
ALTER TABLE "Books__CatalogMigration" RENAME TO "Books";
DROP TABLE IF EXISTS "Authors";
DROP TABLE IF EXISTS "Publishers";

COMMIT;
PRAGMA foreign_keys = ON;
PRAGMA foreign_key_check;
