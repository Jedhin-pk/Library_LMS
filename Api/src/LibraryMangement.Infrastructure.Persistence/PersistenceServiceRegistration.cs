using LibraryMangement.Application.Contracts;
using LibraryMangement.Infrastructure.Persistence.Repositories;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;


namespace LibraryMangement.Infrastructure.Persistence
{
    public static class PersistenceServiceRegistration
    {
        public static IServiceCollection AddPersistenceServices(this IServiceCollection services, IConfiguration configuration, string contentRootPath)
        {
            var defaultDb = configuration["DatabaseSettings:DefaultDB"];
            var connectionString = configuration.GetConnectionString("DefaultConnection");

            services.AddDbContext<LibraryDbContext>(options =>
            {
                if (string.Equals(defaultDb, "PostgreSQL", StringComparison.OrdinalIgnoreCase))
                {
                    options.UseNpgsql(connectionString, npgsqlOptions =>
                        npgsqlOptions.MigrationsHistoryTable("__EFMigrationsHistory", "Library_data"));
                }
                else
                {
                    var sqliteConnection = new SqliteConnectionStringBuilder(connectionString);
                    if (!string.IsNullOrWhiteSpace(sqliteConnection.DataSource)
                        && sqliteConnection.DataSource != ":memory:"
                        && !Path.IsPathRooted(sqliteConnection.DataSource))
                    {
                        sqliteConnection.DataSource = Path.GetFullPath(sqliteConnection.DataSource, contentRootPath);
                    }

                    options.UseSqlite(sqliteConnection.ConnectionString);
                }
            });

            services.AddScoped<IUnitOfWork, UnitOfWork>();
            services.AddScoped<IUserRepository, UserRepository>();

            return services;
        }
    }
}
