using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using LibraryMangement.Domain.LibraryManagement;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class LookupConfiguration : IEntityTypeConfiguration<Lookup>
    {
        public void Configure(EntityTypeBuilder<Lookup> builder)
        {
            builder.ToTable("Lookups");

            builder.HasKey(l => l.LookupId);
            builder.Property(l => l.LookupId).ValueGeneratedNever();

            builder.Property(l => l.Code)
                .HasMaxLength(50);

            builder.Property(l => l.Value)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(l => l.Description)
                .HasMaxLength(500);

            // Relationship to Lookuptype
            builder.HasOne(l => l.LookUpType)
                .WithMany()
                .HasForeignKey(l => l.LookUpTypeId)
                .OnDelete(DeleteBehavior.Restrict);

            // Apply GeneralAttribute configuration
            new GeneralAttributeConfiguration<Lookup>().Configure(builder);
            
            builder.HasQueryFilter(c => c.Active != -1);
        }
    }
}
