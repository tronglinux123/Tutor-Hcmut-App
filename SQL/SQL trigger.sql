USE hcmut_tutor;

-- Đổi delimiter để định nghĩa TRIGGER
DELIMITER $$

/* =========================
   TRIGGER cho bảng enroll
   ========================= */

DROP TRIGGER IF EXISTS `trg_check_time_on_insert` $$
CREATE TRIGGER `trg_check_time_on_insert`
BEFORE INSERT ON `enroll`
FOR EACH ROW
BEGIN
    DECLARE v_conflict_id INT DEFAULT NULL;

    SELECT enrollID
    INTO v_conflict_id
    FROM enroll AS T_old
    WHERE 
        T_old.mentorID = NEW.mentorID
        AND T_old.day = NEW.day
        AND T_old.status IN ('accepted', 'waiting')
        AND (
            NEW.end_session >= T_old.begin_session
            AND NEW.begin_session <= T_old.end_session
        )
    LIMIT 1;

    IF v_conflict_id IS NOT NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Lỗi: Thời gian đăng ký trùng lặp với phiên dạy đã tồn tại';
    END IF;
END $$

DROP TRIGGER IF EXISTS `trg_check_time_on_update` $$
CREATE TRIGGER `trg_check_time_on_update`
BEFORE UPDATE ON `enroll`
FOR EACH ROW
BEGIN
    DECLARE v_conflict_id INT DEFAULT NULL;

    IF (NEW.day <> OLD.day
        OR NEW.begin_session <> OLD.begin_session
        OR NEW.end_session <> OLD.end_session)
       OR (NEW.status IN ('accepted', 'waiting')
           AND OLD.status NOT IN ('accepted', 'waiting')) THEN

        SELECT enrollID
        INTO v_conflict_id
        FROM enroll AS T_old
        WHERE 
            T_old.enrollID <> NEW.enrollID
            AND T_old.mentorID = NEW.mentorID
            AND T_old.day = NEW.day
            AND T_old.status IN ('accepted', 'waiting')
            AND (
                NEW.end_session >= T_old.begin_session
                AND NEW.begin_session <= T_old.end_session
            )
        LIMIT 1;

        IF v_conflict_id IS NOT NULL THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Lỗi: Thời gian đăng ký trùng lặp với phiên dạy đã tồn tại';
        END IF;
    END IF;
END $$

DROP TRIGGER IF EXISTS `trg_process_enroll_status` $$
CREATE TRIGGER `trg_process_enroll_status`
AFTER UPDATE ON `enroll`
FOR EACH ROW
BEGIN
    -- Khi enroll được chấp nhận ⇒ tạo tutor_pair
    IF NEW.status = 'accepted' THEN
        INSERT INTO `tutor_pair` (
            `enrollID`,
            `mentorID`,
            `Subject_name`,
            `begin_session`,
            `end_session`,
            `location`,
            `day`
        )
        VALUES (
            NEW.enrollID,
            NEW.mentorID,
            NEW.Subject_name,
            NEW.begin_session,
            NEW.end_session,
            NEW.location,
            NEW.day
        );
    END IF;

    -- Khi enroll trở lại waiting / bị từ chối ⇒ xóa tutor_pair tương ứng
    IF NEW.status IN ('waiting', 'denied') THEN
        DELETE FROM `tutor_pair`
        WHERE `enrollID` = NEW.enrollID;
    END IF;
END $$


/* =========================
   TRIGGER cho bảng mentee_list
   ========================= */

DROP TRIGGER IF EXISTS `trg_check_mentee_capacity` $$
CREATE TRIGGER `trg_check_mentee_capacity`
BEFORE INSERT ON `mentee_list`
FOR EACH ROW
BEGIN
    DECLARE v_current_count INT;
    DECLARE v_max_capacity INT;

    -- Lấy sĩ số tối đa và hiện tại từ tutor_pair
    SELECT `mentee_capacity`, `mentee_current_count`
    INTO v_max_capacity, v_current_count
    FROM `tutor_pair`
    WHERE `pairID` = NEW.pairID
    FOR UPDATE;

    -- Nếu không tìm thấy pairID thì báo lỗi cho dễ debug
    IF v_max_capacity IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Lỗi: Không tìm thấy lớp (tutor_pair) tương ứng với pairID.';
    END IF;

    IF v_current_count >= v_max_capacity THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Lỗi: Lớp học này đã đủ sĩ số. Không thể thêm mentee.';
    END IF;
END $$

DROP TRIGGER IF EXISTS `trg_update_mentee_count_on_insert` $$
CREATE TRIGGER `trg_update_mentee_count_on_insert`
AFTER INSERT ON `mentee_list`
FOR EACH ROW
BEGIN
    UPDATE `tutor_pair`
    SET `mentee_current_count` = `mentee_current_count` + 1
    WHERE `pairID` = NEW.pairID;
END $$

DROP TRIGGER IF EXISTS `trg_update_mentee_count_on_delete` $$
CREATE TRIGGER `trg_update_mentee_count_on_delete`
AFTER DELETE ON `mentee_list`
FOR EACH ROW
BEGIN
    UPDATE `tutor_pair`
    SET `mentee_current_count` = `mentee_current_count` - 1
    WHERE `pairID` = OLD.pairID;
END $$


/* =========================
   TRIGGER cho bảng tutor_application
   ========================= */

DROP TRIGGER IF EXISTS `trg_before_application_accept_check_email` $$
CREATE TRIGGER `trg_before_application_accept_check_email`
BEFORE INSERT ON `tutor_application`
FOR EACH ROW
BEGIN
    -- Không cho insert đơn nếu email đã tồn tại trong user
    IF EXISTS (SELECT 1 FROM `user` WHERE Email = NEW.Email) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Địa chỉ Email này đã tồn tại trong bảng USER.';
    END IF;
END $$

DROP TRIGGER IF EXISTS `trg_after_application_accept` $$
CREATE TRIGGER `trg_after_application_accept`
AFTER UPDATE ON `tutor_application`
FOR EACH ROW
BEGIN
    -- Khi trạng thái đơn là accepted
    IF NEW.status = 'accepted' THEN
    
        -- 1. Thêm user mới
        INSERT INTO `user` (
            `UserID`, 
            `FullName`, 
            `DateOfBirth`, 
            `Gender`, 
            `Phone`, 
            `Email`, 
            `Password`,
            `Role`
        ) 
        VALUES (
            NEW.applicationID,
            NEW.FullName, 
            NEW.DateOfBirth, 
            NEW.Gender, 
            NEW.Phone, 
            NEW.Email, 
            NEW.Password,
            'mentor'
        );
        
        -- 2. Thêm mentor mới
        INSERT INTO `mentor` (
            `mentorID`, 
            `GPA`, 
            `FacultyID`, 
            `job`, 
            `sinh_vien_nam`
        ) 
        VALUES (
            NEW.applicationID,
            NEW.GPA, 
            NEW.FacultyID, 
            NEW.job, 
            NEW.sinh_vien_nam
        );
    END IF;

    -- Nếu đơn ở trạng thái waiting/denied ⇒ dọn rác nếu lỡ có tạo user/mentor
    IF NEW.status IN ('waiting', 'denied') THEN
        DELETE FROM `mentor`
        WHERE `mentorID` = NEW.applicationID;

        DELETE FROM `user`
        WHERE `UserID` = NEW.applicationID;
    END IF;
END $$


/* =========================
   TRIGGER cho bảng user
   ========================= */

DROP TRIGGER IF EXISTS `user_AFTER_INSERT` $$
CREATE TRIGGER `user_AFTER_INSERT`
AFTER INSERT ON `user`
FOR EACH ROW
BEGIN
  -- Auto tạo admin/mentee tương ứng
  IF NEW.Role = 'admin' THEN
      INSERT INTO `admin` (adminID) VALUES (NEW.UserID);
  ELSEIF NEW.Role = 'mentee' THEN
      INSERT INTO `mentee` (menteeID) VALUES (NEW.UserID);
  END IF;

  -- Nếu có đơn ứng tuyển đã bị từ chối nhưng cùng email ⇒ xóa đơn cũ
  IF EXISTS (SELECT 1 FROM `tutor_application`
             WHERE Email = NEW.Email AND status = 'denied') THEN
      DELETE FROM `tutor_application`
      WHERE `Email` = NEW.Email;
  END IF;
END $$

DROP TRIGGER IF EXISTS `trg_before_user_accept_check_email` $$
CREATE TRIGGER `trg_before_user_accept_check_email`
BEFORE INSERT ON `user`
FOR EACH ROW
BEGIN
    -- Không cho tạo user trực tiếp nếu email đang có đơn chờ admin duyệt
    IF EXISTS (SELECT 1 FROM `tutor_application`
               WHERE Email = NEW.Email AND status = 'waiting') THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Địa chỉ Email này đang chờ xét duyệt từ admin.';
    END IF; 
END $$

-- Trả delimiter về mặc định
DELIMITER ;
