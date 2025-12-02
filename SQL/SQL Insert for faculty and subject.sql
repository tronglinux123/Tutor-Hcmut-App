-- USE hcmut_tutor;

-- Tắt kiểm tra khóa ngoại tạm thời để insert dữ liệu dễ dàng hơn
-- SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------
-- 1. Data for table `faculty` (Khoa)
-- -----------------------------------------------------
INSERT INTO `faculty` (`FacultyID`, `Faculty_name`) VALUES
(1, 'Khoa học máy tính'),
(2, 'Khoa kỹ thuật máy tính')

-- -----------------------------------------------------
-- 2. Data for table `subject` (Môn học)
-- -----------------------------------------------------
INSERT INTO `subject` VALUES (1,'Giải tích 1'),(1,'Vật lí 1'),(1,'Hệ điều hành'),(1,'Công nghệ phần mềm'),(1,'Mạng máy tính');
INSERT INTO `subject` VALUES (2,'Giải tích 1'),(2,'Vật lí 1'),(2,'Thiết kế vi mạch'),(2,'Hệ thống nhúng'),(2,'Xử lý song song');
