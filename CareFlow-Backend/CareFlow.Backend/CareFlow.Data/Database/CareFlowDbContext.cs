
using CareFlow.Data.Database.Entities;
using Microsoft.EntityFrameworkCore;

namespace CareFlow.Data.Database;

public class CareFlowDbContext : DbContext
{
    public CareFlowDbContext(
        DbContextOptions<CareFlowDbContext> options
    ) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();

    public DbSet<UserToken> UserTokens => Set<UserToken>();

    public DbSet<Patient> Patients => Set<Patient>();

    public DbSet<Doctor> Doctors => Set<Doctor>();

    public DbSet<Specialization> Specializations =>
        Set<Specialization>();

    public DbSet<Appointment> Appointments =>
        Set<Appointment>();

    public DbSet<MedicalRecord> MedicalRecords =>
        Set<MedicalRecord>();

    public DbSet<Prescription> Prescriptions =>
        Set<Prescription>();

    protected override void OnModelCreating(
        ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(
            typeof(CareFlowDbContext).Assembly
        );
    }
}
