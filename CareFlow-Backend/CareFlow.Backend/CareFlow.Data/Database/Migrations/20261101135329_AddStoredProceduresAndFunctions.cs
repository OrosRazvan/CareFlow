
using System;
using System.IO;
using System.Linq;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CareFlow.Data.Database.Migrations
{
    public partial class AddStoredProceduresAndFunctions : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Remove existing stored procedures
            migrationBuilder.Sql(
                "DROP PROCEDURE IF EXISTS sp_CreateAppointment;");

            migrationBuilder.Sql(
                "DROP PROCEDURE IF EXISTS sp_UpdateAppointmentStatus;");

            migrationBuilder.Sql(
                "DROP PROCEDURE IF EXISTS sp_CreateMedicalRecord;");

            // Remove existing SQL functions
            migrationBuilder.Sql(
                "DROP FUNCTION IF EXISTS fn_GetPatientAge;");

            migrationBuilder.Sql(
                "DROP FUNCTION IF EXISTS fn_GetDoctorAppointmentCount;");

            // Create stored procedures
            ExecuteScript(
                migrationBuilder,
                "StoredProcedures.CreateAppointment.sql");

            ExecuteScript(
                migrationBuilder,
                "StoredProcedures.UpdateAppointmentStatus.sql");

            ExecuteScript(
                migrationBuilder,
                "StoredProcedures.CreateMedicalRecord.sql");

            // Create SQL functions
            ExecuteScript(
                migrationBuilder,
                "Functions.GetPatientAge.sql");

            ExecuteScript(
                migrationBuilder,
                "Functions.GetDoctorAppointmentCount.sql");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Remove stored procedures
            migrationBuilder.Sql(
                "DROP PROCEDURE IF EXISTS sp_CreateAppointment;");

            migrationBuilder.Sql(
                "DROP PROCEDURE IF EXISTS sp_UpdateAppointmentStatus;");

            migrationBuilder.Sql(
                "DROP PROCEDURE IF EXISTS sp_CreateMedicalRecord;");

            // Remove SQL functions
            migrationBuilder.Sql(
                "DROP FUNCTION IF EXISTS fn_GetPatientAge;");

            migrationBuilder.Sql(
                "DROP FUNCTION IF EXISTS fn_GetDoctorAppointmentCount;");
        }

        private static void ExecuteScript(
            MigrationBuilder migrationBuilder,
            string scriptName)
        {
            var assembly = typeof(
                AddStoredProceduresAndFunctions
            ).Assembly;

            var resourceName = assembly
                .GetManifestResourceNames()
                .SingleOrDefault(name =>
                    name.EndsWith(
                        scriptName,
                        StringComparison.OrdinalIgnoreCase));

            if (resourceName is null)
            {
                throw new InvalidOperationException(
                    $"SQL resource not found: {scriptName}");
            }

            using var stream = assembly.GetManifestResourceStream(
                resourceName)!;

            using var reader = new StreamReader(stream);

            var sql = reader.ReadToEnd();

            // Remove MySQL client DELIMITER commands
            var lines = sql.Split('\n')
                .Where(line =>
                    !line.TrimStart().StartsWith(
                        "DELIMITER",
                        StringComparison.OrdinalIgnoreCase));

            sql = string.Join("\n", lines).Trim();

            // Remove the $$ delimiter after END
            if (sql.EndsWith(
                "END$$",
                StringComparison.OrdinalIgnoreCase))
            {
                sql = sql[..^2];
            }
            else
            {
                throw new InvalidOperationException(
                    $"Unexpected SQL script ending: {scriptName}");
            }

            // Execute the entire CREATE PROCEDURE/FUNCTION
            // as a single SQL statement
            migrationBuilder.Sql(sql);
        }
    }
}
