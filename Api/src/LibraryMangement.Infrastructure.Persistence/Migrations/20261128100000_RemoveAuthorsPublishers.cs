using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using LibraryMangement.Infrastructure.Persistence;

#nullable disable

namespace LibraryMangement.Infrastructure.Persistence.Migrations
{
    [DbContext(typeof(LibraryDbContext))]
    [Migration("20261128100000_RemoveAuthorsPublishers")]
    public partial class RemoveAuthorsPublishers : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Author",
                schema: "Library_data",
                table: "Books",
                type: "character varying(120)",
                maxLength: 120,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Publisher",
                schema: "Library_data",
                table: "Books",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.Sql("""
                UPDATE "Library_data"."Books" AS book
                SET "Author" = NULLIF(BTRIM(CONCAT_WS(' ', author."FirstName", author."LastName")), ''),
                    "Publisher" = publisher."Name"
                FROM "Library_data"."Authors" AS author,
                     "Library_data"."Publishers" AS publisher
                WHERE author."AuthorId" = book."AuthorId"
                  AND publisher."PublisherId" = book."PublisherId";
                """);

            migrationBuilder.DropForeignKey(
                name: "FK_Books_Authors_AuthorId",
                schema: "Library_data",
                table: "Books");

            migrationBuilder.DropForeignKey(
                name: "FK_Books_Publishers_PublisherId",
                schema: "Library_data",
                table: "Books");

            migrationBuilder.DropIndex(
                name: "IX_Books_AuthorId",
                schema: "Library_data",
                table: "Books");

            migrationBuilder.DropIndex(
                name: "IX_Books_PublisherId",
                schema: "Library_data",
                table: "Books");

            migrationBuilder.DropColumn(
                name: "AuthorId",
                schema: "Library_data",
                table: "Books");

            migrationBuilder.DropColumn(
                name: "PublisherId",
                schema: "Library_data",
                table: "Books");

            migrationBuilder.DropTable(
                name: "Authors",
                schema: "Library_data");

            migrationBuilder.DropTable(
                name: "Publishers",
                schema: "Library_data");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            throw new NotSupportedException(
                "The Authors and Publishers tables were removed; their data cannot be restored from book labels alone.");
        }
    }
}
