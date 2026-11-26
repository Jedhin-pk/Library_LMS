
PRAGMA foreign_keys = ON;

--BEGIN TRANSACTION;

-- 1. AUTHORS
INSERT INTO Authors
(AuthorId, FirstName, LastName, Biography, TenantId, Active, CreatedDate)
VALUES
(1, 'J.K.', 'Rowling', 'British author of the Harry Potter series.', 1, 1, datetime('now')),
(2, 'George', 'Orwell', 'English novelist and essayist.', 1, 1, datetime('now')),
(3, 'Paulo', 'Coelho', 'Brazilian novelist and author of The Alchemist.', 1, 1, datetime('now')),
(4, 'R.K.', 'Narayan', 'Indian author known for Malgudi stories.', 1, 1, datetime('now')),
(5, 'Jane', 'Austen', 'English novelist.', 1, 1, datetime('now'));

-- 2. PUBLISHERS
INSERT INTO Publishers
(PublisherId, Name, Address, TenantId, Active, CreatedDate)
VALUES
(1, 'Bloomsbury Publishing', 'London, UK', 1, 1, datetime('now')),
(2, 'Penguin Random House', 'New York, USA', 1, 1, datetime('now')),
(3, 'HarperCollins', 'New York, USA', 1, 1, datetime('now')),
(4, 'Oxford University Press', 'Oxford, UK', 1, 1, datetime('now')),
(5, 'Macmillan Publishers', 'London, UK', 1, 1, datetime('now'));

-- 3. LOOKUP TYPES
INSERT INTO Lookuptypes
(LookuptypeId, Name, Description, TenantId, Active, CreatedDate)
VALUES
(1, 'BookCategory', 'Categories of library books', 1, 1, datetime('now')),
(2, 'UserRole', 'Roles available in the library system', 1, 1, datetime('now')),
(3, 'BookStatus', 'Book availability statuses', 1, 1, datetime('now'));

-- 4. LOOKUPS
INSERT INTO Lookups
(LookupId, LookUpTypeId, Code, Value, Description, TenantId, Active, CreatedDate)
VALUES
(1, 1, 'FIC', 'Fiction', 'Fiction books', 1, 1, datetime('now')),
(2, 1, 'SCI', 'Science', 'Science books', 1, 1, datetime('now')),
(3, 1, 'HIS', 'History', 'History books', 1, 1, datetime('now')),
(4, 1, 'TEC', 'Technology', 'Technology books', 1, 1, datetime('now')),
(5, 2, 'ADM', 'Admin', 'Library administrator', 1, 1, datetime('now')),
(6, 2, 'STU', 'Student', 'Library student', 1, 1, datetime('now')),
(7, 3, 'AVL', 'Available', 'Book available', 1, 1, datetime('now')),
(8, 3, 'ISS', 'Issued', 'Book issued', 1, 1, datetime('now'));

-- 5. USERS
-- Password values below are sample placeholders, not login-ready hashes.
INSERT INTO Users
(UserId, Username, Email, Password, FirstName, LastName, Role, TenantId, Active, CreatedDate)
VALUES
(1, 'admin', 'admin@library.com', 'REPLACE_WITH_PASSWORD_HASH', 'Library', 'Admin', 'Admin', 1, 1, datetime('now')),
(2, 'student01', 'student1@library.com', 'REPLACE_WITH_PASSWORD_HASH', 'Arun', 'Kumar', 'Student', 1, 1, datetime('now')),
(3, 'student02', 'student2@library.com', 'REPLACE_WITH_PASSWORD_HASH', 'Anjali', 'Menon', 'Student', 1, 1, datetime('now'));

-- 6. BOOKS
INSERT INTO Books
(BookId, Title, AuthorId, ISBN, PublisherId, CopiesAvailable, Language, location, TenantId, Active, CreatedDate)
VALUES
(1, 'Harry Potter and the Philosopher''s Stone', 1, '9780747532699', 1, 10, 'English', 'Shelf A1', 1, 1, datetime('now')),
(2, '1984', 2, '9780451524935', 2, 8, 'English', 'Shelf A2', 1, 1, datetime('now')),
(3, 'Animal Farm', 2, '9780451526342', 2, 6, 'English', 'Shelf A3', 1, 1, datetime('now')),
(4, 'The Alchemist', 3, '9780061122415', 3, 12, 'English', 'Shelf B1', 1, 1, datetime('now')),
(5, 'The Guide', 4, '9780143039648', 2, 5, 'English', 'Shelf B2', 1, 1, datetime('now')),
(6, 'Pride and Prejudice', 5, '9780141439518', 4, 7, 'English', 'Shelf C1', 1, 1, datetime('now')),
(7, 'Harry Potter and the Chamber of Secrets', 1, '9780747538486', 1, 9, 'English', 'Shelf A1', 1, 1, datetime('now'));

--COMMIT;
