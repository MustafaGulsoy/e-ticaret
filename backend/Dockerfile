FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["NuGet.Config", "."]
COPY ["TrendyolClone.WebApi/TrendyolClone.WebApi.csproj", "TrendyolClone.WebApi/"]
COPY ["TrendyolClone.Application/TrendyolClone.Application.csproj", "TrendyolClone.Application/"]
COPY ["TrendyolClone.Domain/TrendyolClone.Domain.csproj", "TrendyolClone.Domain/"]
COPY ["TrendyolClone.Persistence/TrendyolClone.Persistence.csproj", "TrendyolClone.Persistence/"]
RUN dotnet restore "TrendyolClone.WebApi/TrendyolClone.WebApi.csproj"
COPY . .
RUN dotnet publish "TrendyolClone.WebApi/TrendyolClone.WebApi.csproj" -c Release -o /app/publish --no-restore

FROM base AS final
WORKDIR /app
COPY --from=build /app/publish .
VOLUME ["/app/data"]
ENTRYPOINT ["dotnet", "TrendyolClone.WebApi.dll"]
