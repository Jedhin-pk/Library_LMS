using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LibraryMangement.Domain.LibraryManagement
{
    public class UserConfiguration : IEntityTypeConfiguration<User>
    {
        public void Configure(EntityTypeBuilder<User> builder)
        {
            builder.ToTable("Users");

            builder.HasKey(u => u.UserId);
            builder.Property(u => u.UserId).ValueGeneratedOnAdd();

            builder.Property(u => u.Username)
                .IsRequired(false)
                .HasMaxLength(50);

            builder.Property(u => u.Email)
                .IsRequired(false)
                .HasMaxLength(100);

            builder.Property(u => u.Password)
                .IsRequired(false)
                .HasMaxLength(255);

            builder.Property(u => u.FirstName)
                .HasMaxLength(50);

            builder.Property(u => u.LastName)
                .HasMaxLength(50);

            builder.Property(u => u.Gender)
                .HasMaxLength(20);

            builder.Property(u => u.PhoneNumber)
                .HasMaxLength(20);

            builder.Property(u => u.Role)
                .HasMaxLength(50);

            builder.Property(u => u.Permissions);

            // Apply GeneralAttribute configuration
            new GeneralAttributeConfiguration<User>().Configure(builder);

            builder.HasQueryFilter(c => c.Active != -1);
        }
    }
}
