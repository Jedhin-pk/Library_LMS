using LibraryMangement.API.EndpointDefinitions;
using LibraryMangement.API.Infrastructure;
using LibraryMangement.Application;
using LibraryMangement.Application.Contracts;
using LibraryMangement.Infrastructure.Auth;
using LibraryMangement.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using System.Net.Mail;
using Serilog;


var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddPersistenceServices(builder.Configuration, builder.Environment.ContentRootPath);
builder.Services.ConfigureApplicationService();

builder.Services.AddScoped<IJwtTokenGenerator, JwtTokenGenerator>();
builder.Services.AddScoped<IPasswordHasher, PasswordHasher>();
builder.Services.AddSingleton<JwtTokenGenerator>();

Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .Enrich.FromLogContext()
    .WriteTo.Console()
    .WriteTo.File("logs/log-.txt", rollingInterval: RollingInterval.Day)
    .CreateLogger();

builder.Host.UseSerilog();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<LibraryDbContext>();
    if (dbContext.Database.IsSqlite())
    {
        dbContext.Database.EnsureCreated();
        dbContext.Database.ExecuteSqlRaw("""
            CREATE TABLE IF NOT EXISTS "CirculationRecords" (
                "CirculationRecordId" INTEGER NOT NULL CONSTRAINT "PK_CirculationRecords" PRIMARY KEY AUTOINCREMENT,
                "BookId" INTEGER NOT NULL,
                "UserId" INTEGER NOT NULL,
                "CheckedOutAt" TEXT NOT NULL,
                "DueAt" TEXT NOT NULL,
                "ReturnedAt" TEXT NULL,
                "TenantId" INTEGER NULL,
                "Active" INTEGER NULL,
                "CreatedById" INTEGER NULL,
                "CreatedDate" TEXT NULL,
                "UpdatedById" INTEGER NULL,
                "UpdatedDate" TEXT NULL,
                CONSTRAINT "FK_CirculationRecords_Books_BookId" FOREIGN KEY ("BookId") REFERENCES "Books" ("BookId") ON DELETE RESTRICT,
                CONSTRAINT "FK_CirculationRecords_Users_UserId" FOREIGN KEY ("UserId") REFERENCES "Users" ("UserId") ON DELETE RESTRICT
            );
            CREATE INDEX IF NOT EXISTS "IX_CirculationRecords_BookId" ON "CirculationRecords" ("BookId");
            CREATE INDEX IF NOT EXISTS "IX_CirculationRecords_UserId" ON "CirculationRecords" ("UserId");
            CREATE INDEX IF NOT EXISTS "IX_CirculationRecords_ReturnedAt" ON "CirculationRecords" ("ReturnedAt");
            """);

        SqliteUserSchemaBootstrapper.EnsureSchema(dbContext);
        SqliteBookCatalogSchemaBootstrapper.EnsureSchema(dbContext);
    }
}

var superAdminEmail = builder.Configuration["SuperAdmin:Email"]?.Trim().ToLowerInvariant();
var superAdminPassword = builder.Configuration["SuperAdmin:Password"];
if (string.IsNullOrWhiteSpace(superAdminEmail) || string.IsNullOrWhiteSpace(superAdminPassword))
{
    app.Logger.LogWarning("Super Admin bootstrap is not configured. Set SuperAdmin:Email and SuperAdmin:Password using a secret provider.");
}
else if (!MailAddress.TryCreate(superAdminEmail, out _) || superAdminEmail.Length > 100 || superAdminPassword.Length is < 12 or > 128)
{
    throw new InvalidOperationException("Super Admin bootstrap requires a valid email and a password between 12 and 128 characters.");
}
else
{
    using var scope = app.Services.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<LibraryDbContext>();
    var passwordHasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();
    var superAdmin = dbContext.Users.IgnoreQueryFilters()
        .FirstOrDefault(user => user.Role == "SuperAdmin");
    if (superAdmin is null)
    {
        var existingEmail = dbContext.Users.IgnoreQueryFilters().FirstOrDefault(user => user.Email == superAdminEmail);
        if (existingEmail is not null && !string.Equals(existingEmail.Role, "Admin", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException("The configured Super Admin email is already assigned to a non-Admin user.");
        }
        superAdmin = existingEmail;
    }

    if (superAdmin is null)
    {
        superAdmin = new LibraryMangement.Domain.LibraryManagement.User
        {
            CreatedDate = DateTime.UtcNow,
            Active = 1
        };
        dbContext.Users.Add(superAdmin);
    }

    var username = superAdminEmail.Split('@')[0];
    superAdmin.Username = username[..Math.Min(username.Length, 50)];
    superAdmin.Email = superAdminEmail;
    if (!passwordHasher.Verify(superAdminPassword, superAdmin.Password))
    {
        superAdmin.Password = passwordHasher.Hash(superAdminPassword);
    }
    superAdmin.FirstName = "Super";
    superAdmin.LastName = "Admin";
    superAdmin.Role = "SuperAdmin";
    superAdmin.Active = 1;
    superAdmin.Permissions = null;
    dbContext.SaveChanges();
}

using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<LibraryDbContext>();
    var passwordHasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();
    var legacyAdmins = dbContext.Users.IgnoreQueryFilters()
        .Where(user => (user.Role == "Admin" || user.Role == "SuperAdmin") && user.Password != null)
        .ToList();
    var upgradedAny = false;
    foreach (var admin in legacyAdmins.Where(user => passwordHasher.NeedsRehash(user.Password)))
    {
        admin.Password = passwordHasher.Hash(admin.Password!);
        upgradedAny = true;
    }

    if (upgradedAny)
    {
        dbContext.SaveChanges();
    }
}

// Add CORS middleware
app.UseCors("CorsPolicy");

app.UseAuthentication();
app.UseAuthorization();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

//app.UseHttpsRedirection();

app.UseMiddleware<ExceptionHandlingMiddleware>();

app.MapControllers();

// Register endpoints
UserEndpointDefinition.RegisterEndpoints(app);
BookEndpointDefinition.RegisterEndpoints(app);
CirculationEndpointDefinition.RegisterEndpoints(app);
AuthEndpointDefinition.RegisterEndpoints(app);

app.Run();
