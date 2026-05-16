using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Persistence.Configurations;

public class ChatMessageConfiguration : IEntityTypeConfiguration<ChatMessage>
{
    public void Configure(EntityTypeBuilder<ChatMessage> builder)
    {
        builder.HasKey(m => m.Id);
        builder.Property(m => m.Content).IsRequired();
        builder.Property(m => m.Role).HasConversion<string>();
        builder.HasOne(m => m.User).WithMany(u => u.ChatMessages).HasForeignKey(m => m.UserId);
    }
}
