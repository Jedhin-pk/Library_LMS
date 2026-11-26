using LibraryMangement.Domain.LibraryManagement;
using Microsoft.EntityFrameworkCore;

namespace LibraryMangement.Infrastructure.Persistence
{
    public class LibraryDbContext : DbContext
    {

        public LibraryDbContext(DbContextOptions<LibraryDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Book> Books { get; set; }
        public DbSet<CirculationRecord> CirculationRecords { get; set; }
        public DbSet<Author> Authors { get; set; }
        public DbSet<Publisher> Publishers { get; set; }
        public DbSet<Lookup> Lookups { get; set; }
        public DbSet<Lookuptype> Lookuptypes { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            if (!Database.IsSqlite())
            {
                modelBuilder.HasDefaultSchema("Library_data");
            }

            modelBuilder.ApplyConfiguration(new UserConfiguration());
            modelBuilder.ApplyConfiguration(new BookConfiguration());
            modelBuilder.ApplyConfiguration(new CirculationRecordConfiguration());
            modelBuilder.ApplyConfiguration(new AuthorConfiguration());
            modelBuilder.ApplyConfiguration(new PublisherConfiguration());
            modelBuilder.ApplyConfiguration(new LookupConfiguration());
            modelBuilder.ApplyConfiguration(new LookuptypeConfiguration());            

            base.OnModelCreating(modelBuilder);
        }
    }
}
