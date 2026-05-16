using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Persistence.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.HasKey(u => u.Id);
        builder.Property(u => u.Username).IsRequired().HasMaxLength(50);
        builder.HasIndex(u => u.Username).IsUnique();
        builder.HasOne(u => u.Measurement).WithOne(m => m.User).HasForeignKey<UserMeasurement>(m => m.UserId);
        builder.HasOne(u => u.Settings).WithOne(s => s.User).HasForeignKey<UserSettings>(s => s.UserId);
        builder.HasMany(u => u.Sessions).WithOne(s => s.User).HasForeignKey(s => s.UserId);
    }
}
