using LibraryMangement.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using System.Data.Common;

namespace LibraryMangement.API.Infrastructure
{
    public static class SqliteUserSchemaBootstrapper
    {
        private static readonly (string Name, string Definition)[] UserColumns =
        [
            ("UserId", "INTEGER NOT NULL CONSTRAINT PK_Users PRIMARY KEY AUTOINCREMENT"),
            ("Username", "TEXT NULL"),
            ("Email", "TEXT NULL"),
            ("Password", "TEXT NULL"),
            ("FirstName", "TEXT NULL"),
            ("LastName", "TEXT NULL"),
            ("Gender", "TEXT NULL"),
            ("Age", "INTEGER NULL"),
            ("PhoneNumber", "TEXT NULL"),
            ("Role", "TEXT NULL"),
            ("Permissions", "TEXT NULL"),
            ("TenantId", "INTEGER NULL"),
            ("Active", "INTEGER NULL"),
            ("CreatedById", "INTEGER NULL"),
            ("CreatedDate", "TEXT NULL"),
            ("UpdatedById", "INTEGER NULL"),
            ("UpdatedDate", "TEXT NULL")
        ];

        public static void EnsureSchema(LibraryDbContext dbContext)
        {
            dbContext.Database.OpenConnection();
            var connection = dbContext.Database.GetDbConnection();
            try
            {
                var existing = ReadColumns(connection);
                var requiresNullableCredentials = new[] { "Username", "Email", "Password" }
                    .Any(name => existing.TryGetValue(name, out var notNull) && notNull);

                if (requiresNullableCredentials)
                {
                    Execute(connection, null, "PRAGMA foreign_keys = OFF;");
                    using var transaction = connection.BeginTransaction();
                    var createSql = "CREATE TABLE \"Users__RoleMigration\" ("
                        + string.Join(", ", UserColumns.Select(column => $"\"{column.Name}\" {column.Definition}"))
                        + ");";
                    Execute(connection, transaction, createSql);

                    var copyColumns = UserColumns.Where(column => existing.ContainsKey(column.Name)).ToArray();
                    var columnsSql = string.Join(", ", copyColumns.Select(column => $"\"{column.Name}\""));
                    Execute(connection, transaction,
                        $"INSERT INTO \"Users__RoleMigration\" ({columnsSql}) SELECT {columnsSql} FROM \"Users\";");
                    Execute(connection, transaction, "DROP TABLE \"Users\";");
                    Execute(connection, transaction, "ALTER TABLE \"Users__RoleMigration\" RENAME TO \"Users\";");
                    transaction.Commit();
                    existing = ReadColumns(connection);
                }

                foreach (var column in UserColumns.Where(column => !existing.ContainsKey(column.Name) && column.Name != "UserId"))
                {
                    Execute(connection, null, $"ALTER TABLE \"Users\" ADD COLUMN \"{column.Name}\" {column.Definition};");
                }
            }
            finally
            {
                Execute(connection, null, "PRAGMA foreign_keys = ON;");
                dbContext.Database.CloseConnection();
            }
        }

        private static Dictionary<string, bool> ReadColumns(DbConnection connection)
        {
            using var command = connection.CreateCommand();
            command.CommandText = "PRAGMA table_info(\"Users\");";
            using var reader = command.ExecuteReader();
            var columns = new Dictionary<string, bool>(StringComparer.OrdinalIgnoreCase);
            while (reader.Read())
            {
                columns[reader.GetString(1)] = reader.GetInt32(3) != 0;
            }
            return columns;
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
