using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class BookConfiguration : IEntityTypeConfiguration<Book>
    {
        public void Configure(EntityTypeBuilder<Book> builder)
        {
            builder.ToTable("Books");

            builder.HasKey(b => b.BookId);
            builder.Property(b => b.BookId).ValueGeneratedOnAdd();

            builder.Property(b => b.Title)
                .IsRequired()
                .HasMaxLength(200);

            builder.Property(b => b.ISBN)
                .HasMaxLength(20);

            builder.Property(b => b.Author)
                .HasMaxLength(120);

            builder.Property(b => b.Publisher)
                .HasMaxLength(100);

            builder.Property(b => b.Language)
                .HasMaxLength(50);

            builder.Property(b => b.location)
                .HasMaxLength(100);

            builder.Property(b => b.TotalCopies)
                .IsRequired();

            // Apply GeneralAttribute configuration
            new GeneralAttributeConfiguration<Book>().Configure(builder);

            builder.HasQueryFilter(c => c.Active != -1);
        }
    }
}
