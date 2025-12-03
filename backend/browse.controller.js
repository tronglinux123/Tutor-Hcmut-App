const pool = require('./db');
const VALID_STATUSES = ['all', 'waiting', 'accepted', 'denied'];

exports.browse = async (req, res) => {
    try {
        const { status } = req.body;
        
        if (!VALID_STATUSES.includes(status)) {
             return res.status(400).json({ message: 'Trạng thái không hợp lệ.' });
        }

        let query = 'SELECT * FROM tutor_application';
        const params = [];

        if (status !== 'all') {
            query += ' WHERE status = ?';
            params.push(status);
        }
        const [rows] = await pool.execute(query, params);
        if (rows.length === 0) {
            return res.status(200).json({ 
                message: 'Không tìm thấy đơn ứng tuyển nào.', 
                user: [] 
            });
        }
        return res.status(200).json({ 
            user: rows,
            message: 'Tải đơn ứng tuyển thành công.'
        });

    } catch(err) {
        console.error("Lỗi hệ thống Server:", err);
        return res.status(500).json({ message: "Lỗi hệ thống Server."});
    }
};

exports.browseSetting = async (req,res) => {
    try {
        const { applicationId, status } = req.body;
        const [rows] = await pool.execute(
            'UPDATE tutor_application SET status = ? WHERE applicationID = ?',
            [status, applicationId]
        )
        if (rows.affectedRows === 0) {
            return res.status(404).json({ message: `Không tìm thấy đơn ứng tuyển với ID: ${applicationId}` });
        }
 
       return res.status(200).json({
            message: `Cập nhật trạng thái ID ${applicationId} thành công thành '${status}'`,
        })
    } catch (error) {
        return res.status(500).json({ message: "Lỗi hệ thống Server." });
    }   
};

// exports.browseclass = async (req, res) => {
//     try {
//         const { status } = req.body;
//         // console.log(status);
//         let query = `SELECT
//                         e.*,
//                         u.FullName,
//                         tp.mentee_current_count,  
//                         tp.mentee_target,
//                         tp.Subject_name,
//                         tp.day,
//                         tp.location,
//                         tp.begin_session,
//                         tp.end_session
//                     FROM
//                         enrollment e
//                     JOIN
//                         user u ON e.UserID = u.UserID
//                     JOIN
//                         tutor_pair tp ON e.pairID = tp.pairID`;
//         const params = [];

//         if (status && status !== 'all') {
//             query += ' WHERE e.status = ?';
//             params.push(status);
//         }

//         const [rows] = await pool.execute(query, params);

//         if (rows.length === 0) {
//             return res.status(200).json({ 
//                 message: 'Không tìm thấy đơn nào.', 
//                 user: [] 
//             });
//         }
//         console.log(rows)
//         return res.status(200).json({ 
//             user: rows,
//             // message: 'Tải đơn thành công.'
//         });

//     } catch (err) {
//         console.error('err backend', err);
//         return res.status(500).json({ message: "Lỗi hệ thống Server."});
//     }
// }

exports.browseclass = async (req, res) => {
    try {
        const status = req.body.status || 'all'; 

        const SQL_CALL = 'CALL sp_browse_enrollment_classes(?)';
        const [rows] = await pool.execute(SQL_CALL, [status]);

        const enrollments = rows[0];

        if (!enrollments || enrollments.length === 0) {
            return res.status(200).json({ 
                message: 'Không tìm thấy đơn nào.', 
                user: [] 
            });
        }
        console.log(enrollments)
        return res.status(200).json({ 
            user: enrollments,
            // message: 'Tải đơn thành công.'
        });

    } catch (err) {
        console.error('err backend', err);
        return res.status(500).json({ message: "Lỗi hệ thống Server."});
    }
};

exports.subjectapply = async (req, res) => {
    try {
        const { menteeID, pairID, confirmation_code } = req.body;

        const CALL_SQL = 'CALL sp_apply_subject(?, ?, ?)';
        const [result] = await pool.execute(CALL_SQL, [menteeID, pairID, confirmation_code]);

        const response = result[0][0];

        if (response.error_code) {
            return res.status(400).json({
                message: response.message,
                type: response.error_code
            });
        }

        return res.status(200).json({
            message: response.message,
            enrollmentID: response.enrollmentID
        });
    } catch (error) {
        console.error('err backend subjectapply', error);
        if (error.code === 'ER_SIGNAL_EXCEPTION') {
            return res.status(400).json({ 
                message: error.sqlMessage || 'Lỗi ràng buộc dữ liệu.',
                type: 'TRIGGER_VIOLATION'
            });
        }
        return res.status(500).json({ message: "Lỗi hệ thống Server." });
    }
};

exports.selectuser = async (req,res) => {
    try {
        const { status } = req.body;
        console.log(status)
        // if (!VALID_STATUSES.includes(status)) {
        //      return res.status(400).json({ message: 'Trạng thái không hợp lệ.' });
        // }

        let query = "SELECT * FROM user WHERE Role != 'admin'";
        const params = [];

        if (status !== 'all') {
            query += ' AND Role = ?';
            params.push(status);
        }
        const [rows] = await pool.execute(query, params);
        if (rows.length === 0) {
            return res.status(200).json({ 
                message: 'Không tìm thấy đơn ứng tuyển nào.', 
                user: [] 
            });
        }
        return res.status(200).json({ 
            user: rows,
            message: 'Tải đơn ứng tuyển thành công.'
        });

    } catch(err) {
        console.error("Lỗi hệ thống Server:", err);
        return res.status(500).json({ message: "Lỗi hệ thống Server."});
    }
};

exports.selectMenteeSche = async (req,res) => {
    try {
        const { menteeID } = req.body;

        const query = `SELECT
                            tp.pairID,
                            tp.Subject_name,
                            tp.day,
                            tp.location,
                            tp.begin_session,
                            tp.end_session
                        FROM
                            user u
                        JOIN
                            tutor_pair tp ON u.UserID = tp.menteeID
                        WHERE
                            u.UserID = ?;`
        const [rows] = await pool.execute(query, [menteeID]);
        if (rows.length === 0) {
            return res.status(200).json({ 
                message: 'Không tìm thấy selectMenteeSche.', 
                user: [] 
            });
        }
        return res.status(200).json({ 
            user: rows
        });

    } catch(err) {
        console.error("Lỗi hệ thống Server:", err);
        return res.status(500).json({ message: "Lỗi hệ thống Server."});
    }
};

exports.selectForUser = async (req,res) => {
    try {
        const { UserID } = req.body;
        console.log(UserID)
        // if (!VALID_STATUSES.includes(status)) {
        //      return res.status(400).json({ message: 'Trạng thái không hợp lệ.' });
        // }

        const query = `SELECT * FROM user WHERE UserID = ?;`
        const [rows] = await pool.execute(query, [UserID]);
        return res.status(200).json({ 
            user: rows[0]
        });

    } catch(err) {
        console.error("Lỗi hệ thống Server:", err);
        return res.status(500).json({ message: "Lỗi hệ thống Server."});
    }
};

exports.updateUserProfile = async (req, res) => {
    try {
        const { UserID, FullName, Phone, Gender, DateOfBirth } = req.body;

        if (!UserID) {
            return res.status(400).json({ message: 'Thiếu UserID.' });
        }

        const query = `
            UPDATE user
            SET FullName = ?, Phone = ?, Gender = ?, DateOfBirth = ?
            WHERE UserID = ?
        `;

        const [result] = await pool.execute(query, [
            FullName || null,
            Phone || null,
            Gender || null,
            DateOfBirth || null,
            UserID
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Không tìm thấy user để cập nhật.' });
        }

        const [rows] = await pool.execute(
            'SELECT * FROM user WHERE UserID = ?',
            [UserID]
        );

        return res.status(200).json({
            message: 'Cập nhật thông tin cá nhân thành công.',
            user: rows[0]
        });
    } catch (err) {
        console.error('updateUserProfile error:', err);
        return res.status(500).json({ message: 'Lỗi hệ thống Server.' });
    }
};

exports.deleteUserProfile = async (req, res) => {
    try {
        const { UserID } = req.body;

        if (!UserID) {
            return res.status(400).json({ message: 'Thiếu UserID.' });
        }

        const [result] = await pool.execute(
            'DELETE FROM user WHERE UserID = ?',
            [UserID]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Không tìm thấy user để xoá.' });
        }

        return res.status(200).json({ message: 'Đã xoá tài khoản của bạn.' });
    } catch (err) {
        console.error('deleteUserProfile error:', err);
        return res.status(500).json({ message: 'Lỗi hệ thống Server.' });
    }
};

exports.selectForMentor = async (req,res) => {
    try {
        const { mentorID } = req.body;
        console.log(mentorID)
        // if (!VALID_STATUSES.includes(status)) {
        //      return res.status(400).json({ message: 'Trạng thái không hợp lệ.' });
        // }

        const query = `SELECT * FROM mentor WHERE mentorID = ?;`
        const [rows] = await pool.execute(query, [mentorID]);
        return res.status(200).json({ 
            user: rows[0]
        });

    } catch(err) {
        console.error("Lỗi hệ thống Server:", err);
        return res.status(500).json({ message: "Lỗi hệ thống Server."});
    }
};

exports.selectMentorSche = async (req,res) => {
    try {
        const { mentorID } = req.body;
        console.log(mentorID)
        // if (!VALID_STATUSES.includes(status)) {
        //      return res.status(400).json({ message: 'Trạng thái không hợp lệ.' });
        // }

        const query = `SELECT
                            tp.pairID,
                            tp.Subject_name,
                            tp.day,
                            tp.location,
                            tp.begin_session,
                            tp.end_session
                        FROM
                            user u
                        JOIN
                            tutor_pair tp ON u.UserID = tp.mentorID
                        WHERE
                            u.UserID = ?;`
        const [rows] = await pool.execute(query, [mentorID]);
        if (rows.length === 0) {
            return res.status(200).json({ 
                message: 'Không tìm thấy selectMentorSche.', 
                user: [] 
            });
        }
        return res.status(200).json({ 
            user: rows
        });

    } catch(err) {
        console.error("Lỗi hệ thống Server:", err);
        return res.status(500).json({ message: "Lỗi hệ thống Server."});
    }
}
