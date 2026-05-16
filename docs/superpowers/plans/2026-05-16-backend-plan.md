# Backend (.NET 8 Web API) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** .NET 8 Clean Architecture Web API — şifresiz session auth, 400 ürün seed data, ürün/sepet/sipariş CRUD ve Gemini SSE streaming chat.

**Architecture:** Domain → Application → Persistence → WebApi katman sırası. DbContext IAppDbContext arayüzü üzerinden erişilir. SessionMiddleware her istekte X-Session-Id header'ını çözümleyerek UserId'yi HttpContext.Items'a yazar. ChatService Gemini'ye HttpClient ile bağlanır, SSE chunk'larını doğrudan controller üzerinden client'a iletir.

**Tech Stack:** .NET 8, EF Core 8 + SQLite, xUnit 2, Microsoft.EntityFrameworkCore.InMemory (test), System.Text.Json

---

## Dosya Haritası

```
backend/
├── TrendyolClone.sln
├── TrendyolClone.Domain/
│   ├── Entities/
│   │   ├── User.cs
│   │   ├── UserSession.cs
│   │   ├── UserMeasurement.cs
│   │   ├── UserSettings.cs
│   │   ├── Product.cs
│   │   ├── CartItem.cs
│   │   ├── Order.cs
│   │   ├── OrderItem.cs
│   │   └── ChatMessage.cs
│   └── Enums/
│       ├── BodyType.cs
│       ├── ProductCategory.cs
│       ├── ColorTone.cs
│       ├── ProductSize.cs
│       ├── Season.cs
│       ├── ChatRole.cs
│       └── OrderStatus.cs
├── TrendyolClone.Application/
│   ├── DTOs/
│   │   ├── Auth/LoginRequest.cs
│   │   ├── Auth/LoginResponse.cs
│   │   ├── Profile/ProfileDto.cs
│   │   ├── Profile/UpdateMeasurementsDto.cs
│   │   ├── Profile/UpdateSettingsDto.cs
│   │   ├── Product/ProductDto.cs
│   │   ├── Product/ProductListQuery.cs
│   │   ├── Product/PagedResult.cs
│   │   ├── Cart/CartDto.cs
│   │   ├── Cart/AddToCartRequest.cs
│   │   ├── Cart/UpdateCartItemRequest.cs
│   │   ├── Chat/ChatRequest.cs
│   │   ├── Chat/ChatMessageDto.cs
│   │   ├── Order/CreateOrderRequest.cs
│   │   └── Order/OrderDto.cs
│   ├── Interfaces/IAppDbContext.cs
│   └── Services/
│       ├── AuthService.cs
│       ├── ProfileService.cs
│       ├── ProductService.cs
│       ├── CartService.cs
│       ├── ChatService.cs
│       └── OrderService.cs
├── TrendyolClone.Persistence/
│   ├── Contexts/AppDbContext.cs
│   ├── Configurations/
│   │   ├── UserConfiguration.cs
│   │   ├── ProductConfiguration.cs
│   │   ├── CartItemConfiguration.cs
│   │   ├── OrderConfiguration.cs
│   │   └── ChatMessageConfiguration.cs
│   ├── Seed/ProductSeeder.cs
│   └── Extensions/PersistenceServiceExtensions.cs
├── TrendyolClone.WebApi/
│   ├── Controllers/
│   │   ├── ApiController.cs
│   │   ├── AuthController.cs
│   │   ├── ProfileController.cs
│   │   ├── ProductsController.cs
│   │   ├── CartController.cs
│   │   ├── ChatController.cs
│   │   └── OrdersController.cs
│   ├── Middleware/SessionMiddleware.cs
│   └── Program.cs
└── TrendyolClone.Tests/
    ├── AuthServiceTests.cs
    ├── ProductServiceTests.cs
    └── CartServiceTests.cs
```

---

## Task 1: Solution ve Proje İskeleti

**Files:**
- Create: `backend/TrendyolClone.sln` ve tüm .csproj dosyaları

- [ ] **Step 1: Klasör aç ve solution oluştur**

```bash
cd "D:\Private\Projeler\.net\e-ticaret"
mkdir backend
cd backend
dotnet new sln -n TrendyolClone
```

- [ ] **Step 2: Projeleri oluştur**

```bash
dotnet new classlib -n TrendyolClone.Domain --framework net8.0
dotnet new classlib -n TrendyolClone.Application --framework net8.0
dotnet new classlib -n TrendyolClone.Persistence --framework net8.0
dotnet new webapi -n TrendyolClone.WebApi --framework net8.0
dotnet new xunit -n TrendyolClone.Tests --framework net8.0
```

- [ ] **Step 3: Solution'a ekle**

```bash
dotnet sln add TrendyolClone.Domain/TrendyolClone.Domain.csproj
dotnet sln add TrendyolClone.Application/TrendyolClone.Application.csproj
dotnet sln add TrendyolClone.Persistence/TrendyolClone.Persistence.csproj
dotnet sln add TrendyolClone.WebApi/TrendyolClone.WebApi.csproj
dotnet sln add TrendyolClone.Tests/TrendyolClone.Tests.csproj
```

- [ ] **Step 4: Proje referanslarını kur**

```bash
dotnet add TrendyolClone.Application/TrendyolClone.Application.csproj reference TrendyolClone.Domain/TrendyolClone.Domain.csproj
dotnet add TrendyolClone.Persistence/TrendyolClone.Persistence.csproj reference TrendyolClone.Application/TrendyolClone.Application.csproj
dotnet add TrendyolClone.WebApi/TrendyolClone.WebApi.csproj reference TrendyolClone.Persistence/TrendyolClone.Persistence.csproj
dotnet add TrendyolClone.WebApi/TrendyolClone.WebApi.csproj reference TrendyolClone.Application/TrendyolClone.Application.csproj
dotnet add TrendyolClone.Tests/TrendyolClone.Tests.csproj reference TrendyolClone.Application/TrendyolClone.Application.csproj
dotnet add TrendyolClone.Tests/TrendyolClone.Tests.csproj reference TrendyolClone.Persistence/TrendyolClone.Persistence.csproj
```

- [ ] **Step 5: NuGet paketlerini ekle**

```bash
dotnet add TrendyolClone.Persistence/TrendyolClone.Persistence.csproj package Microsoft.EntityFrameworkCore.Sqlite --version 8.0.11
dotnet add TrendyolClone.Persistence/TrendyolClone.Persistence.csproj package Microsoft.EntityFrameworkCore.Design --version 8.0.11
dotnet add TrendyolClone.WebApi/TrendyolClone.WebApi.csproj package Microsoft.EntityFrameworkCore.Design --version 8.0.11
dotnet add TrendyolClone.Tests/TrendyolClone.Tests.csproj package Microsoft.EntityFrameworkCore.InMemory --version 8.0.11
dotnet add TrendyolClone.Tests/TrendyolClone.Tests.csproj package Moq --version 4.20.72
```

- [ ] **Step 6: Şablon dosyaları sil**

```bash
Remove-Item TrendyolClone.Domain/Class1.cs
Remove-Item TrendyolClone.Application/Class1.cs
Remove-Item TrendyolClone.Persistence/Class1.cs
Remove-Item TrendyolClone.WebApi/Controllers/WeatherForecastController.cs
Remove-Item TrendyolClone.WebApi/WeatherForecast.cs
Remove-Item TrendyolClone.Tests/UnitTest1.cs
```

- [ ] **Step 7: Build al**

```bash
dotnet build TrendyolClone.sln
```

Expected: `Build succeeded.`

---

## Task 2: Domain — Enum'lar

**Files:**
- Create: `backend/TrendyolClone.Domain/Enums/*.cs` (7 dosya)

- [ ] **Step 1: Enums klasörünü oluştur ve dosyaları yaz**

`TrendyolClone.Domain/Enums/BodyType.cs`:
```csharp
namespace TrendyolClone.Domain.Enums;
public enum BodyType { Slim, Regular, Athletic, Oversize }
```

`TrendyolClone.Domain/Enums/ProductCategory.cs`:
```csharp
namespace TrendyolClone.Domain.Enums;
public enum ProductCategory { Tshirt, Shirt, Pants, Jeans, Jacket, Coat, Sweater, Shorts, Suit, Shoes }
```

`TrendyolClone.Domain/Enums/ColorTone.cs`:
```csharp
namespace TrendyolClone.Domain.Enums;
public enum ColorTone { Light, Dark, Neutral, Warm, Cool }
```

`TrendyolClone.Domain/Enums/ProductSize.cs`:
```csharp
namespace TrendyolClone.Domain.Enums;
public enum ProductSize { XS, S, M, L, XL, XXL }
```

`TrendyolClone.Domain/Enums/Season.cs`:
```csharp
namespace TrendyolClone.Domain.Enums;
public enum Season { Spring, Summer, Autumn, Winter, AllSeason }
```

`TrendyolClone.Domain/Enums/ChatRole.cs`:
```csharp
namespace TrendyolClone.Domain.Enums;
public enum ChatRole { User, Assistant }
```

`TrendyolClone.Domain/Enums/OrderStatus.cs`:
```csharp
namespace TrendyolClone.Domain.Enums;
public enum OrderStatus { Pending, Confirmed }
```

- [ ] **Step 2: Build al**

```bash
dotnet build TrendyolClone.Domain/TrendyolClone.Domain.csproj
```

Expected: `Build succeeded.`

---

## Task 3: Domain — Entity'ler

**Files:**
- Create: `backend/TrendyolClone.Domain/Entities/*.cs` (9 dosya)

- [ ] **Step 1: Entity dosyalarını yaz**

`TrendyolClone.Domain/Entities/User.cs`:
```csharp
namespace TrendyolClone.Domain.Entities;

public class User
{
    public Guid Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }

    public UserMeasurement? Measurement { get; set; }
    public UserSettings? Settings { get; set; }
    public ICollection<UserSession> Sessions { get; set; } = [];
    public ICollection<CartItem> CartItems { get; set; } = [];
    public ICollection<Order> Orders { get; set; } = [];
    public ICollection<ChatMessage> ChatMessages { get; set; } = [];
}
```

`TrendyolClone.Domain/Entities/UserSession.cs`:
```csharp
namespace TrendyolClone.Domain.Entities;

public class UserSession
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public DateTime CreatedAt { get; set; }
    public User User { get; set; } = null!;
}
```

`TrendyolClone.Domain/Entities/UserMeasurement.cs`:
```csharp
using TrendyolClone.Domain.Enums;

namespace TrendyolClone.Domain.Entities;

public class UserMeasurement
{
    public Guid UserId { get; set; }
    public int Height { get; set; }
    public int Weight { get; set; }
    public BodyType BodyType { get; set; }
    public int ChestCircumference { get; set; }
    public int WaistCircumference { get; set; }
    public int HipCircumference { get; set; }
    public int ShoulderWidth { get; set; }
    public int ArmLength { get; set; }
    public int LegLength { get; set; }
    public int InseamLength { get; set; }
    public int NeckCircumference { get; set; }
    public User User { get; set; } = null!;
}
```

`TrendyolClone.Domain/Entities/UserSettings.cs`:
```csharp
namespace TrendyolClone.Domain.Entities;

public class UserSettings
{
    public Guid UserId { get; set; }
    public string GeminiApiKey { get; set; } = string.Empty;
    public string GeminiModel { get; set; } = "gemini-2.0-flash";
    public User User { get; set; } = null!;
}
```

`TrendyolClone.Domain/Entities/Product.cs`:
```csharp
using TrendyolClone.Domain.Enums;

namespace TrendyolClone.Domain.Entities;

public class Product
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public ProductCategory Category { get; set; }
    public string Color { get; set; } = string.Empty;
    public ColorTone ColorTone { get; set; }
    public decimal Price { get; set; }
    public decimal OriginalPrice { get; set; }
    public int StockQuantity { get; set; }
    public ProductSize Size { get; set; }
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public string Material { get; set; } = string.Empty;
    public Season Season { get; set; }
}
```

`TrendyolClone.Domain/Entities/CartItem.cs`:
```csharp
namespace TrendyolClone.Domain.Entities;

public class CartItem
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public DateTime AddedAt { get; set; }
    public User User { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
```

`TrendyolClone.Domain/Entities/Order.cs`:
```csharp
using TrendyolClone.Domain.Enums;

namespace TrendyolClone.Domain.Entities;

public class Order
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public decimal TotalAmount { get; set; }
    public OrderStatus Status { get; set; }
    public string ShippingAddress { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public User User { get; set; } = null!;
    public ICollection<OrderItem> Items { get; set; } = [];
}
```

`TrendyolClone.Domain/Entities/OrderItem.cs`:
```csharp
namespace TrendyolClone.Domain.Entities;

public class OrderItem
{
    public Guid Id { get; set; }
    public Guid OrderId { get; set; }
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public Order Order { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
```

`TrendyolClone.Domain/Entities/ChatMessage.cs`:
```csharp
using TrendyolClone.Domain.Enums;

namespace TrendyolClone.Domain.Entities;

public class ChatMessage
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public ChatRole Role { get; set; }
    public string Content { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public User User { get; set; } = null!;
}
```

- [ ] **Step 2: Build al**

```bash
dotnet build TrendyolClone.Domain/TrendyolClone.Domain.csproj
```

Expected: `Build succeeded.`

---

## Task 4: Application — DTO'lar ve IAppDbContext

**Files:**
- Create: `backend/TrendyolClone.Application/DTOs/**/*.cs` (15 dosya)
- Create: `backend/TrendyolClone.Application/Interfaces/IAppDbContext.cs`

- [ ] **Step 1: Auth DTO'ları**

`TrendyolClone.Application/DTOs/Auth/LoginRequest.cs`:
```csharp
namespace TrendyolClone.Application.DTOs.Auth;
public record LoginRequest(string Username);
```

`TrendyolClone.Application/DTOs/Auth/LoginResponse.cs`:
```csharp
namespace TrendyolClone.Application.DTOs.Auth;
public record LoginResponse(Guid SessionId, Guid UserId, string Username);
```

- [ ] **Step 2: Profile DTO'ları**

`TrendyolClone.Application/DTOs/Profile/UpdateMeasurementsDto.cs`:
```csharp
using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Profile;

public record UpdateMeasurementsDto(
    int Height, int Weight, BodyType BodyType,
    int ChestCircumference, int WaistCircumference, int HipCircumference,
    int ShoulderWidth, int ArmLength, int LegLength,
    int InseamLength, int NeckCircumference);
```

`TrendyolClone.Application/DTOs/Profile/UpdateSettingsDto.cs`:
```csharp
namespace TrendyolClone.Application.DTOs.Profile;
public record UpdateSettingsDto(string GeminiApiKey, string GeminiModel);
```

`TrendyolClone.Application/DTOs/Profile/ProfileDto.cs`:
```csharp
using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Profile;

public record MeasurementDto(
    int Height, int Weight, BodyType BodyType,
    int ChestCircumference, int WaistCircumference, int HipCircumference,
    int ShoulderWidth, int ArmLength, int LegLength,
    int InseamLength, int NeckCircumference);

public record SettingsDto(string GeminiApiKey, string GeminiModel);
public record ProfileDto(string Username, MeasurementDto? Measurement, SettingsDto? Settings);
```

- [ ] **Step 3: Product DTO'ları**

`TrendyolClone.Application/DTOs/Product/ProductDto.cs`:
```csharp
using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Product;

public record ProductDto(
    int Id, string Name, string Brand, ProductCategory Category,
    string Color, ColorTone ColorTone, decimal Price, decimal OriginalPrice,
    int StockQuantity, ProductSize Size, string Description,
    string ImageUrl, string Material, Season Season);
```

`TrendyolClone.Application/DTOs/Product/ProductListQuery.cs`:
```csharp
using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Product;

public record ProductListQuery(
    ProductCategory? Category = null,
    ColorTone? ColorTone = null,
    decimal? MinPrice = null,
    decimal? MaxPrice = null,
    ProductSize? Size = null,
    string? Ids = null,
    int Page = 1,
    int PageSize = 20);
```

`TrendyolClone.Application/DTOs/Product/PagedResult.cs`:
```csharp
namespace TrendyolClone.Application.DTOs.Product;

public record PagedResult<T>(IReadOnlyList<T> Items, int TotalCount, int Page, int PageSize)
{
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
}
```

- [ ] **Step 4: Cart DTO'ları**

`TrendyolClone.Application/DTOs/Cart/CartDto.cs`:
```csharp
using TrendyolClone.Application.DTOs.Product;
namespace TrendyolClone.Application.DTOs.Cart;

public record CartItemDto(Guid Id, ProductDto Product, int Quantity);
public record CartDto(IReadOnlyList<CartItemDto> Items, decimal Total);
```

`TrendyolClone.Application/DTOs/Cart/AddToCartRequest.cs`:
```csharp
namespace TrendyolClone.Application.DTOs.Cart;
public record AddToCartRequest(int ProductId, int Quantity);
```

`TrendyolClone.Application/DTOs/Cart/UpdateCartItemRequest.cs`:
```csharp
namespace TrendyolClone.Application.DTOs.Cart;
public record UpdateCartItemRequest(int Quantity);
```

- [ ] **Step 5: Chat ve Order DTO'ları**

`TrendyolClone.Application/DTOs/Chat/ChatRequest.cs`:
```csharp
using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Chat;
public record ChatRequest(string Message, decimal? Budget, ColorTone? ColorTone);
```

`TrendyolClone.Application/DTOs/Chat/ChatMessageDto.cs`:
```csharp
using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Chat;
public record ChatMessageDto(Guid Id, ChatRole Role, string Content, DateTime CreatedAt);
```

`TrendyolClone.Application/DTOs/Order/CreateOrderRequest.cs`:
```csharp
namespace TrendyolClone.Application.DTOs.Order;
public record CreateOrderRequest(string FullName, string Email, string Address, string City, string PostalCode);
```

`TrendyolClone.Application/DTOs/Order/OrderDto.cs`:
```csharp
using TrendyolClone.Domain.Enums;
namespace TrendyolClone.Application.DTOs.Order;

public record OrderItemDto(int ProductId, string ProductName, int Quantity, decimal UnitPrice);
public record OrderDto(Guid Id, decimal TotalAmount, OrderStatus Status, string ShippingAddress, DateTime CreatedAt, IReadOnlyList<OrderItemDto> Items);
```

- [ ] **Step 6: IAppDbContext**

`TrendyolClone.Application/Interfaces/IAppDbContext.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Application.Interfaces;

public interface IAppDbContext
{
    DbSet<User> Users { get; }
    DbSet<UserSession> UserSessions { get; }
    DbSet<UserMeasurement> UserMeasurements { get; }
    DbSet<UserSettings> UserSettings { get; }
    DbSet<Product> Products { get; }
    DbSet<CartItem> CartItems { get; }
    DbSet<Order> Orders { get; }
    DbSet<OrderItem> OrderItems { get; }
    DbSet<ChatMessage> ChatMessages { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
```

`TrendyolClone.Application/TrendyolClone.Application.csproj` dosyasına EF Core referansı ekle:
```bash
dotnet add TrendyolClone.Application/TrendyolClone.Application.csproj package Microsoft.EntityFrameworkCore --version 8.0.11
```

- [ ] **Step 7: Build al**

```bash
dotnet build TrendyolClone.Application/TrendyolClone.Application.csproj
```

Expected: `Build succeeded.`

---

## Task 5: Persistence — DbContext, Konfigürasyonlar ve Seed

**Files:**
- Create: `backend/TrendyolClone.Persistence/Contexts/AppDbContext.cs`
- Create: `backend/TrendyolClone.Persistence/Configurations/*.cs` (5 dosya)
- Create: `backend/TrendyolClone.Persistence/Seed/ProductSeeder.cs`
- Create: `backend/TrendyolClone.Persistence/Extensions/PersistenceServiceExtensions.cs`

- [ ] **Step 1: AppDbContext**

`TrendyolClone.Persistence/Contexts/AppDbContext.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.Interfaces;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Persistence.Contexts;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options), IAppDbContext
{
    public DbSet<User> Users => Set<User>();
    public DbSet<UserSession> UserSessions => Set<UserSession>();
    public DbSet<UserMeasurement> UserMeasurements => Set<UserMeasurement>();
    public DbSet<UserSettings> UserSettings => Set<UserSettings>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<CartItem> CartItems => Set<CartItem>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<ChatMessage> ChatMessages => Set<ChatMessage>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}
```

- [ ] **Step 2: EF Konfigürasyonları**

`TrendyolClone.Persistence/Configurations/UserConfiguration.cs`:
```csharp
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
```

`TrendyolClone.Persistence/Configurations/ProductConfiguration.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Persistence.Configurations;

public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.HasKey(p => p.Id);
        builder.Property(p => p.Name).IsRequired().HasMaxLength(200);
        builder.Property(p => p.Brand).IsRequired().HasMaxLength(100);
        builder.Property(p => p.Price).HasColumnType("decimal(18,2)");
        builder.Property(p => p.OriginalPrice).HasColumnType("decimal(18,2)");
        builder.Property(p => p.Category).HasConversion<string>();
        builder.Property(p => p.ColorTone).HasConversion<string>();
        builder.Property(p => p.Size).HasConversion<string>();
        builder.Property(p => p.Season).HasConversion<string>();
    }
}
```

`TrendyolClone.Persistence/Configurations/CartItemConfiguration.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Persistence.Configurations;

public class CartItemConfiguration : IEntityTypeConfiguration<CartItem>
{
    public void Configure(EntityTypeBuilder<CartItem> builder)
    {
        builder.HasKey(c => c.Id);
        builder.HasOne(c => c.User).WithMany(u => u.CartItems).HasForeignKey(c => c.UserId);
        builder.HasOne(c => c.Product).WithMany().HasForeignKey(c => c.ProductId);
    }
}
```

`TrendyolClone.Persistence/Configurations/OrderConfiguration.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Persistence.Configurations;

public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.HasKey(o => o.Id);
        builder.Property(o => o.TotalAmount).HasColumnType("decimal(18,2)");
        builder.Property(o => o.Status).HasConversion<string>();
        builder.HasOne(o => o.User).WithMany(u => u.Orders).HasForeignKey(o => o.UserId);
        builder.HasMany(o => o.Items).WithOne(i => i.Order).HasForeignKey(i => i.OrderId);
    }
}
```

`TrendyolClone.Persistence/Configurations/ChatMessageConfiguration.cs`:
```csharp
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
```

- [ ] **Step 3: ProductSeeder (400 ürün)**

`TrendyolClone.Persistence/Seed/ProductSeeder.cs`:
```csharp
using TrendyolClone.Domain.Entities;
using TrendyolClone.Domain.Enums;
using TrendyolClone.Persistence.Contexts;

namespace TrendyolClone.Persistence.Seed;

public static class ProductSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        if (context.Products.Any()) return;
        context.Products.AddRange(Generate());
        await context.SaveChangesAsync();
    }

    private static List<Product> Generate()
    {
        var brands = new[] { "Mavi", "LC Waikiki", "DeFacto", "Koton", "Zara", "H&M", "Pull&Bear", "Bershka", "Colin's", "US Polo" };

        var colorData = new[]
        {
            ("Beyaz", ColorTone.Light), ("Ekru", ColorTone.Light), ("Açık Gri", ColorTone.Light),
            ("Siyah", ColorTone.Dark), ("Lacivert", ColorTone.Dark), ("Koyu Gri", ColorTone.Dark),
            ("Gri", ColorTone.Neutral), ("Bej", ColorTone.Neutral), ("Krem", ColorTone.Neutral),
            ("Kırmızı", ColorTone.Warm), ("Bordo", ColorTone.Warm), ("Turuncu", ColorTone.Warm),
            ("Mavi", ColorTone.Cool), ("Yeşil", ColorTone.Cool), ("Petrol", ColorTone.Cool)
        };

        var sizes = Enum.GetValues<ProductSize>();
        var seasons = Enum.GetValues<Season>();
        var materials = new[] { "Pamuk", "Polyester", "Pamuk/Polyester Karışım", "Keten", "Yün", "Denim", "Viskon" };

        var categoryConfig = new[]
        {
            (ProductCategory.Tshirt,  80, (99m, 399m),   new[]{"Slim Fit Tişört","Basic Tişört","Oversize Tişört","V Yaka Tişört","Polo Tişört"}),
            (ProductCategory.Shirt,   60, (199m, 599m),  new[]{"Slim Fit Gömlek","Regular Gömlek","Oxford Gömlek","Keten Gömlek","Flannel Gömlek"}),
            (ProductCategory.Pants,   60, (299m, 799m),  new[]{"Slim Fit Pantolon","Chino Pantolon","Jogger Pantolon","Kargo Pantolon","Klasik Pantolon"}),
            (ProductCategory.Jeans,   50, (399m, 999m),  new[]{"Slim Jean","Regular Jean","Skinny Jean","Straight Jean","Relaxed Jean"}),
            (ProductCategory.Jacket,  40, (499m, 1299m), new[]{"Bomber Ceket","Denim Ceket","Rüzgarlık","Spor Ceket","Blazer"}),
            (ProductCategory.Coat,    30, (799m, 2499m), new[]{"Kaban","Trençkot","Palto","Parka","Anorak"}),
            (ProductCategory.Sweater, 40, (299m, 799m),  new[]{"Kapüşonlu Sweatshirt","Basic Sweatshirt","Triko Kazak","Zip Hırka","Polar"}),
            (ProductCategory.Shorts,  20, (99m, 399m),   new[]{"Spor Şort","Denim Şort","Chino Şort","Plaj Şortu","Jogger Şort"}),
            (ProductCategory.Suit,    10, (999m, 2499m), new[]{"Slim Fit Takım","Regular Takım"}),
            (ProductCategory.Shoes,   10, (399m, 1499m), new[]{"Sneaker","Spor Ayakkabı","Loafer","Oxford","Bot"})
        };

        var products = new List<Product>();
        var rnd = new Random(42);
        int id = 1;

        foreach (var (category, count, (minP, maxP), names) in categoryConfig)
        {
            for (int i = 0; i < count; i++)
            {
                var brand = brands[i % brands.Length];
                var (color, tone) = colorData[rnd.Next(colorData.Length)];
                var name = names[rnd.Next(names.Length)];
                var originalPrice = Math.Round(minP + (decimal)rnd.NextDouble() * (maxP - minP), 2);
                var price = rnd.Next(3) == 0
                    ? Math.Round(originalPrice * (decimal)(0.6 + rnd.NextDouble() * 0.3), 2)
                    : originalPrice;

                products.Add(new Product
                {
                    Id = id++,
                    Name = $"{brand} {color} {name}",
                    Brand = brand,
                    Category = category,
                    Color = color,
                    ColorTone = tone,
                    Price = price,
                    OriginalPrice = originalPrice,
                    StockQuantity = rnd.Next(5, 100),
                    Size = sizes[rnd.Next(sizes.Length)],
                    Description = $"Erkek {name.ToLower()}. {brand} kalitesiyle, günlük kullanım için ideal.",
                    ImageUrl = $"https://picsum.photos/seed/p{id}/400/500",
                    Material = materials[rnd.Next(materials.Length)],
                    Season = seasons[rnd.Next(seasons.Length)]
                });
            }
        }

        return products;
    }
}
```

- [ ] **Step 4: PersistenceServiceExtensions**

`TrendyolClone.Persistence/Extensions/PersistenceServiceExtensions.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TrendyolClone.Application.Interfaces;
using TrendyolClone.Persistence.Contexts;
using TrendyolClone.Persistence.Seed;

namespace TrendyolClone.Persistence.Extensions;

public static class PersistenceServiceExtensions
{
    public static IServiceCollection AddPersistence(this IServiceCollection services, string connectionString)
    {
        services.AddDbContext<AppDbContext>(o => o.UseSqlite(connectionString));
        services.AddScoped<IAppDbContext>(sp => sp.GetRequiredService<AppDbContext>());
        return services;
    }

    public static async Task MigrateAndSeedAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var ctx = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await ctx.Database.MigrateAsync();
        await ProductSeeder.SeedAsync(ctx);
    }
}
```

- [ ] **Step 5: Migration oluştur**

Program.cs'i yazmadan önce migration için geçici bir `IDesignTimeDbContextFactory` ekle:

`TrendyolClone.Persistence/Contexts/AppDbContextFactory.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace TrendyolClone.Persistence.Contexts;

public class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite("Data Source=trendyol.db")
            .Options;
        return new AppDbContext(options);
    }
}
```

```bash
cd "D:\Private\Projeler\.net\e-ticaret\backend"
dotnet ef migrations add InitialCreate --project TrendyolClone.Persistence --startup-project TrendyolClone.Persistence
```

Expected: `Done. To undo this action, use 'ef migrations remove'`

---

## Task 6: Application — Servisler

**Files:**
- Create: `backend/TrendyolClone.Application/Services/AuthService.cs`
- Create: `backend/TrendyolClone.Application/Services/ProfileService.cs`
- Create: `backend/TrendyolClone.Application/Services/ProductService.cs`
- Create: `backend/TrendyolClone.Application/Services/CartService.cs`
- Create: `backend/TrendyolClone.Application/Services/OrderService.cs`
- Create: `backend/TrendyolClone.Tests/AuthServiceTests.cs`

- [ ] **Step 1: Failing test yaz**

`TrendyolClone.Tests/AuthServiceTests.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Auth;
using TrendyolClone.Application.Services;
using TrendyolClone.Persistence.Contexts;

namespace TrendyolClone.Tests;

public class AuthServiceTests
{
    private static AppDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    [Fact]
    public async Task Login_NewUser_CreatesUserAndReturnsSession()
    {
        using var ctx = CreateContext();
        var svc = new AuthService(ctx);

        var result = await svc.LoginAsync(new LoginRequest("ali"));

        Assert.Equal("ali", result.Username);
        Assert.NotEqual(Guid.Empty, result.SessionId);
        Assert.Equal(1, await ctx.Users.CountAsync());
        Assert.Equal(1, await ctx.UserSessions.CountAsync());
    }

    [Fact]
    public async Task Login_ExistingUsername_ReturnsSameUserDifferentSession()
    {
        using var ctx = CreateContext();
        var svc = new AuthService(ctx);

        var r1 = await svc.LoginAsync(new LoginRequest("ali"));
        var r2 = await svc.LoginAsync(new LoginRequest("ali"));

        Assert.Equal(r1.UserId, r2.UserId);
        Assert.NotEqual(r1.SessionId, r2.SessionId);
        Assert.Equal(1, await ctx.Users.CountAsync());
    }

    [Fact]
    public async Task GetUserIdBySession_ValidSession_ReturnsUserId()
    {
        using var ctx = CreateContext();
        var svc = new AuthService(ctx);
        var login = await svc.LoginAsync(new LoginRequest("ali"));

        var userId = await svc.GetUserIdBySessionAsync(login.SessionId);

        Assert.Equal(login.UserId, userId);
    }

    [Fact]
    public async Task GetUserIdBySession_UnknownSession_ReturnsNull()
    {
        using var ctx = CreateContext();
        var svc = new AuthService(ctx);

        var result = await svc.GetUserIdBySessionAsync(Guid.NewGuid());

        Assert.Null(result);
    }
}
```

- [ ] **Step 2: Testi çalıştır — fail bekleniyor**

```bash
dotnet test TrendyolClone.Tests/TrendyolClone.Tests.csproj --filter "AuthServiceTests"
```

Expected: FAIL — `AuthService type not found`

- [ ] **Step 3: AuthService yaz**

`TrendyolClone.Application/Services/AuthService.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Auth;
using TrendyolClone.Application.Interfaces;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Application.Services;

public class AuthService(IAppDbContext context)
{
    public async Task<LoginResponse> LoginAsync(LoginRequest request)
    {
        var user = await context.Users.FirstOrDefaultAsync(u => u.Username == request.Username);

        if (user is null)
        {
            user = new User { Id = Guid.NewGuid(), Username = request.Username, CreatedAt = DateTime.UtcNow };
            context.Users.Add(user);
        }

        var session = new UserSession { Id = Guid.NewGuid(), UserId = user.Id, CreatedAt = DateTime.UtcNow };
        context.UserSessions.Add(session);
        await context.SaveChangesAsync();

        return new LoginResponse(session.Id, user.Id, user.Username);
    }

    public async Task<Guid?> GetUserIdBySessionAsync(Guid sessionId)
    {
        var session = await context.UserSessions.FirstOrDefaultAsync(s => s.Id == sessionId);
        return session?.UserId;
    }

    public async Task LogoutAsync(Guid sessionId)
    {
        var session = await context.UserSessions.FirstOrDefaultAsync(s => s.Id == sessionId);
        if (session is not null)
        {
            context.UserSessions.Remove(session);
            await context.SaveChangesAsync();
        }
    }
}
```

- [ ] **Step 4: Testi çalıştır — pass bekleniyor**

```bash
dotnet test TrendyolClone.Tests/TrendyolClone.Tests.csproj --filter "AuthServiceTests"
```

Expected: `4 passed`

- [ ] **Step 5: ProfileService yaz**

`TrendyolClone.Application/Services/ProfileService.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Profile;
using TrendyolClone.Application.Interfaces;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Application.Services;

public class ProfileService(IAppDbContext context)
{
    public async Task<ProfileDto?> GetProfileAsync(Guid userId)
    {
        var user = await context.Users
            .Include(u => u.Measurement)
            .Include(u => u.Settings)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user is null) return null;

        var m = user.Measurement;
        var measurement = m is null ? null : new MeasurementDto(
            m.Height, m.Weight, m.BodyType,
            m.ChestCircumference, m.WaistCircumference, m.HipCircumference,
            m.ShoulderWidth, m.ArmLength, m.LegLength, m.InseamLength, m.NeckCircumference);

        var settings = user.Settings is null
            ? null
            : new SettingsDto(user.Settings.GeminiApiKey, user.Settings.GeminiModel);

        return new ProfileDto(user.Username, measurement, settings);
    }

    public async Task UpdateMeasurementsAsync(Guid userId, UpdateMeasurementsDto dto)
    {
        var m = await context.UserMeasurements.FindAsync(userId)
                ?? new UserMeasurement { UserId = userId };

        if (context.UserMeasurements.Entry(m).State == Microsoft.EntityFrameworkCore.EntityState.Detached)
            context.UserMeasurements.Add(m);

        m.Height = dto.Height; m.Weight = dto.Weight; m.BodyType = dto.BodyType;
        m.ChestCircumference = dto.ChestCircumference; m.WaistCircumference = dto.WaistCircumference;
        m.HipCircumference = dto.HipCircumference; m.ShoulderWidth = dto.ShoulderWidth;
        m.ArmLength = dto.ArmLength; m.LegLength = dto.LegLength;
        m.InseamLength = dto.InseamLength; m.NeckCircumference = dto.NeckCircumference;

        await context.SaveChangesAsync();
    }

    public async Task UpdateSettingsAsync(Guid userId, UpdateSettingsDto dto)
    {
        var s = await context.UserSettings.FindAsync(userId)
                ?? new UserSettings { UserId = userId };

        if (context.UserSettings.Entry(s).State == Microsoft.EntityFrameworkCore.EntityState.Detached)
            context.UserSettings.Add(s);

        s.GeminiApiKey = dto.GeminiApiKey;
        s.GeminiModel = dto.GeminiModel;
        await context.SaveChangesAsync();
    }
}
```

- [ ] **Step 6: ProductService yaz**

`TrendyolClone.Application/Services/ProductService.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Product;
using TrendyolClone.Application.Interfaces;

namespace TrendyolClone.Application.Services;

public class ProductService(IAppDbContext context)
{
    private static ProductDto Map(Domain.Entities.Product p) => new(
        p.Id, p.Name, p.Brand, p.Category, p.Color, p.ColorTone,
        p.Price, p.OriginalPrice, p.StockQuantity, p.Size,
        p.Description, p.ImageUrl, p.Material, p.Season);

    public async Task<PagedResult<ProductDto>> GetProductsAsync(ProductListQuery q)
    {
        var query = context.Products.AsQueryable();

        if (q.Category.HasValue)   query = query.Where(p => p.Category == q.Category.Value);
        if (q.ColorTone.HasValue)  query = query.Where(p => p.ColorTone == q.ColorTone.Value);
        if (q.MinPrice.HasValue)   query = query.Where(p => p.Price >= q.MinPrice.Value);
        if (q.MaxPrice.HasValue)   query = query.Where(p => p.Price <= q.MaxPrice.Value);
        if (q.Size.HasValue)       query = query.Where(p => p.Size == q.Size.Value);

        if (!string.IsNullOrWhiteSpace(q.Ids))
        {
            var ids = q.Ids.Split(',').Select(int.Parse).ToList();
            query = query.Where(p => ids.Contains(p.Id));
        }

        var total = await query.CountAsync();
        var items = await query
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Select(p => Map(p))
            .ToListAsync();

        return new PagedResult<ProductDto>(items, total, q.Page, q.PageSize);
    }

    public async Task<ProductDto?> GetByIdAsync(int id)
    {
        var p = await context.Products.FindAsync(id);
        return p is null ? null : Map(p);
    }
}
```

- [ ] **Step 7: CartService yaz**

`TrendyolClone.Application/Services/CartService.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Cart;
using TrendyolClone.Application.DTOs.Product;
using TrendyolClone.Application.Interfaces;
using TrendyolClone.Domain.Entities;

namespace TrendyolClone.Application.Services;

public class CartService(IAppDbContext context)
{
    private static ProductDto MapProduct(Domain.Entities.Product p) => new(
        p.Id, p.Name, p.Brand, p.Category, p.Color, p.ColorTone,
        p.Price, p.OriginalPrice, p.StockQuantity, p.Size,
        p.Description, p.ImageUrl, p.Material, p.Season);

    public async Task<CartDto> GetCartAsync(Guid userId)
    {
        var items = await context.CartItems
            .Include(c => c.Product)
            .Where(c => c.UserId == userId)
            .ToListAsync();

        var dtos = items.Select(c => new CartItemDto(c.Id, MapProduct(c.Product), c.Quantity)).ToList();
        return new CartDto(dtos, dtos.Sum(i => i.Product.Price * i.Quantity));
    }

    public async Task AddToCartAsync(Guid userId, AddToCartRequest req)
    {
        var existing = await context.CartItems
            .FirstOrDefaultAsync(c => c.UserId == userId && c.ProductId == req.ProductId);

        if (existing is not null)
            existing.Quantity += req.Quantity;
        else
            context.CartItems.Add(new CartItem
            {
                Id = Guid.NewGuid(), UserId = userId,
                ProductId = req.ProductId, Quantity = req.Quantity,
                AddedAt = DateTime.UtcNow
            });

        await context.SaveChangesAsync();
    }

    public async Task UpdateCartItemAsync(Guid userId, Guid itemId, UpdateCartItemRequest req)
    {
        var item = await context.CartItems
            .FirstOrDefaultAsync(c => c.Id == itemId && c.UserId == userId);
        if (item is null) return;
        item.Quantity = req.Quantity;
        await context.SaveChangesAsync();
    }

    public async Task RemoveCartItemAsync(Guid userId, Guid itemId)
    {
        var item = await context.CartItems
            .FirstOrDefaultAsync(c => c.Id == itemId && c.UserId == userId);
        if (item is null) return;
        context.CartItems.Remove(item);
        await context.SaveChangesAsync();
    }

    public async Task ClearCartAsync(Guid userId)
    {
        var items = await context.CartItems.Where(c => c.UserId == userId).ToListAsync();
        context.CartItems.RemoveRange(items);
        await context.SaveChangesAsync();
    }
}
```

- [ ] **Step 8: OrderService yaz**

`TrendyolClone.Application/Services/OrderService.cs`:
```csharp
using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Order;
using TrendyolClone.Application.Interfaces;
using TrendyolClone.Domain.Entities;
using TrendyolClone.Domain.Enums;

namespace TrendyolClone.Application.Services;

public class OrderService(IAppDbContext context)
{
    public async Task<OrderDto?> CreateOrderAsync(Guid userId, CreateOrderRequest req)
    {
        var cart = await context.CartItems
            .Include(c => c.Product)
            .Where(c => c.UserId == userId)
            .ToListAsync();

        if (cart.Count == 0) return null;

        var order = new Order
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            TotalAmount = cart.Sum(c => c.Product.Price * c.Quantity),
            Status = OrderStatus.Confirmed,
            ShippingAddress = $"{req.FullName}, {req.Address}, {req.City} {req.PostalCode}",
            CreatedAt = DateTime.UtcNow,
            Items = cart.Select(c => new OrderItem
            {
                Id = Guid.NewGuid(), ProductId = c.ProductId,
                Quantity = c.Quantity, UnitPrice = c.Product.Price
            }).ToList()
        };

        context.Orders.Add(order);
        context.CartItems.RemoveRange(cart);
        await context.SaveChangesAsync();
        return Map(order);
    }

    public async Task<List<OrderDto>> GetOrdersAsync(Guid userId) =>
        (await context.Orders
            .Include(o => o.Items).ThenInclude(i => i.Product)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync())
        .Select(Map).ToList();

    public async Task<OrderDto?> GetOrderAsync(Guid userId, Guid orderId)
    {
        var order = await context.Orders
            .Include(o => o.Items).ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId);
        return order is null ? null : Map(order);
    }

    private static OrderDto Map(Order o) => new(
        o.Id, o.TotalAmount, o.Status, o.ShippingAddress, o.CreatedAt,
        o.Items.Select(i => new OrderItemDto(i.ProductId, i.Product.Name, i.Quantity, i.UnitPrice)).ToList());
}
```

- [ ] **Step 9: Build al**

```bash
dotnet build TrendyolClone.Application/TrendyolClone.Application.csproj
```

Expected: `Build succeeded.`

---

## Task 7: Application — ChatService (Gemini SSE)

**Files:**
- Create: `backend/TrendyolClone.Application/Services/ChatService.cs`

- [ ] **Step 1: ChatService yaz**

`TrendyolClone.Application/Services/ChatService.cs`:
```csharp
using System.Net.Http.Json;
using System.Runtime.CompilerServices;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TrendyolClone.Application.DTOs.Chat;
using TrendyolClone.Application.Interfaces;
using TrendyolClone.Domain.Entities;
using TrendyolClone.Domain.Enums;

namespace TrendyolClone.Application.Services;

public class ChatService(IAppDbContext context, IHttpClientFactory httpClientFactory)
{
    public async IAsyncEnumerable<string> StreamChatAsync(
        Guid userId, ChatRequest request,
        [EnumeratorCancellation] CancellationToken ct = default)
    {
        var user = await context.Users
            .Include(u => u.Measurement)
            .Include(u => u.Settings)
            .FirstOrDefaultAsync(u => u.Id == userId, ct);

        if (user?.Settings is null || string.IsNullOrEmpty(user.Settings.GeminiApiKey))
        {
            yield return "Lütfen önce profil > AI Ayarları ekranından Gemini API anahtarınızı girin.";
            yield break;
        }

        var history = await context.ChatMessages
            .Where(m => m.UserId == userId)
            .OrderByDescending(m => m.CreatedAt)
            .Take(10)
            .OrderBy(m => m.CreatedAt)
            .ToListAsync(ct);

        var productQuery = context.Products.AsQueryable();
        if (request.Budget.HasValue)    productQuery = productQuery.Where(p => p.Price <= request.Budget.Value);
        if (request.ColorTone.HasValue) productQuery = productQuery.Where(p => p.ColorTone == request.ColorTone.Value);
        var products = await productQuery.Take(30).ToListAsync(ct);

        var productsJson = JsonSerializer.Serialize(products.Select(p => new
        {
            id = p.Id, name = p.Name, brand = p.Brand,
            category = p.Category.ToString(), color = p.Color,
            price = p.Price, size = p.Size.ToString(),
            material = p.Material, description = p.Description
        }));

        var m = user.Measurement;
        var measurementBlock = m is null ? "" : $"""

            Kullanıcı Ölçüleri:
            - Boy: {m.Height}cm, Kilo: {m.Weight}kg, Vücut Tipi: {m.BodyType}
            - Göğüs: {m.ChestCircumference}cm, Bel: {m.WaistCircumference}cm, Kalça: {m.HipCircumference}cm
            - Omuz: {m.ShoulderWidth}cm, Kol: {m.ArmLength}cm, Bacak: {m.LegLength}cm
            - İç Paça: {m.InseamLength}cm, Boyun: {m.NeckCircumference}cm
            """;

        var systemPrompt = $"""
            Sen bir erkek giyim stilisti ve kişisel alışveriş asistanısın.{measurementBlock}

            Ürün Kataloğu (bütçe + renk filtresi uygulandı):
            {productsJson}

            Görevin:
            - Kullanıcıya en uygun 5 ürünü öner, her biri için neden uygun olduğunu açıkla.
            - Ürünleri birbirleriyle nasıl kombinleyebileceğini somut örneklerle anlat.
            - Yanıtının en sonuna bu JSON'u ekle (sadece bu, başka hiçbir şey ekleme):
            {{"recommendedProductIds":[id1,id2,id3,id4,id5]}}
            """;

        context.ChatMessages.Add(new ChatMessage
        {
            Id = Guid.NewGuid(), UserId = userId,
            Role = ChatRole.User, Content = request.Message,
            CreatedAt = DateTime.UtcNow
        });
        await context.SaveChangesAsync(ct);

        var contents = history
            .Select(h => new { role = h.Role == ChatRole.User ? "user" : "model", parts = new[] { new { text = h.Content } } })
            .Append(new { role = "user", parts = new[] { new { text = request.Message } } })
            .ToArray();

        var body = new
        {
            system_instruction = new { parts = new[] { new { text = systemPrompt } } },
            contents
        };

        var client = httpClientFactory.CreateClient("Gemini");
        var url = $"https://generativelanguage.googleapis.com/v1beta/models/{user.Settings.GeminiModel}:streamGenerateContent?key={user.Settings.GeminiApiKey}&alt=sse";
        var req = new HttpRequestMessage(HttpMethod.Post, url) { Content = JsonContent.Create(body) };

        var response = await client.SendAsync(req, HttpCompletionOption.ResponseHeadersRead, ct);
        response.EnsureSuccessStatusCode();

        var fullText = new StringBuilder();
        await using var stream = await response.Content.ReadAsStreamAsync(ct);
        using var reader = new StreamReader(stream);

        while (!reader.EndOfStream && !ct.IsCancellationRequested)
        {
            var line = await reader.ReadLineAsync(ct);
            if (string.IsNullOrEmpty(line) || !line.StartsWith("data: ")) continue;
            var json = line[6..];
            if (json == "[DONE]") break;

            try
            {
                using var doc = JsonDocument.Parse(json);
                var text = doc.RootElement
                    .GetProperty("candidates")[0]
                    .GetProperty("content").GetProperty("parts")[0]
                    .GetProperty("text").GetString() ?? "";

                if (!string.IsNullOrEmpty(text))
                {
                    fullText.Append(text);
                    yield return text;
                }
            }
            catch { /* hatalı chunk atla */ }
        }

        context.ChatMessages.Add(new ChatMessage
        {
            Id = Guid.NewGuid(), UserId = userId,
            Role = ChatRole.Assistant, Content = fullText.ToString(),
            CreatedAt = DateTime.UtcNow
        });
        await context.SaveChangesAsync(CancellationToken.None);
    }

    public async Task<List<ChatMessageDto>> GetHistoryAsync(Guid userId) =>
        await context.ChatMessages
            .Where(m => m.UserId == userId)
            .OrderBy(m => m.CreatedAt)
            .Select(m => new ChatMessageDto(m.Id, m.Role, m.Content, m.CreatedAt))
            .ToListAsync();

    public async Task ClearHistoryAsync(Guid userId)
    {
        var msgs = await context.ChatMessages.Where(m => m.UserId == userId).ToListAsync();
        context.ChatMessages.RemoveRange(msgs);
        await context.SaveChangesAsync();
    }
}
```

- [ ] **Step 2: Build al**

```bash
dotnet build TrendyolClone.Application/TrendyolClone.Application.csproj
```

Expected: `Build succeeded.`

---

## Task 8: WebApi — Middleware, Controller'lar ve Program.cs

**Files:**
- Create: `backend/TrendyolClone.WebApi/Middleware/SessionMiddleware.cs`
- Create: `backend/TrendyolClone.WebApi/Controllers/ApiController.cs`
- Create: `backend/TrendyolClone.WebApi/Controllers/AuthController.cs`
- Create: `backend/TrendyolClone.WebApi/Controllers/ProfileController.cs`
- Create: `backend/TrendyolClone.WebApi/Controllers/ProductsController.cs`
- Create: `backend/TrendyolClone.WebApi/Controllers/CartController.cs`
- Create: `backend/TrendyolClone.WebApi/Controllers/ChatController.cs`
- Create: `backend/TrendyolClone.WebApi/Controllers/OrdersController.cs`
- Modify: `backend/TrendyolClone.WebApi/Program.cs`

- [ ] **Step 1: SessionMiddleware**

`TrendyolClone.WebApi/Middleware/SessionMiddleware.cs`:
```csharp
using TrendyolClone.Application.Services;

namespace TrendyolClone.WebApi.Middleware;

public class SessionMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext ctx, AuthService auth)
    {
        if (ctx.Request.Headers.TryGetValue("X-Session-Id", out var raw)
            && Guid.TryParse(raw, out var sessionId))
        {
            var userId = await auth.GetUserIdBySessionAsync(sessionId);
            if (userId.HasValue)
                ctx.Items["UserId"] = userId.Value;
        }
        await next(ctx);
    }
}
```

- [ ] **Step 2: ApiController (base)**

`TrendyolClone.WebApi/Controllers/ApiController.cs`:
```csharp
using Microsoft.AspNetCore.Mvc;

namespace TrendyolClone.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public abstract class ApiController : ControllerBase
{
    protected Guid? CurrentUserId =>
        HttpContext.Items.TryGetValue("UserId", out var v) && v is Guid id ? id : null;

    protected IActionResult Unauthorized401() =>
        Unauthorized(new { message = "Geçerli oturum bulunamadı." });
}
```

- [ ] **Step 3: AuthController**

`TrendyolClone.WebApi/Controllers/AuthController.cs`:
```csharp
using Microsoft.AspNetCore.Mvc;
using TrendyolClone.Application.DTOs.Auth;
using TrendyolClone.Application.Services;

namespace TrendyolClone.WebApi.Controllers;

public class AuthController(AuthService auth) : ApiController
{
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Username))
            return BadRequest(new { message = "Kullanıcı adı boş olamaz." });
        return Ok(await auth.LoginAsync(req));
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        if (Request.Headers.TryGetValue("X-Session-Id", out var raw)
            && Guid.TryParse(raw, out var sessionId))
            await auth.LogoutAsync(sessionId);
        return Ok();
    }
}
```

- [ ] **Step 4: ProfileController**

`TrendyolClone.WebApi/Controllers/ProfileController.cs`:
```csharp
using Microsoft.AspNetCore.Mvc;
using TrendyolClone.Application.DTOs.Profile;
using TrendyolClone.Application.Services;

namespace TrendyolClone.WebApi.Controllers;

public class ProfileController(ProfileService profile) : ApiController
{
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        if (CurrentUserId is null) return Unauthorized401();
        var result = await profile.GetProfileAsync(CurrentUserId.Value);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPut("measurements")]
    public async Task<IActionResult> UpdateMeasurements([FromBody] UpdateMeasurementsDto dto)
    {
        if (CurrentUserId is null) return Unauthorized401();
        await profile.UpdateMeasurementsAsync(CurrentUserId.Value, dto);
        return NoContent();
    }

    [HttpPut("settings")]
    public async Task<IActionResult> UpdateSettings([FromBody] UpdateSettingsDto dto)
    {
        if (CurrentUserId is null) return Unauthorized401();
        await profile.UpdateSettingsAsync(CurrentUserId.Value, dto);
        return NoContent();
    }
}
```

- [ ] **Step 5: ProductsController**

`TrendyolClone.WebApi/Controllers/ProductsController.cs`:
```csharp
using Microsoft.AspNetCore.Mvc;
using TrendyolClone.Application.DTOs.Product;
using TrendyolClone.Application.Services;
using TrendyolClone.Domain.Enums;

namespace TrendyolClone.WebApi.Controllers;

public class ProductsController(ProductService products) : ApiController
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] ProductCategory? category, [FromQuery] ColorTone? colorTone,
        [FromQuery] decimal? minPrice, [FromQuery] decimal? maxPrice,
        [FromQuery] ProductSize? size, [FromQuery] string? ids,
        [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await products.GetProductsAsync(
            new ProductListQuery(category, colorTone, minPrice, maxPrice, size, ids, page, pageSize));
        return Ok(result);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var p = await products.GetByIdAsync(id);
        return p is null ? NotFound() : Ok(p);
    }
}
```

- [ ] **Step 6: CartController**

`TrendyolClone.WebApi/Controllers/CartController.cs`:
```csharp
using Microsoft.AspNetCore.Mvc;
using TrendyolClone.Application.DTOs.Cart;
using TrendyolClone.Application.Services;

namespace TrendyolClone.WebApi.Controllers;

public class CartController(CartService cart) : ApiController
{
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        if (CurrentUserId is null) return Unauthorized401();
        return Ok(await cart.GetCartAsync(CurrentUserId.Value));
    }

    [HttpPost("items")]
    public async Task<IActionResult> Add([FromBody] AddToCartRequest req)
    {
        if (CurrentUserId is null) return Unauthorized401();
        await cart.AddToCartAsync(CurrentUserId.Value, req);
        return Ok();
    }

    [HttpPut("items/{itemId:guid}")]
    public async Task<IActionResult> Update(Guid itemId, [FromBody] UpdateCartItemRequest req)
    {
        if (CurrentUserId is null) return Unauthorized401();
        await cart.UpdateCartItemAsync(CurrentUserId.Value, itemId, req);
        return NoContent();
    }

    [HttpDelete("items/{itemId:guid}")]
    public async Task<IActionResult> Remove(Guid itemId)
    {
        if (CurrentUserId is null) return Unauthorized401();
        await cart.RemoveCartItemAsync(CurrentUserId.Value, itemId);
        return NoContent();
    }

    [HttpDelete]
    public async Task<IActionResult> Clear()
    {
        if (CurrentUserId is null) return Unauthorized401();
        await cart.ClearCartAsync(CurrentUserId.Value);
        return NoContent();
    }
}
```

- [ ] **Step 7: ChatController**

`TrendyolClone.WebApi/Controllers/ChatController.cs`:
```csharp
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using TrendyolClone.Application.DTOs.Chat;
using TrendyolClone.Application.Services;

namespace TrendyolClone.WebApi.Controllers;

public class ChatController(ChatService chat) : ApiController
{
    [HttpPost]
    public async Task Stream([FromBody] ChatRequest req, CancellationToken ct)
    {
        if (CurrentUserId is null) { Response.StatusCode = 401; return; }

        Response.ContentType = "text/event-stream";
        Response.Headers.CacheControl = "no-cache";
        Response.Headers.Connection = "keep-alive";

        await foreach (var chunk in chat.StreamChatAsync(CurrentUserId.Value, req, ct))
        {
            await Response.WriteAsync($"data: {JsonSerializer.Serialize(chunk)}\n\n", ct);
            await Response.Body.FlushAsync(ct);
        }

        await Response.WriteAsync("data: [DONE]\n\n", ct);
        await Response.Body.FlushAsync(ct);
    }

    [HttpGet("history")]
    public async Task<IActionResult> History()
    {
        if (CurrentUserId is null) return Unauthorized401();
        return Ok(await chat.GetHistoryAsync(CurrentUserId.Value));
    }

    [HttpDelete("history")]
    public async Task<IActionResult> ClearHistory()
    {
        if (CurrentUserId is null) return Unauthorized401();
        await chat.ClearHistoryAsync(CurrentUserId.Value);
        return NoContent();
    }
}
```

- [ ] **Step 8: OrdersController**

`TrendyolClone.WebApi/Controllers/OrdersController.cs`:
```csharp
using Microsoft.AspNetCore.Mvc;
using TrendyolClone.Application.DTOs.Order;
using TrendyolClone.Application.Services;

namespace TrendyolClone.WebApi.Controllers;

public class OrdersController(OrderService orders) : ApiController
{
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOrderRequest req)
    {
        if (CurrentUserId is null) return Unauthorized401();
        var order = await orders.CreateOrderAsync(CurrentUserId.Value, req);
        return order is null ? BadRequest(new { message = "Sepet boş." }) : Ok(order);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        if (CurrentUserId is null) return Unauthorized401();
        return Ok(await orders.GetOrdersAsync(CurrentUserId.Value));
    }

    [HttpGet("{orderId:guid}")]
    public async Task<IActionResult> GetById(Guid orderId)
    {
        if (CurrentUserId is null) return Unauthorized401();
        var order = await orders.GetOrderAsync(CurrentUserId.Value, orderId);
        return order is null ? NotFound() : Ok(order);
    }
}
```

- [ ] **Step 9: Program.cs**

`TrendyolClone.WebApi/Program.cs`:
```csharp
using TrendyolClone.Application.Services;
using TrendyolClone.Persistence.Extensions;
using TrendyolClone.WebApi.Middleware;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddJsonOptions(o =>
    o.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter()));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(o =>
    o.AddDefaultPolicy(p => p.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader()));

builder.Services.AddPersistence("Data Source=trendyol.db");
builder.Services.AddHttpClient("Gemini");

builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<ProfileService>();
builder.Services.AddScoped<ProductService>();
builder.Services.AddScoped<CartService>();
builder.Services.AddScoped<ChatService>();
builder.Services.AddScoped<OrderService>();

var app = builder.Build();

await app.Services.MigrateAndSeedAsync();

app.UseSwagger();
app.UseSwaggerUI();
app.UseCors();
app.UseMiddleware<SessionMiddleware>();
app.MapControllers();

app.Run();
```

- [ ] **Step 10: Build ve çalıştır**

```bash
dotnet build TrendyolClone.sln
dotnet run --project TrendyolClone.WebApi/TrendyolClone.WebApi.csproj
```

Expected: `Now listening on: http://localhost:5000`

- [ ] **Step 11: Swagger ile doğrula**

`http://localhost:5000/swagger` aç:
- `POST /api/auth/login` → `{"username":"test"}` → 200 + sessionId
- `GET /api/products` → 400 ürün listesi
- `GET /api/products?category=Tshirt&maxPrice=300` → filtreli sonuç

---

## Toplu Git Komutları

Tüm backend tamamlandıktan sonra:

```bash
cd "D:\Private\Projeler\.net\e-ticaret"
git init
git add backend/
git commit -m "feat: add .NET 8 backend with Clean Architecture

- Domain entities, enums
- EF Core + SQLite, 400 product seed
- Session-based auth (no password)
- Profile measurements + Gemini settings
- Product listing with filtering/pagination
- Cart and mock order checkout
- Gemini SSE streaming chat with combo recommendations"
```
