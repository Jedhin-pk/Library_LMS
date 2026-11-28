using LibraryMangement.Domain.LibraryManagement;
using LibraryMangement.API.Infrastructure;
using LibraryMangement.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace LibraryMangement.API.EndpointDefinitions
{
    public static class CirculationEndpointDefinition
    {
        public static void RegisterEndpoints(WebApplication app)
        {
            var routes = app.MapGroup("/api/circulation").WithTags("Circulation").RequirePagePermission("Circulation");
            routes.MapGet("/", GetRecords).WithName("GetCirculationRecords");
            routes.MapGet("/{id:int}", GetRecordById).WithName("GetCirculationRecordById");
            routes.MapPost("/checkout", Checkout).WithName("CheckoutBook");
            routes.MapPut("/{id:int}", UpdateRecord)
                .WithName("UpdateCirculationRecord")
                .RequireAuthorization(policy => policy.RequireRole("SuperAdmin"));
            routes.MapPost("/{id:int}/return", ReturnBook).WithName("ReturnBook");
            routes.MapPost("/{id:int}/undo-return", UndoReturnBook)
                .WithName("UndoReturnBook")
                .RequireAuthorization(policy => policy.RequireRole("SuperAdmin"));
        }

        private static async Task<IResult> GetRecords(LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var records = await dbContext.CirculationRecords
                .IgnoreQueryFilters()
                .Where(record => record.Active != -1)
                .AsNoTracking()
                .Include(record => record.Book)
                .Include(record => record.User)
                .OrderByDescending(record => record.DueAt)
                .ToListAsync(cancellationToken);

            return TypedResults.Ok(records.Select(ToDto));
        }

        private static async Task<IResult> GetRecordById(int id, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var record = await dbContext.CirculationRecords
                .IgnoreQueryFilters()
                .AsNoTracking()
                .Include(value => value.Book)
                .Include(value => value.User)
                .FirstOrDefaultAsync(value => value.CirculationRecordId == id && value.Active != -1, cancellationToken);

            return record is null ? TypedResults.NotFound() : TypedResults.Ok(ToDto(record));
        }

        private static async Task<IResult> UpdateRecord(
            int id,
            CirculationRecordUpdateRequest request,
            LibraryDbContext dbContext,
            CancellationToken cancellationToken)
        {
            if (id <= 0 || request.BookId <= 0 || request.UserId <= 0)
            {
                return TypedResults.BadRequest(new { error = "Circulation record, book, and user IDs must be positive." });
            }

            var checkedOutAt = request.CheckedOutAt.UtcDateTime;
            var dueAt = request.DueAt.UtcDateTime;
            var returnedAt = request.ReturnedAt?.UtcDateTime;
            if (dueAt <= checkedOutAt)
            {
                return TypedResults.BadRequest(new { error = "DueAt must be later than CheckedOutAt." });
            }

            if (returnedAt.HasValue && returnedAt.Value < checkedOutAt)
            {
                return TypedResults.BadRequest(new { error = "ReturnedAt cannot be earlier than CheckedOutAt." });
            }

            await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);
            var record = await dbContext.CirculationRecords
                .IgnoreQueryFilters()
                .Include(value => value.Book)
                .Include(value => value.User)
                .FirstOrDefaultAsync(value => value.CirculationRecordId == id && value.Active != -1, cancellationToken);

            if (record is null)
            {
                return TypedResults.NotFound(new { error = "Circulation record not found." });
            }

            var book = await dbContext.Books
                .IgnoreQueryFilters()
                .FirstOrDefaultAsync(value => value.BookId == request.BookId, cancellationToken);
            if (book is null)
            {
                return TypedResults.NotFound(new { error = "Book not found." });
            }

            if ((book.Active == 0 || book.Active == -1) && book.BookId != record.BookId)
            {
                return TypedResults.Conflict(new { error = "An inactive book cannot be assigned to this checkout." });
            }

            var user = await dbContext.Users
                .IgnoreQueryFilters()
                .FirstOrDefaultAsync(
                    value => value.UserId == request.UserId && (value.Role == "Member" || value.UserId == record.UserId),
                    cancellationToken);
            if (user is null)
            {
                return TypedResults.NotFound(new { error = "Member not found." });
            }

            if ((user.Active == 0 || user.Active == -1) && user.UserId != record.UserId)
            {
                return TypedResults.Conflict(new { error = "An inactive member cannot be assigned to this checkout." });
            }

            if (!returnedAt.HasValue)
            {
                var checkedOutCopies = await dbContext.CirculationRecords
                    .IgnoreQueryFilters()
                    .CountAsync(value =>
                        value.BookId == book.BookId
                        && value.CirculationRecordId != record.CirculationRecordId
                        && value.ReturnedAt == null
                        && value.Active != -1,
                        cancellationToken);
                if (book.TotalCopies - checkedOutCopies <= 0)
                {
                    return TypedResults.Conflict(new { error = "No available copy can be reserved for this checkout." });
                }
            }

            record.BookId = book.BookId;
            record.Book = book;
            record.UserId = user.UserId;
            record.User = user;
            record.TenantId = user.TenantId ?? book.TenantId;
            record.CheckedOutAt = checkedOutAt;
            record.DueAt = dueAt;
            record.ReturnedAt = returnedAt;
            record.UpdatedDate = DateTime.UtcNow;
            await dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return TypedResults.Ok(ToDto(record));
        }

        private static async Task<IResult> Checkout(CheckoutRequest request, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            if (request.BookId <= 0 || request.UserId <= 0)
            {
                return TypedResults.BadRequest(new { error = "BookId and UserId must be positive values." });
            }

            var now = DateTime.UtcNow;
            var dueAt = request.DueAt?.UtcDateTime ?? now.AddDays(14);
            if (dueAt <= now)
            {
                return TypedResults.BadRequest(new { error = "DueAt must be a future date and time." });
            }

            await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);

            var book = await dbContext.Books.FirstOrDefaultAsync(value => value.BookId == request.BookId, cancellationToken);
            if (book is null)
            {
                return TypedResults.NotFound(new { error = "Book not found or inactive." });
            }

            if (book.Active == 0)
            {
                return TypedResults.Conflict(new { error = "This book is inactive and cannot be checked out." });
            }

            var checkedOutCopies = await dbContext.CirculationRecords
                .CountAsync(record => record.BookId == book.BookId && record.ReturnedAt == null && record.Active != -1, cancellationToken);
            if (book.TotalCopies - checkedOutCopies <= 0)
            {
                return TypedResults.Conflict(new { error = "No copies of this book are available." });
            }

            var user = await dbContext.Users.FirstOrDefaultAsync(
                value => value.UserId == request.UserId && value.Role == "Member",
                cancellationToken);
            if (user is null)
            {
                return TypedResults.NotFound(new { error = "Member not found or inactive." });
            }

            if (user.Active == 0)
            {
                return TypedResults.Conflict(new { error = "This member is inactive and cannot check out books." });
            }

            var record = new CirculationRecord
            {
                BookId = book.BookId,
                UserId = user.UserId,
                CheckedOutAt = now,
                DueAt = dueAt,
                TenantId = user.TenantId ?? book.TenantId,
                Active = 1,
                CreatedDate = now
            };
            dbContext.CirculationRecords.Add(record);

            await dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return TypedResults.Created($"/api/circulation/{record.CirculationRecordId}", ToDto(record));
        }

        private static CirculationRecordDto ToDto(CirculationRecord record) => new(
            record.CirculationRecordId,
            record.BookId,
            record.Book.Title,
            record.UserId,
            record.User.Username,
            record.User.FirstName,
            record.User.LastName,
            AsUtc(record.CheckedOutAt),
            AsUtc(record.DueAt),
            record.ReturnedAt.HasValue ? AsUtc(record.ReturnedAt.Value) : null,
            record.TenantId,
            record.Active);

        private static DateTimeOffset AsUtc(DateTime value) =>
            new(DateTime.SpecifyKind(value, DateTimeKind.Utc));

        private static async Task<IResult> ReturnBook(int id, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            if (id <= 0)
            {
                return TypedResults.BadRequest(new { error = "Circulation record ID must be positive." });
            }

            await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);
            var record = await dbContext.CirculationRecords
                .IgnoreQueryFilters()
                .Include(value => value.Book)
                .Include(value => value.User)
                .FirstOrDefaultAsync(value => value.CirculationRecordId == id && value.Active != -1, cancellationToken);

            if (record is null)
            {
                return TypedResults.NotFound(new { error = "Circulation record not found." });
            }

            if (record.ReturnedAt.HasValue)
            {
                return TypedResults.Conflict(new { error = "This book has already been returned." });
            }

            var now = DateTime.UtcNow;
            record.ReturnedAt = now;
            record.UpdatedDate = now;
            await dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return TypedResults.Ok(ToDto(record));
        }

        private static async Task<IResult> UndoReturnBook(int id, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            if (id <= 0)
            {
                return TypedResults.BadRequest(new { error = "Circulation record ID must be positive." });
            }

            await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);
            var record = await dbContext.CirculationRecords
                .IgnoreQueryFilters()
                .Include(value => value.Book)
                .Include(value => value.User)
                .FirstOrDefaultAsync(value => value.CirculationRecordId == id && value.Active != -1, cancellationToken);

            if (record is null)
            {
                return TypedResults.NotFound(new { error = "Circulation record not found." });
            }

            if (!record.ReturnedAt.HasValue)
            {
                return TypedResults.Conflict(new { error = "This book has not been returned." });
            }

            var checkedOutCopies = await dbContext.CirculationRecords
                .CountAsync(value => value.BookId == record.BookId && value.ReturnedAt == null && value.Active != -1, cancellationToken);
            if (record.Book.TotalCopies - checkedOutCopies <= 0)
            {
                return TypedResults.Conflict(new { error = "No available copy can be reserved for this checkout." });
            }

            var now = DateTime.UtcNow;
            record.ReturnedAt = null;
            record.UpdatedDate = now;
            await dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            return TypedResults.Ok(ToDto(record));
        }
    }

    public sealed record CheckoutRequest(int BookId, int UserId, DateTimeOffset? DueAt = null);
    public sealed record CirculationRecordUpdateRequest(
        int BookId,
        int UserId,
        DateTimeOffset CheckedOutAt,
        DateTimeOffset DueAt,
        DateTimeOffset? ReturnedAt);

    public sealed record CirculationRecordDto(
        int CirculationRecordId,
        int BookId,
        string? BookTitle,
        int UserId,
        string? Username,
        string? FirstName,
        string? LastName,
        DateTimeOffset CheckedOutAt,
        DateTimeOffset DueAt,
        DateTimeOffset? ReturnedAt,
        int? TenantId,
        short? Active);
}
