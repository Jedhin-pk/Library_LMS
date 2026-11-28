
PRAGMA foreign_keys = ON;

--BEGIN TRANSACTION;

-- 1. LOOKUP TYPES
INSERT INTO Lookuptypes
(LookuptypeId, Name, Description, TenantId, Active, CreatedDate)
VALUES
(1, 'BookCategory', 'Categories of library books', 1, 1, datetime('now')),
(2, 'UserRole', 'Roles available in the library system', 1, 1, datetime('now')),
(3, 'BookStatus', 'Book availability statuses', 1, 1, datetime('now'));

-- 2. LOOKUPS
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

-- 3. USERS
-- Password values below are sample placeholders, not login-ready hashes.
INSERT INTO Users
(UserId, Username, Email, Password, FirstName, LastName, Role, TenantId, Active, CreatedDate)
VALUES
(1, 'admin', 'admin@library.com', 'REPLACE_WITH_PASSWORD_HASH', 'Library', 'Admin', 'Admin', 1, 1, datetime('now')),
(2, 'student01', 'student1@library.com', 'REPLACE_WITH_PASSWORD_HASH', 'Arun', 'Kumar', 'Member', 1, 1, datetime('now')),
(3, 'student02', 'student2@library.com', 'REPLACE_WITH_PASSWORD_HASH', 'Anjali', 'Menon', 'Member', 1, 1, datetime('now'));

-- 4. BOOKS
INSERT INTO Books
(BookId, Title, Author, ISBN, Publisher, TotalCopies, Language, location, TenantId, Active, CreatedDate)
VALUES
 (1, 'Harry Potter and the Philosopher''s Stone', 'J.K. Rowling', '9780747532699', 'Bloomsbury Publishing', 10, 'English', 'Shelf A1', 1, 1, datetime('now')),
 (2, '1984', 'George Orwell', '9780451524935', 'Penguin Random House', 8, 'English', 'Shelf A2', 1, 1, datetime('now')),
 (3, 'Animal Farm', 'George Orwell', '9780451526342', 'Penguin Random House', 6, 'English', 'Shelf A3', 1, 1, datetime('now')),
 (4, 'The Alchemist', 'Paulo Coelho', '9780061122415', 'HarperCollins', 12, 'English', 'Shelf B1', 1, 1, datetime('now')),
 (5, 'The Guide', 'R.K. Narayan', '9780143039648', 'Penguin Random House', 5, 'English', 'Shelf B2', 1, 1, datetime('now')),
 (6, 'Pride and Prejudice', 'Jane Austen', '9780141439518', 'Oxford University Press', 7, 'English', 'Shelf C1', 1, 1, datetime('now')),
 (7, 'Harry Potter and the Chamber of Secrets', 'J.K. Rowling', '9780747538486', 'Bloomsbury Publishing', 9, 'English', 'Shelf A1', 1, 1, datetime('now'));

--COMMIT;
