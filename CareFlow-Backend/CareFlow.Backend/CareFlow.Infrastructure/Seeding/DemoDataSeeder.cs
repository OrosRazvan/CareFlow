
using System.Security.Cryptography;
using System.Text;
using CareFlow.Data.Database;
using CareFlow.Data.Database.Entities;
using CareFlow.Data.Database.Enums;
using CareFlow.Infrastructure.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace CareFlow.Infrastructure.Seeding;

public static class DemoDataSeeder
{
    private const string Prefix = "careflow-demo-v1";

    private static readonly string[] FirstNames =
    [
        "Andrei", "Maria", "Alexandru", "Ioana",
        "Mihai", "Elena", "Radu", "Ana",
        "Cristian", "Diana", "Vlad", "Gabriela",
        "Daniel", "Bianca", "Florin", "Adriana",
        "Stefan", "Larisa", "Paul", "Cristina"
    ];

    private static readonly string[] LastNames =
    [
        "Popescu", "Ionescu", "Marinescu", "Dumitrescu",
        "Stan", "Georgescu", "Rusu", "Munteanu",
        "Dobre", "Tudor", "Matei", "Barbu",
        "Nistor", "Pavel", "Lazar", "Roman",
        "Moldovan", "Oprea", "Ilie", "Preda"
    ];

    private static readonly (string Name, string Description)[]
        SpecializationData =
    [
        ("Cardiologie", "Diagnosticarea si tratarea afectiunilor cardiovasculare."),
        ("Dermatologie", "Diagnosticarea si tratarea afectiunilor pielii."),
        ("Neurologie", "Diagnosticarea afectiunilor sistemului nervos."),
        ("Ortopedie", "Diagnosticarea si tratarea afectiunilor aparatului locomotor."),
        ("Pediatrie", "Asistenta medicala pentru copii si adolescenti."),
        ("Medicina interna", "Evaluarea si tratarea afectiunilor organelor interne."),
        ("Endocrinologie", "Diagnosticarea afectiunilor sistemului endocrin."),
        ("Oftalmologie", "Diagnosticarea si tratarea afectiunilor oculare.")
    ];

    private static readonly (
        string Symptoms,
        string Diagnosis,
        string Treatment,
        string Recommendations
    )[] ClinicalData =
    [
        (
            "Oboseala si dureri de cap recurente.",
            "Cefalee de tensiune.",
            "Tratament simptomatic conform recomandarii medicului.",
            "Odihna, hidratare si monitorizarea simptomelor."
        ),
        (
            "Disconfort abdominal si senzatie de balonare.",
            "Dispepsie functionala.",
            "Tratament simptomatic si ajustarea alimentatiei.",
            "Mese regulate si reevaluare daca simptomele persista."
        ),
        (
            "Durere lombara dupa efort fizic.",
            "Lombalgie mecanica.",
            "Tratament conservator si repaus relativ.",
            "Exercitii usoare si evitarea suprasolicitarii."
        ),
        (
            "Congestie nazala si durere in gat.",
            "Infectie respiratorie superioara.",
            "Tratament simptomatic.",
            "Hidratare si monitorizarea evolutiei."
        ),
        (
            "Iritatie cutanata si prurit.",
            "Dermatita de contact.",
            "Tratament topic conform evaluarii clinice.",
            "Evitarea factorilor iritanti."
        ),
        (
            "Ameteli ocazionale si oboseala.",
            "Sindrom astenic in evaluare.",
            "Investigatii suplimentare la nevoie.",
            "Monitorizare si control medical."
        ),
        (
            "Disconfort ocular dupa utilizarea ecranelor.",
            "Astenopie.",
            "Masuri de reducere a oboselii oculare.",
            "Pauze regulate si consult de control."
        ),
        (
            "Dureri articulare intermitente.",
            "Artralgie nespecifica.",
            "Tratament simptomatic conform evaluarii.",
            "Evitarea suprasolicitarii articulare."
        )
    ];

    private static readonly (
        string Name,
        string Dosage,
        string Frequency,
        int Days,
        string Instructions
    )[] MedicationData =
    [
        (
            "Paracetamol",
            "500 mg",
            "La nevoie, conform recomandarii medicale",
            5,
            "Respectati doza recomandata de medic."
        ),
        (
            "Ibuprofen",
            "200 mg",
            "Conform recomandarii medicale",
            5,
            "Administrarea se face numai conform indicatiei medicului."
        ),
        (
            "Loratadina",
            "10 mg",
            "Conform recomandarii medicale",
            7,
            "Respectati instructiunile primite la consultatie."
        ),
        (
            "Omeprazol",
            "20 mg",
            "Conform recomandarii medicale",
            14,
            "Administrare conform planului stabilit de medic."
        ),
        (
            "Cetirizina",
            "10 mg",
            "Conform recomandarii medicale",
            7,
            "Monitorizati aparitia reactiilor adverse."
        ),
        (
            "Diclofenac gel",
            "Aplicare locala",
            "Conform recomandarii medicale",
            5,
            "Aplicati numai pe zona indicata de medic."
        ),
        (
            "Lacrimi artificiale",
            "1-2 picaturi",
            "Conform recomandarii medicale",
            14,
            "Respectati instructiunile de utilizare."
        ),
        (
            "Solutie salina nazala",
            "Aplicare nazala",
            "Conform recomandarii medicale",
            7,
            "Utilizati conform instructiunilor."
        )
    ];

    public static async Task SeedAsync(
        IServiceProvider services,
        IConfiguration configuration)
    {
        if (!configuration.GetValue<bool>("DemoSeed:Enabled"))
            return;

        var password = configuration["DemoSeed:Password"];

        if (string.IsNullOrWhiteSpace(password) ||
            password.Length < 12)
        {
            throw new InvalidOperationException(
                "DemoSeed:Password must contain at least 12 characters."
            );
        }

        using var scope = services.CreateScope();

        var context = scope.ServiceProvider
            .GetRequiredService<CareFlowDbContext>();

        var passwordService = scope.ServiceProvider
            .GetRequiredService<IPasswordService>();

        await using var transaction =
            await context.Database.BeginTransactionAsync();

        var now = DateTime.UtcNow;

        var specializations = await SeedSpecializationsAsync(
            context,
            now
        );

        var doctors = await SeedDoctorsAsync(
            context,
            passwordService,
            password,
            specializations,
            now
        );

        await SeedReceptionistsAsync(
            context,
            passwordService,
            password,
            now
        );

        var patients = await SeedPatientsAsync(
            context,
            now
        );

        var appointments = await SeedAppointmentsAsync(
            context,
            patients,
            doctors,
            now
        );

        var records = await SeedMedicalRecordsAsync(
            context,
            appointments,
            now
        );

        await SeedPrescriptionsAsync(
            context,
            records,
            now
        );

        await transaction.CommitAsync();
    }

    private static Guid DemoId(string category, int index)
    {
        var value = $"{Prefix}:{category}:{index}";
        var bytes = SHA256.HashData(
            Encoding.UTF8.GetBytes(value)
        );

        return new Guid(bytes.AsSpan(0, 16));
    }

    private static async Task<List<Specialization>>
        SeedSpecializationsAsync(
            CareFlowDbContext context,
            DateTime now)
    {
        var result = new List<Specialization>();

        for (var i = 0; i < SpecializationData.Length; i++)
        {
            var item = SpecializationData[i];

            var specialization = await context.Specializations
                .FirstOrDefaultAsync(x => x.Name == item.Name);

            if (specialization == null)
            {
                specialization = new Specialization
                {
                    Id = DemoId("specialization", i),
                    Name = item.Name,
                    Description = item.Description,
                    IsActive = true,
                    CreatedAt = now
                };

                context.Specializations.Add(specialization);
            }

            result.Add(specialization);
        }

        await context.SaveChangesAsync();

        return result;
    }

    private static async Task<List<Doctor>> SeedDoctorsAsync(
        CareFlowDbContext context,
        IPasswordService passwordService,
        string password,
        List<Specialization> specializations,
        DateTime now)
    {
        var result = new List<Doctor>();

        var names = new (string First, string Last)[]
        {
            ("Andrei", "Popescu"),
            ("Maria", "Ionescu"),
            ("Alexandru", "Marinescu"),
            ("Ioana", "Dumitrescu"),
            ("Mihai", "Stan"),
            ("Elena", "Georgescu"),
            ("Cristian", "Rusu"),
            ("Diana", "Munteanu")
        };

        for (var i = 0; i < names.Length; i++)
        {
            var name = names[i];
            var email = $"doctor{i + 1}@careflow.example";
            var userId = DemoId("doctor-user", i);
            var doctorId = DemoId("doctor", i);

            var user = await context.Users
                .FirstOrDefaultAsync(x => x.Email == email);

            if (user == null)
            {
                user = new User
                {
                    Id = userId,
                    FirstName = name.First,
                    LastName = name.Last,
                    Email = email,
                    PasswordHash =
                        passwordService.HashPassword(password),
                    Role = UserRole.Doctor,
                    IsActive = true,
                    CreatedAt = now
                };

                context.Users.Add(user);
                await context.SaveChangesAsync();
            }
            else if (user.Role != UserRole.Doctor)
            {
                throw new InvalidOperationException(
                    $"Demo email {email} belongs to a non-doctor user."
                );
            }

            var doctor = await context.Doctors
                .FirstOrDefaultAsync(x => x.Email == email);

            if (doctor == null)
            {
                doctor = new Doctor
                {
                    Id = doctorId,
                    UserId = user.Id,
                    SpecializationId = specializations[i].Id,
                    FirstName = name.First,
                    LastName = name.Last,
                    Email = email,
                    PhoneNumber = $"070000{i + 1:0000}",
                    LicenseNumber = $"CF-DEMO-{i + 1:0000}",
                    Biography =
                        $"Medic specialist in {specializations[i].Name}.",
                    IsActive = true,
                    CreatedAt = now
                };

                context.Doctors.Add(doctor);
                await context.SaveChangesAsync();
            }
            else if (doctor.UserId != user.Id)
            {
                throw new InvalidOperationException(
                    $"Demo doctor {email} has a different user association."
                );
            }

            result.Add(doctor);
        }

        return result;
    }

    private static async Task SeedReceptionistsAsync(
        CareFlowDbContext context,
        IPasswordService passwordService,
        string password,
        DateTime now)
    {
        var names = new (string First, string Last)[]
        {
            ("Laura", "Matei"),
            ("Robert", "Tudor")
        };

        for (var i = 0; i < names.Length; i++)
        {
            var email = $"reception{i + 1}@careflow.example";

            var exists = await context.Users
                .AnyAsync(x => x.Email == email);

            if (exists)
                continue;

            context.Users.Add(new User
            {
                Id = DemoId("receptionist", i),
                FirstName = names[i].First,
                LastName = names[i].Last,
                Email = email,
                PasswordHash =
                    passwordService.HashPassword(password),
                Role = UserRole.Receptionist,
                IsActive = true,
                CreatedAt = now
            });
        }

        await context.SaveChangesAsync();
    }

    private static async Task<List<Patient>> SeedPatientsAsync(
        CareFlowDbContext context,
        DateTime now)
    {
        var result = new List<Patient>();

        for (var i = 0; i < 40; i++)
        {
            var id = DemoId("patient", i);

            var patient = await context.Patients
                .FirstOrDefaultAsync(x => x.Id == id);

            if (patient == null)
            {
                var firstName = FirstNames[i % FirstNames.Length];
                var lastName = LastNames[(i * 7 + 3) % LastNames.Length];

                patient = new Patient
                {
                    Id = id,
                    FirstName = firstName,
                    LastName = lastName,
                    DateOfBirth = new DateOnly(
                        1955 + (i * 7) % 50,
                        1 + i % 12,
                        1 + i % 28
                    ),
                    Gender = (Gender)(i % 2 + 1),
                    PhoneNumber = $"071100{i + 1:0000}",
                    Email = $"patient{i + 1}@careflow.example",
                    Address =
                        $"Strada Exemplu nr. {i + 1}, Oradea",
                    EmergencyContactName =
                        $"{FirstNames[(i + 5) % 20]} {LastNames[i % 20]}",
                    EmergencyContactPhone =
                        $"072200{i + 1:0000}",
                    Allergies = i % 5 == 0
                        ? "Alergie declarata la penicilina"
                        : null,
                    ChronicConditions = i % 7 == 0
                        ? "Hipertensiune arteriala"
                        : null,
                    IsActive = i % 13 != 0,
                    CreatedAt = now.AddDays(-180 + i)
                };

                context.Patients.Add(patient);
            }

            result.Add(patient);
        }

        await context.SaveChangesAsync();

        return result;
    }

    private static async Task<List<Appointment>>
        SeedAppointmentsAsync(
            CareFlowDbContext context,
            List<Patient> patients,
            List<Doctor> doctors,
            DateTime now)
    {
        var result = new List<Appointment>();

        var reasons = new[]
        {
            "Consultatie de rutina",
            "Control medical periodic",
            "Evaluarea simptomelor",
            "Consultatie de specialitate",
            "Monitorizarea tratamentului",
            "Reevaluare medicala",
            "Interpretarea investigatiilor",
            "Consultatie initiala"
        };

        for (var i = 0; i < 120; i++)
        {
            var id = DemoId("appointment", i);

            var appointment = await context.Appointments
                .FirstOrDefaultAsync(x => x.Id == id);

            if (appointment == null)
            {
                var patient = patients[i % patients.Count];

                var doctor = doctors[
                    (i / patients.Count + i % doctors.Count)
                    % doctors.Count
                ];

                var daysOffset = i < 80
                    ? i - 85
                    : i - 78;

                var start = now.Date
                    .AddDays(daysOffset)
                    .AddHours(9 + i % 8);

                var status = i < 60
                    ? (AppointmentStatus)3
                    : i < 80
                        ? (AppointmentStatus)(i % 2 == 0 ? 4 : 5)
                        : (AppointmentStatus)(i % 2 == 0 ? 1 : 2);

                appointment = new Appointment
                {
                    Id = id,
                    PatientId = patient.Id,
                    DoctorId = doctor.Id,
                    StartTime = start,
                    EndTime = start.AddMinutes(30),
                    Status = status,
                    Reason = reasons[i % reasons.Length],
                    Notes = i % 4 == 0
                        ? "Programare demonstrativa CareFlow."
                        : null,
                    CreatedAt = start.AddDays(-7)
                };

                context.Appointments.Add(appointment);
            }

            result.Add(appointment);
        }

        await context.SaveChangesAsync();

        return result;
    }

    private static async Task<List<MedicalRecord>>
        SeedMedicalRecordsAsync(
            CareFlowDbContext context,
            List<Appointment> appointments,
            DateTime now)
    {
        var result = new List<MedicalRecord>();

        for (var i = 0; i < 50; i++)
        {
            var id = DemoId("medical-record", i);

            var record = await context.MedicalRecords
                .FirstOrDefaultAsync(x => x.Id == id);

            if (record == null)
            {
                var appointment = appointments[i];
                var clinical = ClinicalData[i % ClinicalData.Length];

                if ((int)appointment.Status != 3)
                {
                    throw new InvalidOperationException(
                        "Demo medical records require completed appointments."
                    );
                }

                record = new MedicalRecord
                {
                    Id = id,
                    PatientId = appointment.PatientId,
                    DoctorId = appointment.DoctorId,
                    AppointmentId = appointment.Id,
                    ConsultationDate = appointment.StartTime,
                    Symptoms = clinical.Symptoms,
                    Diagnosis = clinical.Diagnosis,
                    Treatment = clinical.Treatment,
                    Notes = i % 3 == 0
                        ? "Evolutie favorabila la consultatie."
                        : null,
                    Recommendations = clinical.Recommendations,
                    CreatedAt = appointment.EndTime
                };

                context.MedicalRecords.Add(record);
            }

            result.Add(record);
        }

        await context.SaveChangesAsync();

        return result;
    }

    private static async Task SeedPrescriptionsAsync(
        CareFlowDbContext context,
        List<MedicalRecord> records,
        DateTime now)
    {
        for (var i = 0; i < 70; i++)
        {
            var id = DemoId("prescription", i);

            var exists = await context.Prescriptions
                .AnyAsync(x => x.Id == id);

            if (exists)
                continue;

            var record = records[i % records.Count];
            var medication = MedicationData[i % MedicationData.Length];

            context.Prescriptions.Add(new Prescription
            {
                Id = id,
                MedicalRecordId = record.Id,
                MedicationName = medication.Name,
                Dosage = medication.Dosage,
                Frequency = medication.Frequency,
                DurationDays = medication.Days,
                Instructions = medication.Instructions,
                CreatedAt = record.ConsultationDate.AddMinutes(35)
            });
        }

        await context.SaveChangesAsync();
    }
}
