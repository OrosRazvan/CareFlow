DELIMITER $$

DROP PROCEDURE IF EXISTS sp_GetPatientAge$$

CREATE PROCEDURE sp_GetPatientAge(IN p_PatientId CHAR(36))
    READS SQL DATA
BEGIN
    SELECT fn_GetPatientAge(p_PatientId) AS Age;
END$$

DROP PROCEDURE IF EXISTS sp_GetPatientAppointmentsCount$$

CREATE PROCEDURE sp_GetPatientAppointmentsCount(IN p_PatientId CHAR(36))
    READS SQL DATA
BEGIN
    SELECT fn_GetPatientAppointmentsCount(p_PatientId) AS AppointmentsCount;
END$$

DROP PROCEDURE IF EXISTS sp_GetDoctorAppointmentCount$$

CREATE PROCEDURE sp_GetDoctorAppointmentCount(IN p_DoctorId CHAR(36))
    READS SQL DATA
BEGIN
    SELECT fn_GetDoctorAppointmentCount(p_DoctorId) AS AppointmentsCount;
END$$

DELIMITER ;
