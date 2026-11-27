using LibraryMangement.Domain.LibraryManagement;
using LibraryMangement.API.Infrastructure;
using LibraryMangement.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace LibraryMangement.API.EndpointDefinitions
{
    public static class CatalogEndpointDefinition
    {
        public static void RegisterEndpoints(WebApplication app)
        {
            var catalogRoutes = app.MapGroup("/api/catalog").WithTags("Catalog");
            var authorRoutes = catalogRoutes.MapGroup("/authors").RequirePagePermission("Authors");
            var publisherRoutes = catalogRoutes.MapGroup("/publishers").RequirePagePermission("Publishers");
            authorRoutes.MapGet("/", GetAuthors).WithName("GetAuthors");
            authorRoutes.MapGet("/{id:int}", GetAuthorById).WithName("GetAuthorById");
            authorRoutes.MapPost("/", CreateAuthor).WithName("CreateAuthor");
            authorRoutes.MapPut("/{id:int}", UpdateAuthor).WithName("UpdateAuthor");
            authorRoutes.MapDelete("/{id:int}", DeleteAuthor).WithName("DeleteAuthor");
            publisherRoutes.MapGet("/", GetPublishers).WithName("GetPublishers");
            publisherRoutes.MapGet("/{id:int}", GetPublisherById).WithName("GetPublisherById");
            publisherRoutes.MapPost("/", CreatePublisher).WithName("CreatePublisher");
            publisherRoutes.MapPut("/{id:int}", UpdatePublisher).WithName("UpdatePublisher");
            publisherRoutes.MapDelete("/{id:int}", DeletePublisher).WithName("DeletePublisher");
        }

        private static async Task<IResult> GetAuthors(LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var authors = await dbContext.Authors
                .AsNoTracking()
                .OrderBy(author => author.AuthorId)
                .Select(author => new AuthorListItem(
                    author.AuthorId,
                    author.FirstName,
                    author.LastName,
                    author.Biography,
                    author.TenantId,
                    author.Active,
                    author.CreatedDate,
                    author.UpdatedDate))
                .ToListAsync(cancellationToken);

            return TypedResults.Ok(authors);
        }

        private static async Task<IResult> GetPublishers(LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var publishers = await dbContext.Publishers
                .AsNoTracking()
                .OrderBy(publisher => publisher.PublisherId)
                .Select(publisher => new PublisherListItem(
                    publisher.PublisherId,
                    publisher.Name,
                    publisher.Address,
                    publisher.TenantId,
                    publisher.Active,
                    publisher.CreatedDate,
                    publisher.UpdatedDate))
                .ToListAsync(cancellationToken);

            return TypedResults.Ok(publishers);
        }

        private static async Task<IResult> GetAuthorById(int id, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var author = await dbContext.Authors.AsNoTracking()
                .FirstOrDefaultAsync(value => value.AuthorId == id, cancellationToken);
            return author is null ? TypedResults.NotFound() : TypedResults.Ok(ToAuthorListItem(author));
        }

        private static async Task<IResult> GetPublisherById(int id, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var publisher = await dbContext.Publishers.AsNoTracking()
                .FirstOrDefaultAsync(value => value.PublisherId == id, cancellationToken);
            return publisher is null ? TypedResults.NotFound() : TypedResults.Ok(ToPublisherListItem(publisher));
        }

        private static async Task<IResult> CreateAuthor(AuthorWriteRequest request, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.FirstName) || string.IsNullOrWhiteSpace(request.LastName))
            {
                return TypedResults.BadRequest(new { error = "First name and last name are required." });
            }

            if (request.FirstName.Length > 50 || request.LastName.Length > 50 || request.Biography?.Length > 1000)
            {
                return TypedResults.BadRequest(new { error = "Author fields exceed the maximum allowed length." });
            }

            var authorId = (await dbContext.Authors.IgnoreQueryFilters()
                .MaxAsync(author => (int?)author.AuthorId, cancellationToken) ?? 0) + 1;
            var author = new Author
            {
                AuthorId = authorId,
                FirstName = request.FirstName.Trim(),
                LastName = request.LastName.Trim(),
                Biography = request.Biography?.Trim(),
                TenantId = request.TenantId,
                Active = 1,
                CreatedDate = DateTime.UtcNow
            };

            dbContext.Authors.Add(author);
            await dbContext.SaveChangesAsync(cancellationToken);
            return TypedResults.CreatedAtRoute(ToAuthorListItem(author), "GetAuthorById", new { id = author.AuthorId });
        }

        private static async Task<IResult> UpdateAuthor(int id, AuthorWriteRequest request, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.FirstName) || string.IsNullOrWhiteSpace(request.LastName))
            {
                return TypedResults.BadRequest(new { error = "First name and last name are required." });
            }

            if (request.FirstName.Length > 50 || request.LastName.Length > 50 || request.Biography?.Length > 1000)
            {
                return TypedResults.BadRequest(new { error = "Author fields exceed the maximum allowed length." });
            }

            var author = await dbContext.Authors.FirstOrDefaultAsync(value => value.AuthorId == id, cancellationToken);
            if (author is null)
            {
                return TypedResults.NotFound();
            }

            author.FirstName = request.FirstName.Trim();
            author.LastName = request.LastName.Trim();
            author.Biography = request.Biography?.Trim();
            author.TenantId = request.TenantId;
            author.Active = request.Active ?? author.Active;
            author.UpdatedDate = DateTime.UtcNow;
            await dbContext.SaveChangesAsync(cancellationToken);
            return TypedResults.Ok(ToAuthorListItem(author));
        }

        private static async Task<IResult> DeleteAuthor(int id, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var author = await dbContext.Authors.FirstOrDefaultAsync(value => value.AuthorId == id, cancellationToken);
            if (author is null)
            {
                return TypedResults.NotFound();
            }

            author.Active = -1;
            author.UpdatedDate = DateTime.UtcNow;
            await dbContext.SaveChangesAsync(cancellationToken);
            return TypedResults.NoContent();
        }

        private static async Task<IResult> CreatePublisher(PublisherWriteRequest request, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Name))
            {
                return TypedResults.BadRequest(new { error = "Publisher name is required." });
            }

            if (request.Name.Length > 100 || request.Address?.Length > 200)
            {
                return TypedResults.BadRequest(new { error = "Publisher fields exceed the maximum allowed length." });
            }

            var publisherId = (await dbContext.Publishers.IgnoreQueryFilters()
                .MaxAsync(publisher => (int?)publisher.PublisherId, cancellationToken) ?? 0) + 1;
            var publisher = new Publisher
            {
                PublisherId = publisherId,
                Name = request.Name.Trim(),
                Address = request.Address?.Trim(),
                TenantId = request.TenantId,
                Active = 1,
                CreatedDate = DateTime.UtcNow
            };

            dbContext.Publishers.Add(publisher);
            await dbContext.SaveChangesAsync(cancellationToken);
            return TypedResults.CreatedAtRoute(ToPublisherListItem(publisher), "GetPublisherById", new { id = publisher.PublisherId });
        }

        private static async Task<IResult> UpdatePublisher(int id, PublisherWriteRequest request, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Name))
            {
                return TypedResults.BadRequest(new { error = "Publisher name is required." });
            }

            if (request.Name.Length > 100 || request.Address?.Length > 200)
            {
                return TypedResults.BadRequest(new { error = "Publisher fields exceed the maximum allowed length." });
            }

            var publisher = await dbContext.Publishers.FirstOrDefaultAsync(value => value.PublisherId == id, cancellationToken);
            if (publisher is null)
            {
                return TypedResults.NotFound();
            }

            publisher.Name = request.Name.Trim();
            publisher.Address = request.Address?.Trim();
            publisher.TenantId = request.TenantId;
            publisher.Active = request.Active ?? publisher.Active;
            publisher.UpdatedDate = DateTime.UtcNow;
            await dbContext.SaveChangesAsync(cancellationToken);
            return TypedResults.Ok(ToPublisherListItem(publisher));
        }

        private static async Task<IResult> DeletePublisher(int id, LibraryDbContext dbContext, CancellationToken cancellationToken)
        {
            var publisher = await dbContext.Publishers.FirstOrDefaultAsync(value => value.PublisherId == id, cancellationToken);
            if (publisher is null)
            {
                return TypedResults.NotFound();
            }

            publisher.Active = -1;
            publisher.UpdatedDate = DateTime.UtcNow;
            await dbContext.SaveChangesAsync(cancellationToken);
            return TypedResults.NoContent();
        }

        private static AuthorListItem ToAuthorListItem(Author author) =>
            new(author.AuthorId, author.FirstName, author.LastName, author.Biography, author.TenantId, author.Active, author.CreatedDate, author.UpdatedDate);

        private static PublisherListItem ToPublisherListItem(Publisher publisher) =>
            new(publisher.PublisherId, publisher.Name, publisher.Address, publisher.TenantId, publisher.Active, publisher.CreatedDate, publisher.UpdatedDate);
    }

    public sealed record AuthorWriteRequest(string? FirstName, string? LastName, string? Biography, int? TenantId, short? Active);

    public sealed record PublisherWriteRequest(string? Name, string? Address, int? TenantId, short? Active);

    public sealed record AuthorListItem(
        int AuthorId,
        string? FirstName,
        string? LastName,
        string? Biography,
        int? TenantId,
        short? Active,
        DateTime? CreatedDate,
        DateTime? UpdatedDate);

    public sealed record PublisherListItem(
        int PublisherId,
        string? Name,
        string? Address,
        int? TenantId,
        short? Active,
        DateTime? CreatedDate,
        DateTime? UpdatedDate);
}
