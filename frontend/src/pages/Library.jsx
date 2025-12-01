import { useEffect, useState } from 'react';
import axios from 'axios';
import './Library.css';

const BACKEND_URL = 'http://localhost:5000';

function Library() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${BACKEND_URL}/api/library`, {
          params: subjectFilter ? { subject: subjectFilter } : {}
        });
        setFiles(res.data.files || []);
      } catch (err) {
        console.error('Error fetching library:', err);
        setError('Không tải được danh sách tài liệu');
      } finally {
        setLoading(false);
      }
    };

    fetchFiles();
  }, [subjectFilter]);

  return (
    <div className="library">
      <div className="library-header">
        <h1 className="library-title">Thư viện tài liệu</h1>

        {/* ô filter môn (optional) */}
        <input
          className="library-filter"
          placeholder="Lọc theo tên môn (ví dụ: CTDL & GT)"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
        />
      </div>

      {loading && <p>Đang tải...</p>}
      {error && <p className="library-error">{error}</p>}

      {!loading && !error && files.length === 0 && (
        <p className="library-empty">Chưa có tài liệu nào.</p>
      )}

      <div className="library-grid">
        {files.map((f) => (
          <div key={f.DocID} className="library-item">
            <div className="library-file-icon">📄</div>
            <div className="library-file-info">
              <div className="library-file-name">{f.FileName}</div>
              <div className="library-file-subject">
                Môn: <strong>{f.Subject_name}</strong>
              </div>
              {f.UploadedAt && (
                <div className="library-file-time">
                  Cập nhật: {new Date(f.UploadedAt).toLocaleString('vi-VN')}
                </div>
              )}
            </div>
            <a
              href={f.FileUrl}
              className="library-download"
              target="_blank"
              rel="noopener noreferrer"
            >
              Tải xuống
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Library;
