using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Persistence.Configurations;

public class UserMeasurementConfiguration : IEntityTypeConfiguration<UserMeasurement>
{
    public void Configure(EntityTypeBuilder<UserMeasurement> builder)
    {
        builder.HasKey(m => m.UserId);
        builder.Property(m => m.UserId).ValueGeneratedNever();
    }
}
