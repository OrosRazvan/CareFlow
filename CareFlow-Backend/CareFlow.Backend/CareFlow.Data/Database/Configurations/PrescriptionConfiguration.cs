
using CareFlow.Data.Database.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CareFlow.Data.Database.Configurations;

public class PrescriptionConfiguration
    : IEntityTypeConfiguration<Prescription>
{
    public void Configure(
        EntityTypeBuilder<Prescription> builder)
    {
        builder.ToTable("Prescriptions", table =>
        {
            table.HasCheckConstraint(
                "CK_Prescriptions_Duration",
                "DurationDays IS NULL OR DurationDays > 0"
            );
        });

        builder.HasKey(x => x.Id);

        builder.Property(x => x.MedicationName)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(x => x.Dosage)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(x => x.Frequency)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(x => x.Instructions)
            .HasMaxLength(1000);

        builder.Property(x => x.CreatedAt)
            .IsRequired();

        builder.HasOne(x => x.MedicalRecord)
            .WithMany(x => x.Prescriptions)
            .HasForeignKey(x => x.MedicalRecordId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
