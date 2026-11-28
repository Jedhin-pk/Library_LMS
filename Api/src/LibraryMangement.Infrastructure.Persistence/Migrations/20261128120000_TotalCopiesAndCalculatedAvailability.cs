using LibraryMangement.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LibraryMangement.Infrastructure.Persistence.Migrations
{
    [DbContext(typeof(LibraryDbContext))]
    [Migration("20261128120000_TotalCopiesAndCalculatedAvailability")]
    public partial class TotalCopiesAndCalculatedAvailability : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "TotalCopies",
                schema: "Library_data",
                table: "Books",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.Sql("""
                UPDATE "Library_data"."Books" AS book
                SET "TotalCopies" = COALESCE(book."CopiesAvailable", 0) + (
                    SELECT COUNT(*)
                    FROM "Library_data"."CirculationRecords" AS record
                    WHERE record."BookId" = book."BookId"
                      AND record."ReturnedAt" IS NULL
                      AND COALESCE(record."Active", 1) <> -1
                );
                """);

            migrationBuilder.DropColumn(
                name: "CopiesAvailable",
                schema: "Library_data",
                table: "Books");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "CopiesAvailable",
                schema: "Library_data",
                table: "Books",
                type: "integer",
                nullable: true);

            migrationBuilder.Sql("""
                UPDATE "Library_data"."Books" AS book
                SET "CopiesAvailable" = GREATEST(book."TotalCopies" - (
                    SELECT COUNT(*)
                    FROM "Library_data"."CirculationRecords" AS record
                    WHERE record."BookId" = book."BookId"
                      AND record."ReturnedAt" IS NULL
                      AND COALESCE(record."Active", 1) <> -1
                ), 0);
                """);

            migrationBuilder.DropColumn(
                name: "TotalCopies",
                schema: "Library_data",
                table: "Books");
        }
    }
}
