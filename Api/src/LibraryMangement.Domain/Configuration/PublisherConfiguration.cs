using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class PublisherConfiguration : IEntityTypeConfiguration<Publisher>
    {
        public void Configure(EntityTypeBuilder<Publisher> builder)
        {
            builder.ToTable("Publishers");

            builder.HasKey(p => p.PublisherId);
            builder.Property(p => p.PublisherId).ValueGeneratedNever();

            builder.Property(p => p.Name)
                .HasMaxLength(100);

            builder.Property(p => p.Address)
                .IsRequired(false)
                .HasMaxLength(200);

            // Apply GeneralAttribute configuration
            new GeneralAttributeConfiguration<Publisher>().Configure(builder);

            builder.HasQueryFilter(c => c.Active != -1);
        }
    }
}
