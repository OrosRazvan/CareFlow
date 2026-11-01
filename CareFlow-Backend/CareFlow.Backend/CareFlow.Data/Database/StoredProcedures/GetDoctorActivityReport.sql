DELIMITER $$

DROP PROCEDURE IF EXISTS sp_GetDoctorActivityReport$$

CREATE PROCEDURE sp_GetDoctorActivityReport(
    IN p_DoctorId CHAR(36),
    IN p_Year INT
)
BEGIN
    DECLARE v_Done BOOLEAN DEFAULT FALSE;
    DECLARE v_DoctorCount INT DEFAULT 0;
    DECLARE v_Month INT;
    DECLARE v_TotalAppointments INT;
    DECLARE v_CompletedAppointments INT;
    DECLARE v_CancelledAppointments INT;
    DECLARE v_MedicalRecordsCount INT;

    DECLARE activity_cursor CURSOR FOR
        SELECT
            MONTH(a.StartTime),
            COUNT(*),
            SUM(CASE WHEN a.Status = 3 THEN 1 ELSE 0 END),
            SUM(CASE WHEN a.Status = 4 THEN 1 ELSE 0 END)
        FROM Appointments a
        WHERE a.DoctorId = p_DoctorId
          AND a.StartTime >= MAKEDATE(p_Year, 1)
          AND a.StartTime < MAKEDATE(p_Year + 1, 1)
        GROUP BY MONTH(a.StartTime)
        ORDER BY MONTH(a.StartTime);

    DECLARE CONTINUE HANDLER FOR NOT FOUND
        SET v_Done = TRUE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        DROP TEMPORARY TABLE IF EXISTS tmp_DoctorActivity;
        RESIGNAL;
    END;

    IF p_DoctorId IS NULL
       OR TRIM(p_DoctorId) = '' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Doctor ID is required.';
    END IF;

    IF p_Year IS NULL OR p_Year < 2000 OR p_Year > 2100 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Invalid report year.';
    END IF;

    SELECT COUNT(*)
    INTO v_DoctorCount
    FROM Doctors
    WHERE Id = p_DoctorId;

    IF v_DoctorCount = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Doctor not found.';
    END IF;

    DROP TEMPORARY TABLE IF EXISTS tmp_DoctorActivity;

    CREATE TEMPORARY TABLE tmp_DoctorActivity (
        ReportMonth INT PRIMARY KEY,
        TotalAppointments INT DEFAULT 0,
        CompletedAppointments INT DEFAULT 0,
        CancelledAppointments INT DEFAULT 0,
        MedicalRecordsCount INT DEFAULT 0
    );

    INSERT INTO tmp_DoctorActivity (ReportMonth)
    VALUES (1), (2), (3), (4), (5), (6),
           (7), (8), (9), (10), (11), (12);

    OPEN activity_cursor;

    activity_loop: LOOP
        FETCH activity_cursor INTO
            v_Month,
            v_TotalAppointments,
            v_CompletedAppointments,
            v_CancelledAppointments;

        IF v_Done THEN
            LEAVE activity_loop;
        END IF;

        UPDATE tmp_DoctorActivity
        SET TotalAppointments = v_TotalAppointments,
            CompletedAppointments = v_CompletedAppointments,
            CancelledAppointments = v_CancelledAppointments
        WHERE ReportMonth = v_Month;
    END LOOP;

    CLOSE activity_cursor;

    UPDATE tmp_DoctorActivity t
    SET MedicalRecordsCount = (
        SELECT COUNT(*)
        FROM MedicalRecords mr
        WHERE mr.DoctorId = p_DoctorId
          AND mr.ConsultationDate >= MAKEDATE(p_Year, 1)
          AND mr.ConsultationDate < MAKEDATE(p_Year + 1, 1)
          AND MONTH(mr.ConsultationDate) = t.ReportMonth
    );

    SELECT
        p_DoctorId AS DoctorId,
        p_Year AS ReportYear,
        ReportMonth,
        TotalAppointments,
        CompletedAppointments,
        CancelledAppointments,
        MedicalRecordsCount
    FROM tmp_DoctorActivity
    ORDER BY ReportMonth;

    DROP TEMPORARY TABLE IF EXISTS tmp_DoctorActivity;
END$$

DELIMITER ;
