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

            builder.Property(b => b.Language)
                .HasMaxLength(50);

            builder.Property(b => b.location)
                .HasMaxLength(100);

            builder.Property(b => b.CopiesAvailable);

            // Relationships
            builder.HasOne(b => b.Author)
                .WithMany()
                .HasForeignKey(b => b.AuthorId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(b => b.Publisher)
                .WithMany()
                .HasForeignKey(b => b.PublisherId)
                .OnDelete(DeleteBehavior.Restrict);

            // Apply GeneralAttribute configuration
            new GeneralAttributeConfiguration<Book>().Configure(builder);

            builder.HasQueryFilter(c => c.Active != -1);
        }
    }
}
