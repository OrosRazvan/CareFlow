using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace CareFlow.Data.Database.Migrations;

[DbContext(typeof(CareFlowDbContext))]
[Migration("20270102170000_InstallReportRoutines")]
public sealed class InstallReportRoutines : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        InstallScript(migrationBuilder, "StoredProcedures.GetDoctorActivityReport.sql");
        InstallScript(migrationBuilder, "StoredProcedures.GetPatientPrescriptions.sql");
        InstallScript(migrationBuilder, "Functions.GetPatientAppointmentsCount.sql");
        InstallScript(migrationBuilder, "StoredProcedures.GetReportStatistics.sql");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("DROP PROCEDURE IF EXISTS sp_GetDoctorAppointmentCount;", suppressTransaction: true);
        migrationBuilder.Sql("DROP PROCEDURE IF EXISTS sp_GetPatientAppointmentsCount;", suppressTransaction: true);
        migrationBuilder.Sql("DROP PROCEDURE IF EXISTS sp_GetPatientAge;", suppressTransaction: true);
        migrationBuilder.Sql("DROP FUNCTION IF EXISTS fn_GetPatientAppointmentsCount;", suppressTransaction: true);
        migrationBuilder.Sql("DROP PROCEDURE IF EXISTS sp_GetPatientPrescriptions;", suppressTransaction: true);
        migrationBuilder.Sql("DROP PROCEDURE IF EXISTS sp_GetDoctorActivityReport;", suppressTransaction: true);
    }

    private static void InstallScript(MigrationBuilder migrationBuilder, string name)
    {
        var resourceName = $"CareFlow.Data.Database.{name}";
        using var stream = typeof(InstallReportRoutines).Assembly.GetManifestResourceStream(resourceName)
            ?? throw new InvalidOperationException($"SQL resource not found: {resourceName}");
        using var reader = new StreamReader(stream);

        var script = string.Join('\n', reader.ReadToEnd().Split('\n').Where(line =>
            !line.TrimStart().StartsWith("DELIMITER ", StringComparison.OrdinalIgnoreCase)));

        foreach (var statement in script.Split("$$", StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
        {
            migrationBuilder.Sql(statement, suppressTransaction: true);
        }
    }
}
