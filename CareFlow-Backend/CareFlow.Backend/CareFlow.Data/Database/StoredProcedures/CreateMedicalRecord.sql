DELIMITER $$

CREATE PROCEDURE sp_CreateMedicalRecord(
    IN p_RecordId CHAR(36),
    IN p_PatientId CHAR(36),
    IN p_DoctorId CHAR(36),
    IN p_AppointmentId CHAR(36),
    IN p_ConsultationDate DATETIME(6),
    IN p_Symptoms TEXT,
    IN p_Diagnosis TEXT,
    IN p_Treatment TEXT,
    IN p_Notes TEXT,
    IN p_Recommendations TEXT
)
BEGIN
    IF p_ConsultationDate IS NULL
       OR p_Symptoms IS NULL
       OR CHAR_LENGTH(TRIM(p_Symptoms)) = 0
       OR p_Diagnosis IS NULL
       OR CHAR_LENGTH(TRIM(p_Diagnosis)) = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Consultation date, symptoms and diagnosis are required.';
    END IF;

    INSERT INTO MedicalRecords (
        Id,
        PatientId,
        DoctorId,
        AppointmentId,
        ConsultationDate,
        Symptoms,
        Diagnosis,
        Treatment,
        Notes,
        Recommendations,
        CreatedAt
    )
    VALUES (
        p_RecordId,
        p_PatientId,
        p_DoctorId,
        p_AppointmentId,
        p_ConsultationDate,
        p_Symptoms,
        p_Diagnosis,
        p_Treatment,
        p_Notes,
        p_Recommendations,
        UTC_TIMESTAMP(6)
    );
END$$

DELIMITER ;
