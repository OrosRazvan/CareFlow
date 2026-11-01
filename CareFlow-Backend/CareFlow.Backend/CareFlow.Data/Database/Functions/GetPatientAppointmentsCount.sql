DELIMITER $$

DROP FUNCTION IF EXISTS fn_GetPatientAppointmentsCount$$

CREATE FUNCTION fn_GetPatientAppointmentsCount(
    p_PatientId CHAR(36)
)
RETURNS INT
NOT DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_Count INT DEFAULT 0;
    DECLARE v_PatientCount INT DEFAULT 0;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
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

    SELECT COUNT(*)
    INTO v_Count
    FROM Appointments
    WHERE PatientId = p_PatientId
      AND Status <> 4;

    RETURN v_Count;
END$$

DELIMITER ;
