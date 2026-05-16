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

var connectionString = builder.Configuration.GetConnectionString("Default") ?? "Data Source=trendyol.db";
builder.Services.AddPersistence(connectionString);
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
