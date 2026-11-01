
using System.Data;
using CareFlow.Data.Database;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace CareFlow.Services.Database;

public class StoredProcedureExecutor
{
    private readonly CareFlowDbContext _context;

    public StoredProcedureExecutor(CareFlowDbContext context)
    {
        _context = context;
    }

    public async Task ExecuteAsync(
        string procedureName,
        CancellationToken cancellationToken,
        params (string Name, object? Value)[] parameters)
    {
        var connection = _context.Database.GetDbConnection();
        var shouldClose = connection.State == ConnectionState.Closed;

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

            foreach (var (name, value) in parameters)
            {
                var parameter = command.CreateParameter();
                parameter.ParameterName = name;
                parameter.Value = value ?? DBNull.Value;
                command.Parameters.Add(parameter);
            }

            await command.ExecuteNonQueryAsync(cancellationToken);
        }
        finally
        {
            if (shouldClose)
            {
                await connection.CloseAsync();
            }
        }
    }
}
