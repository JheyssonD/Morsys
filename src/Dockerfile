# ---- Stage 1: Build ----
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["src/Morsys.Api/Morsys.Api.csproj", "src/Morsys.Api/"]
RUN dotnet restore "src/Morsys.Api/Morsys.Api.csproj"

COPY . .

# Optional test execution during build
ARG RUN_TESTS=false
RUN if [ "$RUN_TESTS" = "true" ] ; then dotnet test src/Morsys.slnx -c Release ; fi

WORKDIR "/src/src/Morsys.Api"
RUN dotnet publish "Morsys.Api.csproj" -c Release -o /app/publish --no-restore

# ---- Stage 2: Runtime ----
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
EXPOSE 8080

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "Morsys.Api.dll"]
