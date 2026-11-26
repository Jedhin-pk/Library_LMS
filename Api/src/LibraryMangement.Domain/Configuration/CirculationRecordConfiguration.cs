using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class CirculationRecordConfiguration : IEntityTypeConfiguration<CirculationRecord>
    {
        public void Configure(EntityTypeBuilder<CirculationRecord> builder)
        {
            builder.ToTable("CirculationRecords");
            builder.HasKey(record => record.CirculationRecordId);
            builder.Property(record => record.CirculationRecordId).ValueGeneratedOnAdd();
            builder.Property(record => record.CheckedOutAt).IsRequired();
            builder.Property(record => record.DueAt).IsRequired();
            builder.Property(record => record.ReturnedAt).IsRequired(false);

            builder.HasOne(record => record.Book)
                .WithMany()
                .HasForeignKey(record => record.BookId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(record => record.User)
                .WithMany()
                .HasForeignKey(record => record.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex(record => record.BookId);
            builder.HasIndex(record => record.UserId);
            builder.HasIndex(record => record.ReturnedAt);

            new GeneralAttributeConfiguration<CirculationRecord>().Configure(builder);
            builder.HasQueryFilter(record => record.Active != -1);
        }
    }
}
