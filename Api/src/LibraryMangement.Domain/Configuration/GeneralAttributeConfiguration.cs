using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class GeneralAttributeConfiguration<T> : IEntityTypeConfiguration<T> where T : GeneralAttribute
    {
        public void Configure(EntityTypeBuilder<T> builder)
        {
            builder.Property(e => e.Active)
                .IsRequired(false);

            builder.Property(e => e.CreatedById).IsRequired(false);

            builder.Property(e => e.CreatedDate).IsRequired(false);

            builder.Property(e => e.UpdatedById).IsRequired(false);

            builder.Property(e => e.UpdatedDate).IsRequired(false);

            //--Global filter
            builder.HasQueryFilter(c => c.Active != -1);
        }
    }
}
