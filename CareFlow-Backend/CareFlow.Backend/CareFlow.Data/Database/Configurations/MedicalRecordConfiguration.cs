
using CareFlow.Data.Database.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CareFlow.Data.Database.Configurations;

public class MedicalRecordConfiguration
    : IEntityTypeConfiguration<MedicalRecord>
{
    public void Configure(
        EntityTypeBuilder<MedicalRecord> builder)
    {
        builder.ToTable("MedicalRecords");

        builder.HasKey(x => x.Id);

        builder.Property(x => x.ConsultationDate)
            .IsRequired();

        builder.Property(x => x.Symptoms)
            .IsRequired()
            .HasColumnType("text");

        builder.Property(x => x.Diagnosis)
            .IsRequired()
            .HasColumnType("text");

        builder.Property(x => x.Treatment)
            .HasColumnType("text");

        builder.Property(x => x.Notes)
            .HasColumnType("text");

        builder.Property(x => x.Recommendations)
            .HasColumnType("text");

        builder.Property(x => x.CreatedAt)
            .IsRequired();

        builder.HasOne(x => x.Patient)
            .WithMany(x => x.MedicalRecords)
            .HasForeignKey(x => x.PatientId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Doctor)
            .WithMany(x => x.MedicalRecords)
            .HasForeignKey(x => x.DoctorId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Appointment)
            .WithOne(x => x.MedicalRecord)
            .HasForeignKey<MedicalRecord>(x => new
            {
                x.AppointmentId,
                x.PatientId,
                x.DoctorId
            })
            .HasPrincipalKey<Appointment>(x => new
            {
                x.Id,
                x.PatientId,
                x.DoctorId
            })
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new
        {
            x.PatientId,
            x.ConsultationDate
        });
    }
}
