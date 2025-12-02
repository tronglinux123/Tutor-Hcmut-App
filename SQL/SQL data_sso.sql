-- Chọn database
USE hcmut_tutor;

-- Xóa bảng cũ nếu tồn tại
DROP TABLE IF EXISTS `data_sso`;

-- Bảng lưu thông tin SSO của HCMUT (sinh viên, giảng viên, nghiên cứu sinh)
CREATE TABLE `data_sso` (
  `ssoID` VARCHAR(20) PRIMARY KEY,
  `FullName` VARCHAR(255) NOT NULL,
  `Email` VARCHAR(255) UNIQUE NOT NULL,
  `Role_Type` ENUM('sinh_vien', 'giang_vien', 'nghien_cuu_sinh', 'sinh_vien_sau_dh') NOT NULL,
  `FacultyID` INT,
  `Year_Study` ENUM('nam_1', 'nam_2', 'nam_3', 'nam_4', 'nam_5', 'none') DEFAULT 'none',
  `Status` ENUM('active', 'inactive') DEFAULT 'active',
  CONSTRAINT `CHK_Email_HCMUT` CHECK (`Email` LIKE '%@hcmut.edu.vn')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dữ liệu mẫu
INSERT INTO `data_sso` (`ssoID`, `FullName`, `Email`, `Role_Type`, `FacultyID`, `Year_Study`, `Status`) VALUES
-- Sinh viên năm 1 - Khoa Khoa học máy tính (Chỉ được đăng ký mentee, KHÔNG được đăng ký mentor)
('2311001', 'Trần Văn Hùng', '2311001@hcmut.edu.vn', 'sinh_vien', 1, 'nam_1', 'active'),
('2311002', 'Lê Thị Linh', '2311002@hcmut.edu.vn', 'sinh_vien', 1, 'nam_1', 'active'),
('2311003', 'Phạm Văn Minh', '2311003@hcmut.edu.vn', 'sinh_vien', 1, 'nam_1', 'active'),
('2311004', 'Nguyễn Thị Ngọc', '2311004@hcmut.edu.vn', 'sinh_vien', 1, 'nam_1', 'active'),
('2311005', 'Hoàng Văn Phong', '2311005@hcmut.edu.vn', 'sinh_vien', 1, 'nam_1', 'active'),

-- Sinh viên năm 1 - Khoa Kỹ thuật máy tính
('2311101', 'Võ Thị Quỳnh', '2311101@hcmut.edu.vn', 'sinh_vien', 2, 'nam_1', 'active'),
('2311102', 'Đặng Văn Sơn', '2311102@hcmut.edu.vn', 'sinh_vien', 2, 'nam_1', 'active'),
('2311103', 'Bùi Thị Trang', '2311103@hcmut.edu.vn', 'sinh_vien', 2, 'nam_1', 'active'),

-- Sinh viên năm 2 - Khoa Khoa học máy tính
('2211234', 'Nguyễn Văn An', '2211234@hcmut.edu.vn', 'sinh_vien', 1, 'nam_2', 'active'),
('2211235', 'Trần Thị Bình', '2211235@hcmut.edu.vn', 'sinh_vien', 1, 'nam_2', 'active'),
('2211236', 'Lê Hoàng Cường', '2211236@hcmut.edu.vn', 'sinh_vien', 1, 'nam_2', 'active'),
('2211237', 'Phạm Thị Dung', '2211237@hcmut.edu.vn', 'sinh_vien', 1, 'nam_2', 'active'),
('2211238', 'Hoàng Văn Em', '2211238@hcmut.edu.vn', 'sinh_vien', 1, 'nam_2', 'active'),

-- Sinh viên năm 3 - Khoa Khoa học máy tính
('2111239', 'Võ Thị Phương', '2111239@hcmut.edu.vn', 'sinh_vien', 1, 'nam_3', 'active'),
('2111240', 'Đặng Văn Giang', '2111240@hcmut.edu.vn', 'sinh_vien', 1, 'nam_3', 'active'),
('2111241', 'Bùi Thị Hằng', '2111241@hcmut.edu.vn', 'sinh_vien', 1, 'nam_3', 'active'),
('2111242', 'Phan Văn Inh', '2111242@hcmut.edu.vn', 'sinh_vien', 1, 'nam_3', 'active'),
('2111243', 'Lý Thị Kim', '2111243@hcmut.edu.vn', 'sinh_vien', 1, 'nam_3', 'active'),

-- Sinh viên năm 4 - Khoa Khoa học máy tính
('2011244', 'Trịnh Văn Long', '2011244@hcmut.edu.vn', 'sinh_vien', 1, 'nam_4', 'active'),
('2011245', 'Ngô Thị Mai', '2011245@hcmut.edu.vn', 'sinh_vien', 1, 'nam_4', 'active'),
('2011246', 'Dương Văn Nam', '2011246@hcmut.edu.vn', 'sinh_vien', 1, 'nam_4', 'active'),
('2011247', 'Huỳnh Thị Oanh', '2011247@hcmut.edu.vn', 'sinh_vien', 1, 'nam_4', 'active'),
('2011248', 'Vũ Văn Phúc', '2011248@hcmut.edu.vn', 'sinh_vien', 1, 'nam_4', 'active'),

-- Sinh viên - Khoa Kỹ thuật máy tính
('2211301', 'Cao Thị Quỳnh', '2211301@hcmut.edu.vn', 'sinh_vien', 2, 'nam_2', 'active'),
('2211302', 'Đinh Văn Sơn', '2211302@hcmut.edu.vn', 'sinh_vien', 2, 'nam_2', 'active'),
('2111303', 'Hà Thị Tâm', '2111303@hcmut.edu.vn', 'sinh_vien', 2, 'nam_3', 'active'),
('2111304', 'Lâm Văn Uy', '2111304@hcmut.edu.vn', 'sinh_vien', 2, 'nam_3', 'active'),
('2011305', 'Mai Thị Vân', '2011305@hcmut.edu.vn', 'sinh_vien', 2, 'nam_4', 'active'),

-- Nghiên cứu sinh
('PHD001', 'TS. Trần Minh Đức', 'duc.tranminh@hcmut.edu.vn', 'nghien_cuu_sinh', 1, 'none', 'active'),
('PHD002', 'TS. Lê Thị Hương', 'huong.lethi@hcmut.edu.vn', 'nghien_cuu_sinh', 1, 'none', 'active'),
('PHD003', 'TS. Nguyễn Văn Kiên', 'kien.nguyenvan@hcmut.edu.vn', 'nghien_cuu_sinh', 2, 'none', 'active'),

-- Sinh viên sau đại học
('MS001', 'Hoàng Văn Minh', 'minh.hoangvan@hcmut.edu.vn', 'sinh_vien_sau_dh', 1, 'none', 'active'),
('MS002', 'Đỗ Thị Nga', 'nga.dothi@hcmut.edu.vn', 'sinh_vien_sau_dh', 1, 'none', 'active'),
('MS003', 'Vương Văn Phong', 'phong.vuongvan@hcmut.edu.vn', 'sinh_vien_sau_dh', 2, 'none', 'active'),

-- Giảng viên Khoa Khoa học máy tính
('GV001', 'PGS.TS Nguyễn Thị Thanh', 'thanh.nguyenthi@hcmut.edu.vn', 'giang_vien', 1, 'none', 'active'),
('GV002', 'TS. Trần Văn Tuấn', 'tuan.tranvan@hcmut.edu.vn', 'giang_vien', 1, 'none', 'active'),
('GV003', 'PGS.TS Lê Hoài An', 'an.lehoai@hcmut.edu.vn', 'giang_vien', 1, 'none', 'active'),
('GV004', 'TS. Phạm Thị Bích', 'bich.phamthi@hcmut.edu.vn', 'giang_vien', 1, 'none', 'active'),

-- Giảng viên Khoa Kỹ thuật máy tính
('GV006', 'PGS.TS Võ Thị Dung', 'dung.vothi@hcmut.edu.vn', 'giang_vien', 2, 'none', 'active'),
('GV007', 'TS. Đặng Văn Em', 'em.dangvan@hcmut.edu.vn', 'giang_vien', 2, 'none', 'active'),
('GV008', 'TS. Bùi Thị Phương', 'phuong.buithi@hcmut.edu.vn', 'giang_vien', 2, 'none', 'active');
