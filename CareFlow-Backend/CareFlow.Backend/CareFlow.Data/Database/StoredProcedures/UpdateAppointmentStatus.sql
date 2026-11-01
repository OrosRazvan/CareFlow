DELIMITER $$

CREATE PROCEDURE sp_UpdateAppointmentStatus(
    IN p_AppointmentId CHAR(36),
    IN p_NewStatus INT
)
BEGIN
    DECLARE v_DoctorId CHAR(36) DEFAULT NULL;
    DECLARE v_CurrentStatus INT DEFAULT NULL;
    DECLARE v_StartTime DATETIME(6);
    DECLARE v_EndTime DATETIME(6);
    DECLARE v_ConflictCount INT DEFAULT 0;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    IF p_NewStatus NOT IN (1, 2, 3, 4, 5)
       OR p_NewStatus IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Invalid appointment status.';
    END IF;

    START TRANSACTION;

    SELECT DoctorId
    INTO v_DoctorId
    FROM Appointments
    WHERE Id = p_AppointmentId;

    IF v_DoctorId IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Appointment not found.';
    END IF;

    SELECT Id
    INTO v_DoctorId
    FROM Doctors
    WHERE Id = v_DoctorId
    FOR UPDATE;

    SELECT Status, StartTime, EndTime
    INTO v_CurrentStatus, v_StartTime, v_EndTime
    FROM Appointments
    WHERE Id = p_AppointmentId
    FOR UPDATE;

    IF p_NewStatus IN (1, 2) THEN
        SELECT COUNT(*)
        INTO v_ConflictCount
        FROM Appointments
        WHERE DoctorId = v_DoctorId
          AND Id <> p_AppointmentId
          AND Status IN (1, 2)
          AND StartTime < v_EndTime
          AND EndTime > v_StartTime;

        IF v_ConflictCount > 0 THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Appointment interval is already occupied.';
        END IF;
    END IF;

    UPDATE Appointments
    SET Status = p_NewStatus,
        UpdatedAt = UTC_TIMESTAMP(6)
    WHERE Id = p_AppointmentId;

    COMMIT;
END$$

DELIMITER ;
