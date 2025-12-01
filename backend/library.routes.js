// backend/library.routes.js
const express = require('express');
const router = express.Router();
const pool = require('./db');

/**
 * GET /api/library
 *  - nếu có ?subject=... thì filter theo môn
 *  - nếu không thì trả về tất cả
 */
router.get('/', async (req, res) => {
  const { subject } = req.query;

  try {
    let rows;
    if (subject) {
      [rows] = await pool.query(
        `SELECT DocID, Subject_name, FileName, FileUrl, UploadedAt
         FROM library_document
         WHERE Subject_name = ?
         ORDER BY UploadedAt DESC`,
        [subject]
      );
    } else {
      [rows] = await pool.query(
        `SELECT DocID, Subject_name, FileName, FileUrl, UploadedAt
         FROM library_document
         ORDER BY UploadedAt DESC`
      );
    }

    res.json({ files: rows });
  } catch (err) {
    console.error('LIBRARY ERROR:', err);
    res.status(500).json({ message: 'Không tải được danh sách tài liệu' });
  }
});

module.exports = router;
