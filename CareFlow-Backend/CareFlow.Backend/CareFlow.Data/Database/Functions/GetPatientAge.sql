DELIMITER $$

CREATE FUNCTION fn_GetPatientAge(
    p_PatientId CHAR(36)
)
RETURNS INT
NOT DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_DateOfBirth DATE DEFAULT NULL;

    SELECT DateOfBirth
    INTO v_DateOfBirth
    FROM Patients
    WHERE Id = p_PatientId;

    IF v_DateOfBirth IS NULL
       OR v_DateOfBirth > CURRENT_DATE() THEN
        RETURN NULL;
    END IF;

    RETURN TIMESTAMPDIFF(
        YEAR,
        v_DateOfBirth,
        CURRENT_DATE()
    );
END$$

DELIMITER ;
