using LibraryMangement.API.EndpointDefinitions;
using LibraryMangement.API.Infrastructure;
using LibraryMangement.Application;
using LibraryMangement.Application.Contracts;
using LibraryMangement.Infrastructure.Auth;
using LibraryMangement.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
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

        if (!dbContext.Users.IgnoreQueryFilters().Any())
        {
            dbContext.Users.Add(new LibraryMangement.Domain.LibraryManagement.User
            {
                Username = "admin",
                Email = "admin@library.com",
                Password = "Vayanasala@123",
                FirstName = "Admin",
                LastName = "User",
                Role = "Admin",
                Active = 1,
                CreatedDate = DateTime.UtcNow
            });
            dbContext.SaveChanges();
        }
        else
        {
            var defaultAdmin = dbContext.Users.IgnoreQueryFilters()
                .FirstOrDefault(u => u.Email == "admin@library.com" && u.Password == "Admin@123");
            if (defaultAdmin != null)
            {
                defaultAdmin.Password = "Vayanasala@123";
                dbContext.SaveChanges();
            }
        }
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
CatalogEndpointDefinition.RegisterEndpoints(app);
CirculationEndpointDefinition.RegisterEndpoints(app);
AuthEndpointDefinition.RegisterEndpoints(app);

app.Run();
