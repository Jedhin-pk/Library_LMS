
PRAGMA foreign_keys = ON;

-- LOOKUP TYPES
CREATE TABLE IF NOT EXISTS Lookuptypes (
    LookuptypeId INTEGER PRIMARY KEY,
    Name TEXT NOT NULL,
    Description TEXT,
    TenantId INTEGER,
    Active INTEGER NOT NULL DEFAULT 1,
    CreatedById INTEGER,
    CreatedDate TEXT,
    UpdatedById INTEGER,
    UpdatedDate TEXT
);

-- USERS
CREATE TABLE IF NOT EXISTS Users (
    UserId INTEGER PRIMARY KEY,
    Username TEXT NOT NULL,
    Email TEXT NOT NULL,
    Password TEXT NOT NULL,
    FirstName TEXT,
    LastName TEXT,
    Role TEXT,
    TenantId INTEGER,
    Active INTEGER NOT NULL DEFAULT 1,
    CreatedById INTEGER,
    CreatedDate TEXT,
    UpdatedById INTEGER,
    UpdatedDate TEXT
);

-- LOOKUPS
CREATE TABLE IF NOT EXISTS Lookups (
    LookupId INTEGER PRIMARY KEY,
    LookUpTypeId INTEGER NOT NULL,
    Code TEXT,
    Value TEXT NOT NULL,
    Description TEXT,
    TenantId INTEGER,
    Active INTEGER NOT NULL DEFAULT 1,
    CreatedById INTEGER,
    CreatedDate TEXT,
    UpdatedById INTEGER,
    UpdatedDate TEXT,
    CONSTRAINT FK_Lookups_Lookuptypes
        FOREIGN KEY (LookUpTypeId)
        REFERENCES Lookuptypes (LookuptypeId)
        ON DELETE RESTRICT
);

-- BOOKS
CREATE TABLE IF NOT EXISTS Books (
    BookId INTEGER PRIMARY KEY,
    Title TEXT NOT NULL,
    Author TEXT,
    ISBN TEXT,
    Publisher TEXT,
    TotalCopies INTEGER NOT NULL DEFAULT 0,
    Language TEXT NOT NULL,
    location TEXT NOT NULL,
    TenantId INTEGER,
    Active INTEGER NOT NULL DEFAULT 1,
    CreatedById INTEGER,
    CreatedDate TEXT,
    UpdatedById INTEGER,
    UpdatedDate TEXT
);

-- INDEXES
CREATE INDEX IF NOT EXISTS IX_Lookups_LookUpTypeId
ON Lookups (LookUpTypeId);

-- EF MIGRATION HISTORY TABLE
CREATE TABLE IF NOT EXISTS __EFMigrationsHistory (
    MigrationId TEXT NOT NULL PRIMARY KEY,
    ProductVersion TEXT NOT NULL
);
