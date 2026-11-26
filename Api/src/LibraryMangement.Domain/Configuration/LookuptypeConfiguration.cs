using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class LookuptypeConfiguration : IEntityTypeConfiguration<Lookuptype>
    {
        public void Configure(EntityTypeBuilder<Lookuptype> builder)
        {
            builder.ToTable("Lookuptypes");

            builder.HasKey(t => t.LookuptypeId);
            builder.Property(t => t.LookuptypeId).ValueGeneratedNever();

            builder.Property(t => t.Name)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(t => t.Description)
                .HasMaxLength(500);

            // Apply GeneralAttribute configuration
            new GeneralAttributeConfiguration<Lookuptype>().Configure(builder);

            // Optional: Add a global query filter for soft deletes
            builder.HasQueryFilter(t => t.Active != -1);
        }
    }
}
