
PRAGMA foreign_keys = ON;

-- AUTHORS
CREATE TABLE IF NOT EXISTS Authors (
    AuthorId INTEGER PRIMARY KEY,
    FirstName TEXT,
    LastName TEXT,
    Biography TEXT,
    TenantId INTEGER,
    Active INTEGER NOT NULL DEFAULT 1,
    CreatedById INTEGER,
    CreatedDate TEXT,
    UpdatedById INTEGER,
    UpdatedDate TEXT
);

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

-- PUBLISHERS
CREATE TABLE IF NOT EXISTS Publishers (
    PublisherId INTEGER PRIMARY KEY,
    Name TEXT,
    Address TEXT,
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
    AuthorId INTEGER NOT NULL,
    ISBN TEXT,
    PublisherId INTEGER NOT NULL,
    CopiesAvailable INTEGER,
    Language TEXT NOT NULL,
    location TEXT NOT NULL,
    TenantId INTEGER,
    Active INTEGER NOT NULL DEFAULT 1,
    CreatedById INTEGER,
    CreatedDate TEXT,
    UpdatedById INTEGER,
    UpdatedDate TEXT,
    CONSTRAINT FK_Books_Authors
        FOREIGN KEY (AuthorId)
        REFERENCES Authors (AuthorId)
        ON DELETE RESTRICT,
    CONSTRAINT FK_Books_Publishers
        FOREIGN KEY (PublisherId)
        REFERENCES Publishers (PublisherId)
        ON DELETE RESTRICT
);

-- INDEXES
CREATE INDEX IF NOT EXISTS IX_Books_AuthorId
ON Books (AuthorId);

CREATE INDEX IF NOT EXISTS IX_Books_PublisherId
ON Books (PublisherId);

CREATE INDEX IF NOT EXISTS IX_Lookups_LookUpTypeId
ON Lookups (LookUpTypeId);

-- EF MIGRATION HISTORY TABLE
CREATE TABLE IF NOT EXISTS __EFMigrationsHistory (
    MigrationId TEXT NOT NULL PRIMARY KEY,
    ProductVersion TEXT NOT NULL
);
