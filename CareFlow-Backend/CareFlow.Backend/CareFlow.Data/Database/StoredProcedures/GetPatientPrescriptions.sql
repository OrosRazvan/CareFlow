DELIMITER $$

DROP PROCEDURE IF EXISTS sp_GetPatientPrescriptions$$

CREATE PROCEDURE sp_GetPatientPrescriptions(
    IN p_PatientId CHAR(36)
)
BEGIN
    DECLARE v_Done BOOLEAN DEFAULT FALSE;
    DECLARE v_PatientCount INT DEFAULT 0;
    DECLARE v_PrescriptionId CHAR(36);
    DECLARE v_MedicalRecordId CHAR(36);
    DECLARE v_MedicationName VARCHAR(255);
    DECLARE v_Dosage VARCHAR(255);
    DECLARE v_Frequency VARCHAR(255);
    DECLARE v_DurationDays INT;
    DECLARE v_Instructions TEXT;
    DECLARE v_ConsultationDate DATETIME(6);
    DECLARE v_DoctorName VARCHAR(255);

    DECLARE prescription_cursor CURSOR FOR
        SELECT
            CAST(p.Id AS CHAR(36)),
            CAST(p.MedicalRecordId AS CHAR(36)),
            p.MedicationName,
            p.Dosage,
            p.Frequency,
            p.DurationDays,
            p.Instructions,
            mr.ConsultationDate,
            CONCAT(d.FirstName, ' ', d.LastName)
        FROM Prescriptions p
        INNER JOIN MedicalRecords mr
            ON mr.Id = p.MedicalRecordId
        INNER JOIN Doctors d
            ON d.Id = mr.DoctorId
        WHERE mr.PatientId = p_PatientId
        ORDER BY mr.ConsultationDate DESC, p.CreatedAt DESC;

    DECLARE CONTINUE HANDLER FOR NOT FOUND
        SET v_Done = TRUE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        DROP TEMPORARY TABLE IF EXISTS tmp_PatientPrescriptions;
        RESIGNAL;
    END;

    IF p_PatientId IS NULL
       OR TRIM(p_PatientId) = '' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Patient ID is required.';
    END IF;

    SELECT COUNT(*)
    INTO v_PatientCount
    FROM Patients
    WHERE Id = p_PatientId;

    IF v_PatientCount = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Patient not found.';
    END IF;

    DROP TEMPORARY TABLE IF EXISTS tmp_PatientPrescriptions;

    CREATE TEMPORARY TABLE tmp_PatientPrescriptions (
        PrescriptionId CHAR(36),
        MedicalRecordId CHAR(36),
        MedicationName VARCHAR(255),
        Dosage VARCHAR(255),
        Frequency VARCHAR(255),
        DurationDays INT,
        Instructions TEXT,
        ConsultationDate DATETIME(6),
        DoctorName VARCHAR(255)
    );

    OPEN prescription_cursor;

    prescription_loop: LOOP
        FETCH prescription_cursor INTO
            v_PrescriptionId,
            v_MedicalRecordId,
            v_MedicationName,
            v_Dosage,
            v_Frequency,
            v_DurationDays,
            v_Instructions,
            v_ConsultationDate,
            v_DoctorName;

        IF v_Done THEN
            LEAVE prescription_loop;
        END IF;

        INSERT INTO tmp_PatientPrescriptions (
            PrescriptionId,
            MedicalRecordId,
            MedicationName,
            Dosage,
            Frequency,
            DurationDays,
            Instructions,
            ConsultationDate,
            DoctorName
        )
        VALUES (
            v_PrescriptionId,
            v_MedicalRecordId,
            v_MedicationName,
            v_Dosage,
            v_Frequency,
            v_DurationDays,
            v_Instructions,
            v_ConsultationDate,
            v_DoctorName
        );
    END LOOP;

    CLOSE prescription_cursor;

    SELECT *
    FROM tmp_PatientPrescriptions
    ORDER BY ConsultationDate DESC;

    DROP TEMPORARY TABLE IF EXISTS tmp_PatientPrescriptions;
END$$

DELIMITER ;
