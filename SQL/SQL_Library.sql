USE hcmut_tutor;

DROP TABLE IF EXISTS `library_document`;

-- Tạo bảng library_document
CREATE TABLE library_document (
    DocID INT AUTO_INCREMENT PRIMARY KEY,
    Subject_name VARCHAR(100) NOT NULL,
    FileName VARCHAR(255) NOT NULL,  
    FileUrl VARCHAR(500) NOT NULL,    
    UploadedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert dữ liệu mẫu
INSERT INTO library_document (Subject_name, FileName, FileUrl)
VALUES 
('CTDL & GT', 'Slide_Week1.pdf', 'https://drive.google.com/drive/folders/1z-2A2IS9_maBw8Hl0YW4DqINan_N_bgc'),
('CTDL & GT', 'De_cuong.docx', 'https://drive.google.com/drive/folders/1HfCwGFwHHOakLbInBTxQrhmQ_lcBYni6'),
('Lập Trình C', 'Ly_thuyet_chuong1.pdf', 'https://drive.google.com/drive/folders/1tA4FiFgJR-slaNeMl9X49iLAS5OXKYM7'),
('Đại số tuyến tính', 'Tài liệu môn học', 'https://drive.google.com/drive/folders/11qzguogWdOv6LYGKoE_V0TIdbCZS3cbt'),
('Xác suất thống kê', 'Tài liệu môn học', 'https://drive.google.com/drive/folders/1me1w6xCLmHf0ihY2NVgLU0zLQimWsQVm'),
('Phương pháp tính', 'Tài liệu môn học', 'https://drive.google.com/drive/folders/1tf-T7tYcdUh8eitAbfNmeDErTwu6Qe6S'),
('Mô hình hóa', 'Tài liệu môn học', 'https://drive.google.com/drive/folders/1HnVQiQG963izS6I_SXlhEEgYTYBsvYls');
