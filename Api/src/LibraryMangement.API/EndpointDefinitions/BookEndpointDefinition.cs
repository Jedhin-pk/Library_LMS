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
                .Include(book => book.Author)
                .Include(book => book.Publisher)
                .OrderBy(book => book.BookId)
                .ToListAsync(cancellationToken);

            var bookIds = books.Select(book => book.BookId).ToArray();
            var checkedOutCopies = await dbContext.CirculationRecords
                .Where(record => record.ReturnedAt == null && bookIds.Contains(record.BookId))
                .GroupBy(record => record.BookId)
                .Select(group => new { BookId = group.Key, Count = group.Count() })
                .ToDictionaryAsync(item => item.BookId, item => item.Count, cancellationToken);

            return TypedResults.Ok(books.Select(book => ToDto(book,
                (book.CopiesAvailable ?? 0) + checkedOutCopies.GetValueOrDefault(book.BookId))));
        }

        private static async Task<IResult> GetBookById(int id, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var book = await dbContext.Books
                .AsNoTracking()
                .Include(book => book.Author)
                .Include(book => book.Publisher)
                .FirstOrDefaultAsync(book => book.BookId == id, cancellationToken);

            if (book is null)
            {
                return TypedResults.NotFound();
            }

            var checkedOutCopies = await dbContext.CirculationRecords
                .CountAsync(record => record.BookId == book.BookId && record.ReturnedAt == null, cancellationToken);
            return TypedResults.Ok(ToDto(book, (book.CopiesAvailable ?? 0) + checkedOutCopies));
        }

        private static async Task<IResult> CreateBook(BookWriteDto request, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var validationError = Validate(request);
            if (validationError is not null)
            {
                return TypedResults.BadRequest(new { error = validationError });
            }

            var referencesValid = await HasValidReferences(request, dbContext, cancellationToken);
            if (!referencesValid)
            {
                return TypedResults.BadRequest(new { error = "The specified author or publisher does not exist." });
            }

            var book = new Book();
            Apply(request, book);
            book.CreatedDate = DateTime.UtcNow;
            book.Active ??= 1;

            dbContext.Books.Add(book);
            await dbContext.SaveChangesAsync(cancellationToken);

            await dbContext.Entry(book).Reference(value => value.Author).LoadAsync(cancellationToken);
            await dbContext.Entry(book).Reference(value => value.Publisher).LoadAsync(cancellationToken);
            return TypedResults.CreatedAtRoute(ToDto(book, book.CopiesAvailable ?? 0), "GetBookById", new { id = book.BookId });
        }

        private static async Task<IResult> UpdateBook(int id, BookWriteDto request, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var validationError = Validate(request);
            if (validationError is not null)
            {
                return TypedResults.BadRequest(new { error = validationError });
            }

            var book = await dbContext.Books
                .Include(value => value.Author)
                .Include(value => value.Publisher)
                .FirstOrDefaultAsync(value => value.BookId == id, cancellationToken);

            if (book is null)
            {
                return TypedResults.NotFound();
            }

            var referencesValid = await HasValidReferences(request, dbContext, cancellationToken);
            if (!referencesValid)
            {
                return TypedResults.BadRequest(new { error = "The specified author or publisher does not exist." });
            }

            Apply(request, book);
            book.UpdatedDate = DateTime.UtcNow;
            await dbContext.SaveChangesAsync(cancellationToken);

            var checkedOutCopies = await dbContext.CirculationRecords
                .CountAsync(record => record.BookId == book.BookId && record.ReturnedAt == null, cancellationToken);
            return TypedResults.Ok(ToDto(book, (book.CopiesAvailable ?? 0) + checkedOutCopies));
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

        private static async Task<bool> HasValidReferences(BookWriteDto request, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            return await dbContext.Authors.AnyAsync(author => author.AuthorId == request.AuthorId, cancellationToken)
                && await dbContext.Publishers.AnyAsync(publisher => publisher.PublisherId == request.PublisherId, cancellationToken);
        }

        private static string? Validate(BookWriteDto request)
        {
            if (string.IsNullOrWhiteSpace(request.Title))
            {
                return "Title is required.";
            }

            if (request.AuthorId <= 0 || request.PublisherId <= 0)
            {
                return "AuthorId and PublisherId must be positive values.";
            }

            if (request.CopiesAvailable < 0)
            {
                return "CopiesAvailable cannot be negative.";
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
            book.AuthorId = request.AuthorId;
            book.ISBN = request.ISBN?.Trim();
            book.PublisherId = request.PublisherId;
            book.CopiesAvailable = request.CopiesAvailable;
            book.Language = request.Language!.Trim();
            book.location = request.Location!.Trim();
            book.TenantId = request.TenantId;
            if (request.Active.HasValue)
            {
                book.Active = request.Active;
            }
        }

        private static BookDto ToDto(Book book, int totalCopies) => new()
        {
            BookId = book.BookId,
            Title = book.Title,
            AuthorId = book.AuthorId,
            Author = book.Author is null ? null : new BookAuthorDto
            {
                AuthorId = book.Author.AuthorId,
                FirstName = book.Author.FirstName,
                LastName = book.Author.LastName,
                Biography = book.Author.Biography
            },
            ISBN = book.ISBN,
            PublisherId = book.PublisherId,
            Publisher = book.Publisher is null ? null : new BookPublisherDto
            {
                PublisherId = book.Publisher.PublisherId,
                Name = book.Publisher.Name,
                Address = book.Publisher.Address
            },
            CopiesAvailable = book.CopiesAvailable,
            TotalCopies = totalCopies,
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
        public int AuthorId { get; set; }
        public string? ISBN { get; set; }
        public int PublisherId { get; set; }
        public int? CopiesAvailable { get; set; }
        public string? Language { get; set; }
        public string? Location { get; set; }
        public int? TenantId { get; set; }
        public short? Active { get; set; }
    }

    public sealed class BookDto
    {
        public int BookId { get; set; }
        public string? Title { get; set; }
        public int AuthorId { get; set; }
        public BookAuthorDto? Author { get; set; }
        public string? ISBN { get; set; }
        public int PublisherId { get; set; }
        public BookPublisherDto? Publisher { get; set; }
        public int? CopiesAvailable { get; set; }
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

    public sealed class BookAuthorDto
    {
        public int AuthorId { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? Biography { get; set; }
    }

    public sealed class BookPublisherDto
    {
        public int PublisherId { get; set; }
        public string? Name { get; set; }
        public string? Address { get; set; }
    }
}
