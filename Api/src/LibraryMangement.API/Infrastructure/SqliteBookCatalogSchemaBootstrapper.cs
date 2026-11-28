using LibraryMangement.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using System.Data.Common;

namespace LibraryMangement.API.Infrastructure
{
    public static class SqliteBookCatalogSchemaBootstrapper
    {
        private const string CreateBooksSql = """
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
            """;

        private static readonly string[] BookColumns =
        [
            "BookId", "Title", "Author", "ISBN", "Publisher", "TotalCopies",
            "Language", "location", "TenantId", "Active", "CreatedById",
            "CreatedDate", "UpdatedById", "UpdatedDate"
        ];

        public static void EnsureSchema(LibraryDbContext dbContext)
        {
            dbContext.Database.OpenConnection();
            var connection = dbContext.Database.GetDbConnection();
            try
            {
                var existing = ReadColumns(connection, "Books");
                if (existing.Contains("AuthorId") || existing.Contains("PublisherId")
                    || existing.Contains("CopiesAvailable") || !existing.Contains("TotalCopies"))
                {
                    MigrateLegacyBooks(connection, existing);
                }

                Execute(connection, null, "DROP TABLE IF EXISTS \"Authors\";");
                Execute(connection, null, "DROP TABLE IF EXISTS \"Publishers\";");
            }
            finally
            {
                Execute(connection, null, "PRAGMA foreign_keys = ON;");
                dbContext.Database.CloseConnection();
            }
        }

        private static void MigrateLegacyBooks(DbConnection connection, HashSet<string> bookColumns)
        {
            var authorsExist = HasTable(connection, "Authors");
            var publishersExist = HasTable(connection, "Publishers");
            var circulationRecordsExist = HasTable(connection, "CirculationRecords");
            Execute(connection, null, "PRAGMA foreign_keys = OFF;");

            using var transaction = connection.BeginTransaction();
            Execute(connection, transaction, CreateBooksSql);

            var migrateAuthor = !bookColumns.Contains("Author") && authorsExist && bookColumns.Contains("AuthorId");
            var migratePublisher = !bookColumns.Contains("Publisher") && publishersExist && bookColumns.Contains("PublisherId");
            var authorExpression = bookColumns.Contains("Author")
                ? "books.\"Author\""
                : migrateAuthor
                ? """NULLIF(trim(COALESCE(authors."FirstName", '') || ' ' || COALESCE(authors."LastName", '')), '')"""
                : "NULL";
            var publisherExpression = bookColumns.Contains("Publisher")
                ? "books.\"Publisher\""
                : migratePublisher ? "publishers.\"Name\"" : "NULL";
            var authorJoin = migrateAuthor
                ? "LEFT JOIN \"Authors\" AS authors ON authors.\"AuthorId\" = books.\"AuthorId\""
                : string.Empty;
            var publisherJoin = migratePublisher
                ? "LEFT JOIN \"Publishers\" AS publishers ON publishers.\"PublisherId\" = books.\"PublisherId\""
                : string.Empty;
            var joins = string.Join(" ", new[] { authorJoin, publisherJoin }.Where(join => join.Length > 0));
            var copiedColumns = BookColumns.Where(column => column != "Author" && column != "Publisher"
                && column != "TotalCopies"
                && bookColumns.Contains(column)).ToArray();
            var activeCopiesExpression = circulationRecordsExist
                ? "(SELECT COUNT(1) FROM \"CirculationRecords\" AS records WHERE records.\"BookId\" = books.\"BookId\" AND records.\"ReturnedAt\" IS NULL AND COALESCE(records.\"Active\", 1) <> -1)"
                : "0";
            var totalCopiesExpression = bookColumns.Contains("TotalCopies")
                ? "books.\"TotalCopies\""
                : bookColumns.Contains("CopiesAvailable")
                    ? $"COALESCE(books.\"CopiesAvailable\", 0) + {activeCopiesExpression}"
                    : "0";
            var targetColumns = string.Join(", ", copiedColumns.Concat(new[] { "Author", "Publisher", "TotalCopies" })
                .Select(column => $"\"{column}\""));
            var selectColumns = string.Join(", ", copiedColumns.Select(column => $"books.\"{column}\""));
            Execute(connection, transaction,
                $"INSERT INTO \"Books__CatalogMigration\" ({targetColumns}) " +
                $"SELECT {selectColumns}, {authorExpression}, {publisherExpression}, {totalCopiesExpression} " +
                $"FROM \"Books\" AS books {joins};");
            Execute(connection, transaction, "DROP TABLE \"Books\";");
            Execute(connection, transaction, "ALTER TABLE \"Books__CatalogMigration\" RENAME TO \"Books\";");
            transaction.Commit();
        }

        private static HashSet<string> ReadColumns(DbConnection connection, string table)
        {
            using var command = connection.CreateCommand();
            command.CommandText = $"PRAGMA table_info(\"{table}\");";
            using var reader = command.ExecuteReader();
            var columns = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            while (reader.Read())
            {
                columns.Add(reader.GetString(1));
            }
            return columns;
        }

        private static bool HasTable(DbConnection connection, string table)
        {
            using var command = connection.CreateCommand();
            command.CommandText = "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = @name;";
            var parameter = command.CreateParameter();
            parameter.ParameterName = "@name";
            parameter.Value = table;
            command.Parameters.Add(parameter);
            return command.ExecuteScalar() is not null;
        }

        private static void Execute(DbConnection connection, DbTransaction? transaction, string sql)
        {
            using var command = connection.CreateCommand();
            command.Transaction = transaction;
            command.CommandText = sql;
            command.ExecuteNonQuery();
        }
    }
}
