
using System.Data;
using System.Data.Common;
using CareFlow.Contracts.Responses.DatabaseReports;
using CareFlow.Data.Database;
using CareFlow.Data.Database.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace CareFlow.Services.DatabaseReports;

public class DatabaseReportsService : IDatabaseReportsService
{
    private readonly CareFlowDbContext _context;

    public DatabaseReportsService(CareFlowDbContext context)
    {
        _context = context;
    }

    public async Task<List<PatientPrescriptionReportResponse>> GetPatientPrescriptionsAsync(
        Guid patientId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<PatientPrescriptionReportResponse>();

        await ExecuteReaderAsync(
            "sp_GetPatientPrescriptions",
            [
                ("p_PatientId", patientId.ToString())
            ],
            async reader =>
            {
                while (await reader.ReadAsync(cancellationToken))
                {
                    result.Add(new PatientPrescriptionReportResponse
                    {
                        PrescriptionId = Guid.Parse(
                            reader.GetString(
                                reader.GetOrdinal("PrescriptionId"))),

                        MedicalRecordId = Guid.Parse(
                            reader.GetString(
                                reader.GetOrdinal("MedicalRecordId"))),

                        MedicationName = reader.GetString(
                            reader.GetOrdinal("MedicationName")),

                        Dosage = reader.GetString(
                            reader.GetOrdinal("Dosage")),

                        Frequency = reader.GetString(
                            reader.GetOrdinal("Frequency")),

                        DurationDays = ReadNullableInt(
                            reader,
                            "DurationDays"),

                        Instructions = ReadNullableString(
                            reader,
                            "Instructions"),

                        ConsultationDate = reader.GetDateTime(
                            reader.GetOrdinal("ConsultationDate")),

                        DoctorName = reader.GetString(
                            reader.GetOrdinal("DoctorName"))
                    });
                }
            },
            cancellationToken);

        return result;
    }

    public async Task<List<DoctorActivityReportResponse>> GetDoctorActivityAsync(
        Guid doctorId,
        int year,
        CancellationToken cancellationToken = default)
    {
        if (year < 2000 || year > 2100)
        {
            throw new ArgumentException(
                "Year must be between 2000 and 2100.");
        }

        var result = new List<DoctorActivityReportResponse>();

        await ExecuteReaderAsync(
            "sp_GetDoctorActivityReport",
            [
                ("p_DoctorId", doctorId.ToString()),
                ("p_Year", year)
            ],
            async reader =>
            {
                while (await reader.ReadAsync(cancellationToken))
                {
                    result.Add(new DoctorActivityReportResponse
                    {
                        DoctorId = Guid.Parse(
                            reader.GetString(
                                reader.GetOrdinal("DoctorId"))),

                        ReportYear = reader.GetInt32(
                            reader.GetOrdinal("ReportYear")),

                        ReportMonth = reader.GetInt32(
                            reader.GetOrdinal("ReportMonth")),

                        TotalAppointments = reader.GetInt32(
                            reader.GetOrdinal("TotalAppointments")),

                        CompletedAppointments = reader.GetInt32(
                            reader.GetOrdinal("CompletedAppointments")),

                        CancelledAppointments = reader.GetInt32(
                            reader.GetOrdinal("CancelledAppointments")),

                        MedicalRecordsCount = reader.GetInt32(
                            reader.GetOrdinal("MedicalRecordsCount"))
                    });
                }
            },
            cancellationToken);

        return result;
    }

    public async Task<PatientAgeResponse?> GetPatientAgeAsync(
        Guid patientId,
        CancellationToken cancellationToken = default)
    {
        if (!await PatientExistsAsync(
                patientId,
                cancellationToken))
        {
            return null;
        }

        var value = await ExecuteScalarAsync(
            "sp_GetPatientAge",
            [
                ("p_PatientId", patientId.ToString())
            ],
            cancellationToken);

        return new PatientAgeResponse
        {
            PatientId = patientId,
            Age = value is null or DBNull
                ? null
                : Convert.ToInt32(value)
        };
    }

    public async Task<PatientAppointmentsCountResponse?> GetPatientAppointmentsCountAsync(
        Guid patientId,
        CancellationToken cancellationToken = default)
    {
        if (!await PatientExistsAsync(
                patientId,
                cancellationToken))
        {
            return null;
        }

        var value = await ExecuteScalarAsync(
            "sp_GetPatientAppointmentsCount",
            [
                ("p_PatientId", patientId.ToString())
            ],
            cancellationToken);

        return new PatientAppointmentsCountResponse
        {
            PatientId = patientId,
            AppointmentsCount = Convert.ToInt32(value)
        };
    }

    public async Task<DoctorAppointmentsCountResponse?> GetDoctorAppointmentsCountAsync(
        Guid doctorId,
        CancellationToken cancellationToken = default)
    {
        if (!await DoctorExistsAsync(
                doctorId,
                cancellationToken))
        {
            return null;
        }

        var value = await ExecuteScalarAsync(
            "sp_GetDoctorAppointmentCount",
            [
                ("p_DoctorId", doctorId.ToString())
            ],
            cancellationToken);

        return new DoctorAppointmentsCountResponse
        {
            DoctorId = doctorId,
            AppointmentsCount = Convert.ToInt32(value)
        };
    }

    public async Task<Guid?> GetDoctorIdByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Doctors
            .AsNoTracking()
            .Where(x =>
                x.UserId == userId &&
                x.IsActive &&
                x.Specialization.IsActive &&
                x.User != null &&
                x.User.IsActive &&
                x.User.Role == UserRole.Doctor)
            .Select(x => (Guid?)x.Id)
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<bool> DoctorHasPatientAsync(
        Guid doctorId,
        Guid patientId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Appointments
            .AsNoTracking()
            .AnyAsync(
                x =>
                    x.DoctorId == doctorId &&
                    x.PatientId == patientId,
                cancellationToken);
    }

    private Task<bool> PatientExistsAsync(
        Guid id,
        CancellationToken cancellationToken)
    {
        return _context.Patients
            .AsNoTracking()
            .AnyAsync(
                x => x.Id == id,
                cancellationToken);
    }

    private Task<bool> DoctorExistsAsync(
        Guid id,
        CancellationToken cancellationToken)
    {
        return _context.Doctors
            .AsNoTracking()
            .AnyAsync(
                x => x.Id == id,
                cancellationToken);
    }

    private async Task ExecuteReaderAsync(
        string procedureName,
        (string Name, object Value)[] parameters,
        Func<DbDataReader, Task> read,
        CancellationToken cancellationToken)
    {
        var connection = _context.Database.GetDbConnection();
        var shouldClose =
            connection.State == ConnectionState.Closed;

        if (shouldClose)
        {
            await connection.OpenAsync(cancellationToken);
        }

        try
        {
            await using var command = connection.CreateCommand();

            command.CommandText = procedureName;
            command.CommandType = CommandType.StoredProcedure;
            command.Transaction =
                _context.Database.CurrentTransaction?.GetDbTransaction();

            AddParameters(command, parameters);

            await using var reader =
                await command.ExecuteReaderAsync(cancellationToken);

            await read(reader);
        }
        finally
        {
            if (shouldClose)
            {
                await connection.CloseAsync();
            }
        }
    }

    private async Task<object?> ExecuteScalarAsync(
        string procedureName,
        (string Name, object Value)[] parameters,
        CancellationToken cancellationToken)
    {
        var connection = _context.Database.GetDbConnection();
        var shouldClose =
            connection.State == ConnectionState.Closed;

        if (shouldClose)
        {
            await connection.OpenAsync(cancellationToken);
        }

        try
        {
            await using var command = connection.CreateCommand();

            command.CommandText = procedureName;
            command.CommandType = CommandType.StoredProcedure;
            command.Transaction =
                _context.Database.CurrentTransaction?.GetDbTransaction();

            AddParameters(command, parameters);

            return await command.ExecuteScalarAsync(
                cancellationToken);
        }
        finally
        {
            if (shouldClose)
            {
                await connection.CloseAsync();
            }
        }
    }

    private static void AddParameters(
        DbCommand command,
        (string Name, object Value)[] parameters)
    {
        foreach (var (name, value) in parameters)
        {
            var dbParameter = command.CreateParameter();

            dbParameter.ParameterName = name;
            dbParameter.Value = value;

            command.Parameters.Add(dbParameter);
        }
    }

    private static string? ReadNullableString(
        DbDataReader reader,
        string column)
    {
        var ordinal = reader.GetOrdinal(column);

        return reader.IsDBNull(ordinal)
            ? null
            : reader.GetString(ordinal);
    }

    private static int? ReadNullableInt(
        DbDataReader reader,
        string column)
    {
        var ordinal = reader.GetOrdinal(column);

        return reader.IsDBNull(ordinal)
            ? null
            : reader.GetInt32(ordinal);
    }
}
