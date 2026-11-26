using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class AuthorConfiguration : IEntityTypeConfiguration<Author>
    {
        public void Configure(EntityTypeBuilder<Author> builder)
        {
            builder.ToTable("Authors");

            builder.HasKey(a => a.AuthorId);
            builder.Property(a => a.AuthorId).ValueGeneratedNever();

            builder.Property(a => a.FirstName)
                .HasMaxLength(50);

            builder.Property(a => a.LastName)
                .HasMaxLength(50);

            builder.Property(a => a.Biography)
                .IsRequired(false)
                .HasMaxLength(1000);

            // Apply GeneralAttribute configuration
            new GeneralAttributeConfiguration<Author>().Configure(builder);

            builder.HasQueryFilter(c => c.Active != -1);
        }
    }
}
