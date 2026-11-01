DELIMITER $$

CREATE FUNCTION fn_GetDoctorAppointmentCount(
    p_DoctorId CHAR(36)
)
RETURNS INT
NOT DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_Count INT DEFAULT 0;

    SELECT COUNT(*)
    INTO v_Count
    FROM Appointments
    WHERE DoctorId = p_DoctorId
      AND Status <> 4;

    RETURN v_Count;
END$$

DELIMITER ;
