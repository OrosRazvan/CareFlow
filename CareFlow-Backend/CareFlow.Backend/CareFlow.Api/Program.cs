
using System.Security.Claims;
using System.Text;
using CareFlow.Data.Database;
using CareFlow.Infrastructure.Authentication;
using CareFlow.Infrastructure.Security;
using CareFlow.Infrastructure.Seeding;
using CareFlow.Services.Appointments;
using CareFlow.Services.Auth;
using CareFlow.Services.DatabaseReports;
using CareFlow.Services.Database;
using CareFlow.Services.Dashboard;
using CareFlow.Services.Doctors;
using CareFlow.Services.Users;
using CareFlow.Services.Patients;
using CareFlow.Services.Specializations;
using CareFlow.Services.MedicalRecords;
using CareFlow.Services.Prescriptions;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using MySqlConnector;
using Swashbuckle.AspNetCore.SwaggerGen;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition(
        "Bearer",
        new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Enter your JWT access token."
        });

    options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = []
    });
});

var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "Connection string 'DefaultConnection' was not found."
    );

builder.Services.AddDbContext<CareFlowDbContext>(options =>
{
    // MySQL DATETIME values are stored in UTC but don't carry a time zone.
    var mysql = new MySqlConnectionStringBuilder(connectionString)
    {
        DateTimeKind = MySqlDateTimeKind.Utc
    };

    options.UseMySql(
        mysql.ConnectionString,
        new MySqlServerVersion(new Version(9, 7, 4))
    );
});

builder.Services.Configure<JwtSettings>(
    builder.Configuration.GetSection(JwtSettings.SectionName)
);

var jwtSettings = builder.Configuration
    .GetSection(JwtSettings.SectionName)
    .Get<JwtSettings>()
    ?? throw new InvalidOperationException(
        "JWT settings were not found."
    );

if (string.IsNullOrWhiteSpace(jwtSettings.Issuer) ||
    string.IsNullOrWhiteSpace(jwtSettings.Audience) ||
    string.IsNullOrWhiteSpace(jwtSettings.SecretKey) ||
    Encoding.UTF8.GetByteCount(jwtSettings.SecretKey) < 32)
{
    throw new InvalidOperationException(
        "JWT configuration is invalid. Configure Issuer, " +
        "Audience and a SecretKey of at least 32 bytes."
    );
}

if (jwtSettings.AccessTokenExpirationMinutes <= 0 ||
    jwtSettings.RefreshTokenExpirationDays <= 0)
{
    throw new InvalidOperationException(
        "JWT expiration settings must be positive."
    );
}

var signingKey = new SymmetricSecurityKey(
    Encoding.UTF8.GetBytes(jwtSettings.SecretKey)
);

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;

        options.TokenValidationParameters =
            new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidIssuer = jwtSettings.Issuer,

                ValidateAudience = true,
                ValidAudience = jwtSettings.Audience,

                ValidateIssuerSigningKey = true,
                IssuerSigningKey = signingKey,

                ValidateLifetime = true,
                RequireExpirationTime = true,

                ClockSkew = TimeSpan.Zero,

                NameClaimType = ClaimTypes.Name,
                RoleClaimType = ClaimTypes.Role
            };
    });

builder.Services.AddAuthorization();

builder.Services.AddScoped<IPasswordService, PasswordService>();
builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IUserService, UserService>();

builder.Services.AddScoped<
    ISpecializationService,
    SpecializationService>();

builder.Services.AddScoped<
    IDoctorService,
    DoctorService>();

builder.Services.AddScoped<
    IPatientService,
    PatientService>();

builder.Services.AddScoped<
    IAppointmentService,
    AppointmentService>();

builder.Services.AddScoped<
    IMedicalRecordService,
    MedicalRecordService>();

builder.Services.AddScoped<
    IPrescriptionService,
    PrescriptionService>();

builder.Services.AddScoped<
    IDashboardService,
    DashboardService>();

builder.Services.AddScoped<
    IDatabaseReportsService,
    DatabaseReportsService>();

builder.Services.AddScoped<StoredProcedureExecutor>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("CareFlowFrontend", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:5173",
                "http://localhost:5174"
            )
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    await AdminSeeder.SeedAdminAsync(
        app.Services,
        app.Configuration
    );

    await DemoDataSeeder.SeedAsync(
        app.Services,
        app.Configuration
    );

    app.UseSwagger();

    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint(
            "/swagger/v1/swagger.json",
            "CareFlow API v1"
        );

        options.RoutePrefix = "swagger";
    });
}

app.UseRouting();

app.UseCors("CareFlowFrontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
