using LibraryMangement.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace LibraryMangement.API.EndpointDefinitions
{
    public static class CatalogEndpointDefinition
    {
        public static void RegisterEndpoints(WebApplication app)
        {
            var catalogRoutes = app.MapGroup("/api/catalog").WithTags("Catalog");
            catalogRoutes.MapGet("/authors", GetAuthors).WithName("GetAuthors");
            catalogRoutes.MapGet("/publishers", GetPublishers).WithName("GetPublishers");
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
    }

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
