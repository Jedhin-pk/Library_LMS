using LibraryMangement.Domain.LibraryManagement;
using LibraryMangement.API.Infrastructure;
using LibraryMangement.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace LibraryMangement.API.EndpointDefinitions
{
    public static class BookEndpointDefinition
    {
        public static void RegisterEndpoints(WebApplication app)
        {
            var bookRoutes = app.MapGroup("/api/books").WithTags("Books").RequirePagePermission("Books");

            bookRoutes.MapGet("/", GetBooks).WithName("GetBooks");
            bookRoutes.MapGet("/{id:int}", GetBookById).WithName("GetBookById");
            bookRoutes.MapPost("/", CreateBook).WithName("CreateBook");
            bookRoutes.MapPut("/{id:int}", UpdateBook).WithName("UpdateBook");
            bookRoutes.MapDelete("/{id:int}", DeleteBook).WithName("DeleteBook");
        }

        private static async Task<IResult> GetBooks(LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var books = await dbContext.Books
                .AsNoTracking()
                .OrderBy(book => book.BookId)
                .ToListAsync(cancellationToken);

            var bookIds = books.Select(book => book.BookId).ToArray();
            var checkedOutCopies = await dbContext.CirculationRecords
                .Where(record => record.ReturnedAt == null && record.Active != -1 && bookIds.Contains(record.BookId))
                .GroupBy(record => record.BookId)
                .Select(group => new { BookId = group.Key, Count = group.Count() })
                .ToDictionaryAsync(item => item.BookId, item => item.Count, cancellationToken);

            return TypedResults.Ok(books.Select(book => ToDto(book,
                checkedOutCopies.GetValueOrDefault(book.BookId))));
        }

        private static async Task<IResult> GetBookById(int id, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var book = await dbContext.Books
                .AsNoTracking()
                .FirstOrDefaultAsync(book => book.BookId == id, cancellationToken);

            if (book is null)
            {
                return TypedResults.NotFound();
            }

            var checkedOutCopies = await dbContext.CirculationRecords
                .CountAsync(record => record.BookId == book.BookId && record.ReturnedAt == null && record.Active != -1, cancellationToken);
            return TypedResults.Ok(ToDto(book, checkedOutCopies));
        }

        private static async Task<IResult> CreateBook(BookWriteDto request, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var validationError = Validate(request);
            if (validationError is not null)
            {
                return TypedResults.BadRequest(new { error = validationError });
            }

            var book = new Book();
            Apply(request, book);
            book.CreatedDate = DateTime.UtcNow;
            book.Active ??= 1;

            dbContext.Books.Add(book);
            await dbContext.SaveChangesAsync(cancellationToken);

            return TypedResults.CreatedAtRoute(ToDto(book, 0), "GetBookById", new { id = book.BookId });
        }

        private static async Task<IResult> UpdateBook(int id, BookWriteDto request, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var validationError = Validate(request);
            if (validationError is not null)
            {
                return TypedResults.BadRequest(new { error = validationError });
            }

            var book = await dbContext.Books
                .FirstOrDefaultAsync(value => value.BookId == id, cancellationToken);

            if (book is null)
            {
                return TypedResults.NotFound();
            }

            var checkedOutCopies = await dbContext.CirculationRecords
                .CountAsync(record => record.BookId == book.BookId && record.ReturnedAt == null && record.Active != -1, cancellationToken);
            if (request.TotalCopies < checkedOutCopies)
            {
                return TypedResults.Conflict(new { error = "Total copies cannot be lower than the number of books currently checked out." });
            }

            Apply(request, book);
            book.UpdatedDate = DateTime.UtcNow;
            await dbContext.SaveChangesAsync(cancellationToken);

            return TypedResults.Ok(ToDto(book, checkedOutCopies));
        }

        private static async Task<IResult> DeleteBook(int id, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var book = await dbContext.Books.FirstOrDefaultAsync(value => value.BookId == id, cancellationToken);
            if (book is null)
            {
                return TypedResults.NotFound();
            }

            book.Active = -1;
            book.UpdatedDate = DateTime.UtcNow;
            await dbContext.SaveChangesAsync(cancellationToken);

            return TypedResults.NoContent();
        }

        private static string? Validate(BookWriteDto request)
        {
            if (string.IsNullOrWhiteSpace(request.Title))
            {
                return "Title is required.";
            }

            if (request.Author?.Length > 120 || request.Publisher?.Length > 100)
            {
                return "Author cannot exceed 120 characters and Publisher cannot exceed 100 characters.";
            }

            if (request.TotalCopies < 0)
            {
                return "TotalCopies cannot be negative.";
            }

            if (string.IsNullOrWhiteSpace(request.Language) || string.IsNullOrWhiteSpace(request.Location))
            {
                return "Language and Location are required.";
            }

            return null;
        }

        private static void Apply(BookWriteDto request, Book book)
        {
            book.Title = request.Title!.Trim();
            book.Author = request.Author?.Trim();
            book.ISBN = request.ISBN?.Trim();
            book.Publisher = request.Publisher?.Trim();
            book.TotalCopies = request.TotalCopies;
            book.Language = request.Language!.Trim();
            book.location = request.Location!.Trim();
            book.TenantId = request.TenantId;
            if (request.Active.HasValue)
            {
                book.Active = request.Active;
            }
        }

        private static BookDto ToDto(Book book, int checkedOutCopies) => new()
        {
            BookId = book.BookId,
            Title = book.Title,
            Author = book.Author,
            ISBN = book.ISBN,
            Publisher = book.Publisher,
            CopiesAvailable = Math.Max(0, book.TotalCopies - checkedOutCopies),
            TotalCopies = book.TotalCopies,
            Language = book.Language,
            Location = book.location,
            TenantId = book.TenantId,
            Active = book.Active,
            CreatedById = book.CreatedById,
            CreatedDate = book.CreatedDate,
            UpdatedById = book.UpdatedById,
            UpdatedDate = book.UpdatedDate
        };
    }

    public sealed class BookWriteDto
    {
        public string? Title { get; set; }
        public string? Author { get; set; }
        public string? ISBN { get; set; }
        public string? Publisher { get; set; }
        public int TotalCopies { get; set; }
        public string? Language { get; set; }
        public string? Location { get; set; }
        public int? TenantId { get; set; }
        public short? Active { get; set; }
    }

    public sealed class BookDto
    {
        public int BookId { get; set; }
        public string? Title { get; set; }
        public string? Author { get; set; }
        public string? ISBN { get; set; }
        public string? Publisher { get; set; }
        public int CopiesAvailable { get; set; }
        public int TotalCopies { get; set; }
        public string? Language { get; set; }
        public string? Location { get; set; }
        public int? TenantId { get; set; }
        public short? Active { get; set; }
        public int? CreatedById { get; set; }
        public DateTime? CreatedDate { get; set; }
        public int? UpdatedById { get; set; }
        public DateTime? UpdatedDate { get; set; }
    }

}
