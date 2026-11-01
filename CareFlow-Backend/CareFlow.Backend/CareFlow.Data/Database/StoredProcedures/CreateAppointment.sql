DELIMITER $$

CREATE PROCEDURE sp_CreateAppointment(
    IN p_AppointmentId CHAR(36),
    IN p_PatientId CHAR(36),
    IN p_DoctorId CHAR(36),
    IN p_StartTime DATETIME(6),
    IN p_EndTime DATETIME(6),
    IN p_Reason VARCHAR(500),
    IN p_Notes TEXT
)
BEGIN
    DECLARE v_DoctorId CHAR(36) DEFAULT NULL;
    DECLARE v_PatientCount INT DEFAULT 0;
    DECLARE v_ConflictCount INT DEFAULT 0;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    IF p_StartTime IS NULL
       OR p_EndTime IS NULL
       OR p_StartTime >= p_EndTime THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Invalid appointment interval.';
    END IF;

    IF p_Reason IS NULL
       OR CHAR_LENGTH(TRIM(p_Reason)) = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Appointment reason is required.';
    END IF;

    START TRANSACTION;

    SELECT Id
    INTO v_DoctorId
    FROM Doctors
    WHERE Id = p_DoctorId
      AND IsActive = 1
    FOR UPDATE;

    IF v_DoctorId IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Doctor not found or inactive.';
    END IF;

    SELECT COUNT(*)
    INTO v_PatientCount
    FROM Patients
    WHERE Id = p_PatientId
      AND IsActive = 1;

    IF v_PatientCount = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Patient not found or inactive.';
    END IF;

    SELECT COUNT(*)
    INTO v_ConflictCount
    FROM Appointments
    WHERE DoctorId = p_DoctorId
      AND Status IN (1, 2)
      AND StartTime < p_EndTime
      AND EndTime > p_StartTime;

    IF v_ConflictCount > 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Doctor already has an appointment in this interval.';
    END IF;

    INSERT INTO Appointments (
        Id,
        PatientId,
        DoctorId,
        StartTime,
        EndTime,
        Status,
        Reason,
        Notes,
        CreatedAt
    )
    VALUES (
        p_AppointmentId,
        p_PatientId,
        p_DoctorId,
        p_StartTime,
        p_EndTime,
        1,
        p_Reason,
        p_Notes,
        UTC_TIMESTAMP(6)
    );

    COMMIT;
END$$

DELIMITER ;
