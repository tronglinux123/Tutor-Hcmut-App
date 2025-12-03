import React, { useState, useRef, useEffect } from 'react';
import logoimg from '../image/logo.webp';
import avt from '../image/avatar.png';
import axios from 'axios';
import { NavLink } from 'react-router-dom';
import './Header.css';

const BACKEND_URL = 'http://localhost:4000';

function Header({ onToggleSidebar }) {
  const [userId, setUserId] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [isLogin, setIsLogin] = useState(false);

  const [open, setOpen] = useState(false);
  const [userSches, setUserSches] = useState([]);
  const [mymentors, setMymentor] = useState([]);
  const [myfeedbacks, setMyfeedbacks] = useState([]);
  const [user, setUser] = useState(null);
  const [mentor, setMentor] = useState(null);

  const [move, setMove] = useState(false);
  const [value, setValue] = useState('');
  const [selectedMentorId, setSelectedMentorId] = useState(null);
  const [activeTab, setActiveTab] = useState('inforuser');
  const [browseError, setBrowseError] = useState('');
  const [browseSuccess, setBrowseSuccess] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editUser, setEditUser] = useState(null);

  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(false);

  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  const todayStr = new Date().toISOString().slice(0, 10);

  const handleTabClick = (tabName) => setActiveTab(tabName);

  const outbutton = () => {
    setMove(false);
    setActiveTab('inforuser');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        (!buttonRef.current || !buttonRef.current.contains(event.target))
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const id = localStorage.getItem('id');
    const role = localStorage.getItem('userRole');

    if (id && role) {
      setUserId(id);
      setUserRole(role);
      setIsLogin(true);
    } else {
      setIsLogin(false);
      setUserId(null);
      setUserRole(null);
    }
  }, []);

  useEffect(() => {
    if (!userId || !userRole) return;
    loadInfo(userId, userRole);
  }, [userId, userRole]);

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('emailCurrent');
    localStorage.removeItem('nameCurrent');
    localStorage.removeItem('id');
    setIsLogin(false);
    setUserRole(null);
    setUserId(null);
    window.location.reload();
  };

  const createSessionString = (begin, end) => {
    let sessionArray = new Array(17).fill('- ');
    for (let i = begin; i <= end; i++) {
      const sessionNumber = String(i);
      sessionArray[i - 1] = sessionNumber;
    }
    return sessionArray.join('');
  };

  const normalizeDay = (day) => {
    if (!day) return '';
    const dayMap = {
      'Thu Hai': 'Thứ Hai',
      'Thu Ba': 'Thứ Ba',
      'Thu Tu': 'Thứ Tư',
      'Thu Nam': 'Thứ Năm',
      'Thu Sau': 'Thứ Sáu',
      'Thu Bay': 'Thứ Bảy',
      CN: 'CN'
    };
    const normalizedKey = day.trim();
    return dayMap[normalizedKey] || day;
  };

  const normalizeStudyyears = (day) => {
    if (!day) return '';
    const dayMap = {
      nam_2: 'Năm 2',
      nam_3: 'Năm 3',
      nam_4: 'Năm 4',
      none: 'None'
    };
    const normalizedKey = day.trim();
    return dayMap[normalizedKey] || day;
  };

  const normalizeJob = (day) => {
    if (!day) return '';
    const dayMap = {
      nghien_cuu_sinh: 'Nghiên cứu sinh',
      sinh_vien: 'Sinh viên',
      sinh_vien_sau_dh: 'Sinh viên sau đại học',
      giang_vien: 'Giảng viên'
    };
    const normalizedKey = day.trim();
    return dayMap[normalizedKey] || day;
  };

  const normalizeFaculty = (day) => {
    if (!day) return '';
    const dayMap = {
      '1': 'Khoa học máy tính',
      '2': 'Kỹ thuật máy tính'
    };
    const normalizedKey = String(day).trim();
    return dayMap[normalizedKey] || day;
  };

  const handleselectMenteeSche = async (UserID) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/selectMenteeSche`, {
        menteeID: UserID
      });
      const rawData = response.data.user || [];
      const data = rawData.map((apply) => ({
        ...apply,
        day: normalizeDay(apply.day)
      }));
      setUserSches(data);
    } catch (error) {
      console.log('err selectMenteeSche', error);
    }
  };

  const handleselectForMentor = async (UserID) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/selectForMentor`, {
        mentorID: UserID
      });
      let rawData = response.data.user;
      if (Array.isArray(rawData)) rawData = rawData[0];
      const data = rawData
        ? {
            ...rawData,
            sinh_vien_nam: normalizeStudyyears(rawData.sinh_vien_nam),
            job: normalizeJob(rawData.job),
            FacultyID: normalizeFaculty(rawData.FacultyID)
          }
        : null;
      setMentor(data);
    } catch (error) {
      console.log('err selectForMentor', error);
    }
  };

  const handleselectMentorSche = async (UserID) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/selectMentorSche`, {
        mentorID: UserID
      });
      const rawData = response.data.user || [];
      const data = rawData.map((apply) => ({
        ...apply,
        day: normalizeDay(apply.day)
      }));
      setUserSches(data);
    } catch (error) {
      console.log('err selectMentorSche', error);
    }
  };

  const handleselectForUser = async (UserID) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/selectForUser`, {
        UserID: UserID
      });
      let rawData = response.data.user;
      if (Array.isArray(rawData)) rawData = rawData[0];

      if (!rawData) {
        console.log('Không tìm thấy user từ API');
        setUser(null);
        setEditUser(null);
        return;
      }

      setUser(rawData);
      setEditUser({
        ...rawData,
        DateOfBirth: rawData.DateOfBirth
          ? rawData.DateOfBirth.slice(0, 10)
          : ''
      });
      setIsEditingProfile(false);
    } catch (error) {
      console.log('err selectForUser', error);
    }
  };

  const handleMyMentor = async (UserID) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/MyMentor`, {
        menteeID: UserID
      });
      setMymentor(response.data.user || []);
    } catch (error) {
      console.log('error MyMentor: ', error);
    }
  };

  const handleSeeInfo = async (apply) => {
    setValue('');
    if (selectedMentorId === apply.mentorID) {
      setSelectedMentorId(null);
    } else {
      await handleSelectMyMentor(apply);
      setSelectedMentorId(apply.mentorID);
    }
  };

  const handleSelectMyMentor = async (apply) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/SelectMyMentor`, {
        mentorID: apply.mentorID,
        menteeID: userId
      });
      setValue(response.data.user?.Context || '');
    } catch (error) {
      console.log('error SelectMyMentor: ', error);
    }
  };

  const handleChange = (e) => setValue(e.target.value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBrowseError('');
    setBrowseSuccess('');
    try {
      const response = await axios.post(`${BACKEND_URL}/api/upsertFeedback`, {
        mentorID: selectedMentorId,
        menteeID: userId,
        Context: value
      });
      setBrowseSuccess(response.data.message);
    } catch (error) {
      console.log('err upsertFeedback', error);
      setBrowseError(
        error.response?.data?.message || 'Lỗi hệ thống khi cập nhật trạng thái'
      );
    }
  };

  const handleOut = async (e) => {
    e.preventDefault();
    setBrowseError('');
    setBrowseSuccess('');
    try {
      const response = await axios.post(`${BACKEND_URL}/api/deleteFeedback`, {
        mentorID: selectedMentorId,
        menteeID: userId
      });
      setBrowseSuccess(response.data.message);
      setValue('');
    } catch (error) {
      console.log('err deleteFeedback', error);
      setBrowseError(
        error.response?.data?.message || 'Lỗi hệ thống khi cập nhật trạng thái'
      );
    }
  };

  const handleGetAllFeedbackForMentor = async () => {
    try {
      const response = await axios.post(
        `${BACKEND_URL}/api/getAllFeedbackForMentor`,
        {
          mentorID: userId
        }
      );
      setMyfeedbacks(response.data.user || []);
    } catch (error) {
      console.log('error getAllFeedbackForMentor: ', error);
    }
  };

  const formatFeedbackDate = (isoDateString) => {
    const date = new Date(isoDateString);
    const formattedDate = date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    const formattedTime = date.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    return `${formattedDate} lúc ${formattedTime}`;
  };

  const loadInfo = async (id, role) => {
    try {
      if (role === 'mentee') {
        await Promise.all([
          handleselectForUser(id),
          handleselectMenteeSche(id),
          handleMyMentor(id)
        ]);
      } else if (role === 'mentor') {
        await Promise.all([
          handleselectForUser(id),
          handleselectForMentor(id),
          handleselectMentorSche(id),
          handleGetAllFeedbackForMentor()
        ]);
      } else if (role === 'admin') {
        await handleselectForUser(id);
      }
    } catch (error) {
      console.log('err loadInfo', error);
    }
  };

  const validateProfile = () => {
    if (!editUser) return 'Không có dữ liệu để lưu.';

    // kiểm tra số điện thoại
    const rawPhone = (editUser.Phone || '').trim();
    if (rawPhone) {
      const digitsOnly = rawPhone.replace(/\D/g, '');
      if (digitsOnly.length !== rawPhone.length) {
        return 'Số điện thoại chỉ được phép chứa chữ số.';
      }
      if (digitsOnly.length < 10 || digitsOnly.length > 11) {
        return 'Số điện thoại phải có 10–11 chữ số.';
      }
    }

    const dobStr = editUser.DateOfBirth;
    if (dobStr) {
      const dob = new Date(dobStr);
      if (Number.isNaN(dob.getTime())) {
        return 'Ngày sinh không hợp lệ.';
      }
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (dob > today) {
        return 'Ngày sinh không được lớn hơn ngày hiện tại.';
      }
      const age = today.getFullYear() - dob.getFullYear();
      if (dob.getFullYear() < 1900){
        return 'Năm sinh phải từ 1900 trở lại đây.';
      }
      if (age < 18){
        return 'Người dùng phải từ 18 tuổi trở lên.';
      }
    }

    return null; // hợp lệ
  };

  const handleSaveProfile = async () => {
    if (!editUser) return;
    setBrowseError('');
    setBrowseSuccess('');

    // kiểm tra hợp lệ trước
    const validationMessage = validateProfile();
    if (validationMessage) {
      setBrowseError(validationMessage);
      return;
    }

    // chuẩn hóa dữ liệu gửi lên
    const payload = {
      UserID: editUser.UserID,
      FullName: editUser.FullName?.trim() || null,
      Phone: editUser.Phone?.trim() || null,
      Gender: editUser.Gender || null,
      DateOfBirth: editUser.DateOfBirth || null
    };

    try {
      const res = await axios.post(`${BACKEND_URL}/api/updateUserProfile`, payload);

      const updatedUser = res.data.user;
      let normalized = updatedUser;
      if (Array.isArray(updatedUser)) normalized = updatedUser[0];

      setUser(normalized);
      setEditUser({
        ...normalized,
        DateOfBirth: normalized.DateOfBirth
          ? normalized.DateOfBirth.slice(0, 10)
          : ''
      });
      setIsEditingProfile(false);
      setBrowseSuccess(res.data.message || 'Cập nhật thông tin thành công.');
    } catch (error) {
      console.log('err front update profile', error);
      console.log('response error:', error.response?.data);
      setBrowseError(
        error.response?.data?.message || 'Cập nhật thông tin thất bại.'
      );
    }
  };

  const handleCancelEditProfile = () => {
    if (user) {
      setEditUser({
        ...user,
        DateOfBirth: user.DateOfBirth ? user.DateOfBirth.slice(0, 10) : ''
      });
    }
    setIsEditingProfile(false);
  };

  // ✅ HÀM THÊM MỚI: XÓA TÀI KHOẢN
  const handleDeleteAccount = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn xoá tài khoản?')) return;

    setBrowseError('');
    setBrowseSuccess('');

    try {
      await axios.post(`${BACKEND_URL}/api/deleteUserProfile`, {
        UserID: userId
      });

      setBrowseSuccess('Đã xoá tài khoản của bạn.');

      localStorage.removeItem('userRole');
      localStorage.removeItem('emailCurrent');
      localStorage.removeItem('nameCurrent');
      localStorage.removeItem('id');

      setIsLogin(false);
      setUserRole(null);
      setUserId(null);

      setTimeout(() => {
        window.location.href = '/login';
      }, 800);
    } catch (error) {
      console.log('err delete profile', error);
      console.log('response error:', error.response?.data);
      setBrowseError(
        error.response?.data?.message || 'Xoá tài khoản thất bại.'
      );
    }
  };

  const Seeinfo = () => {
    setMove(true);
    setOpen(false);
  };

  useEffect(() => {
    if (browseError || browseSuccess) {
      setVisible(true);
      setHidden(false);

      const timer1 = setTimeout(() => setHidden(true), 2500);
      const timer2 = setTimeout(() => setVisible(false), 3000);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [browseError, browseSuccess]);

  return (
    <>
      {visible && (
        <div className={`message-box ${hidden ? 'hidden' : ''}`}>
          {browseSuccess && (
            <p style={{ color: 'green', fontWeight: 'bold' }}>{browseSuccess}</p>
          )}
          {browseError && (
            <p style={{ color: 'red', fontWeight: 'bold' }}>{browseError}</p>
          )}
        </div>
      )}

      <header className="header">
        <div className="block1">
          <div
            className="menu"
            onClick={onToggleSidebar}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                onToggleSidebar && onToggleSidebar();
              }
            }}
          >
            <div className="sen"></div>
            <div className="sen"></div>
            <div className="sen"></div>
          </div>
          <div className="logo">
            <NavLink to="/">
              <img src={logoimg} alt="logobk" className="logo_Bk" />
            </NavLink>
            <h1 className="tutor">TUTOR</h1>
          </div>
        </div>

        <div className="block2">
          <div className="auth-section">
            {isLogin ? (
              <div className="avt-container">
                <button
                  className="avt"
                  ref={buttonRef}
                  onClick={() => setOpen(!open)}
                >
                  <img src={avt} alt="" className="avtimg" />
                </button>
                {open && (
                  <ul ref={menuRef} className="menuavt">
                    <li onClick={Seeinfo}>Thông tin cá nhân</li>
                    <li onClick={handleLogout}>Đăng xuất</li>
                  </ul>
                )}
              </div>
            ) : (
              <NavLink to="/login">
                <button className="DN">
                  <h1 className="letterDN">Đăng Nhập</h1>
                </button>
              </NavLink>
            )}
          </div>
        </div>
      </header>

      {move && (
        <div className="overlay-backdrop">
          <div className={`inforgay ${move ? 'move' : ''}`}>
            <div className="twobutton">
              <button
                className={`inforuser ${
                  activeTab === 'inforuser' ? 'active-tab' : ''
                }`}
                onClick={() => handleTabClick('inforuser')}
              >
                Thông tin người dùng
              </button>

              {(userRole === 'mentee' || userRole === 'mentor') && (
                <button
                  className={`tkbuser ${
                    activeTab === 'tkbuser' ? 'active-tab' : ''
                  }`}
                  onClick={() => handleTabClick('tkbuser')}
                >
                  Thời khóa biểu
                </button>
              )}

              {userRole === 'mentee' && (
                <button
                  className={`feedback ${
                    activeTab === 'feedback' ? 'active-tab' : ''
                  }`}
                  onClick={() => handleTabClick('feedback')}
                >
                  Feedback Mentor
                </button>
              )}

              {userRole === 'mentor' && (
                <button
                  className={`feedbackme ${
                    activeTab === 'feedbackme' ? 'active-tab' : ''
                  }`}
                  onClick={() => handleTabClick('feedbackme')}
                >
                  My Feedback
                </button>
              )}

              {move && (
                <button
                  onClick={outbutton}
                  className="buttoninthemout"
                  type="button"
                >
                  <strong>Thoát</strong>
                </button>
              )}
            </div>

            {/* TAB THÔNG TIN USER */}
            <div
              className={`tabuser ${
                activeTab === 'inforuser' ? 'active-tab' : ''
              }`}
            >
              <h2 className="info-title">Thông tin người dùng</h2>
              <div className="info-container">
                <div className="profile">
                  <img src={avt} alt="" className="avata" />
                </div>

                <div className="info-column left">
                  <p>
                    <strong>ID: </strong>
                    {user?.UserID}
                  </p>

                  {!isEditingProfile ? (
                    <>
                      <p>
                        <strong>Họ và tên: </strong>
                        {user?.FullName}
                      </p>
                      <p>
                        <strong>Vai trò: </strong>
                        {user?.Role}
                      </p>
                      <p>
                        <strong>Email: </strong>
                        {user?.Email}
                      </p>
                      <p>
                        <strong>SDT: </strong>
                        {user?.Phone}
                      </p>
                      <p>
                        <strong>Giới tính: </strong>
                        {user?.Gender}
                      </p>
                      <p>
                        <strong>Ngày sinh: </strong>
                        {user?.DateOfBirth
                          ? user.DateOfBirth.slice(0, 10)
                          : ''}
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        <strong>Họ và tên: </strong>
                        <input
                          type="text"
                          value={editUser?.FullName || ''}
                          onChange={(e) =>
                            setEditUser((prev) => ({
                              ...prev,
                              FullName: e.target.value
                            }))
                          }
                        />
                      </p>
                      <p>
                        <strong>Vai trò: </strong>
                        {user?.Role}
                      </p>
                      <p>
                        <strong>Email: </strong>
                        <input
                          type="email"
                          value={editUser?.Email || ''}
                          disabled
                          onChange={() => {}}
                        />
                      </p>
                      <p>
                        <strong>SDT: </strong>
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={11}
                          pattern="\d{10,11}"
                          value={editUser?.Phone || ''}
                          onChange={(e) =>
                            setEditUser((prev) => ({
                              ...prev,
                              Phone: e.target.value
                            }))
                          }
                        />
                      </p>
                      <p>
                        <strong>Giới tính: </strong>
                        <select
                          value={editUser?.Gender || ''}
                          onChange={(e) =>
                            setEditUser((prev) => ({
                              ...prev,
                              Gender: e.target.value
                            }))
                          }
                        >
                          <option value="">--Chọn--</option>
                          <option value="M">Nam</option>
                          <option value="F">Nữ</option>
                        </select>
                      </p>
                      <p>
                        <strong>Ngày sinh: </strong>
                        <input
                          type="date"
                          max={todayStr}
                          value={editUser?.DateOfBirth || ''}
                          onChange={(e) =>
                            setEditUser((prev) => ({
                              ...prev,
                              DateOfBirth: e.target.value
                            }))
                          }
                        />
                      </p>
                    </>
                  )}

                  <div className="profile-buttons">
                    {!isEditingProfile ? (
                      <>
                        <button
                          type="button"
                          onClick={() => user && setIsEditingProfile(true)}
                        >
                          Chỉnh sửa
                        </button>
                        <button
                          type="button"
                          onClick={handleDeleteAccount}
                          style={{ marginLeft: '8px' }}
                        >
                          Xóa tài khoản
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="button" onClick={handleSaveProfile}>
                          Lưu
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelEditProfile}
                          style={{ marginLeft: '8px' }}
                        >
                          Hủy
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {user?.Role === 'mentor' && mentor && (
                  <div className="info-column right">
                    <p>
                      <strong>Khoa: </strong>
                      {mentor.FacultyID}
                    </p>
                    <p>
                      <strong>Chức danh: </strong>
                      {mentor.job}
                    </p>
                    <p>
                      <strong>Gpa: </strong>
                      {mentor.GPA}
                    </p>
                    <p>
                      <strong>Sinh viên năm: </strong>
                      {mentor.sinh_vien_nam}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* TAB MY FEEDBACK (MENTOR) */}
            <div
              className={`tabfeedbackme ${
                activeTab === 'feedbackme' ? 'active-tab' : ''
              }`}
            >
              {myfeedbacks.map((myfeedback) => (
                <React.Fragment key={myfeedback.FeedbackTutorID}>
                  <div className="boxfeedbackmentor">
                    <div className="header-date">
                      <p>{formatFeedbackDate(myfeedback.Date)}</p>
                    </div>
                    <p>{myfeedback.Context}</p>
                  </div>
                </React.Fragment>
              ))}
            </div>

            {/* TAB TKB */}
            <div
              className={`tabtkb ${
                activeTab === 'tkbuser' ? 'active-tab' : ''
              }`}
            >
              <div className="boxtkbuser">
                <div className="monhocuser">
                  <strong>Môn học</strong>
                </div>
                <div className="ngayuser">
                  <strong>Thứ</strong>
                </div>
                <div className="tiethocuser">
                  <strong>Tiết</strong>
                </div>
                <div className="diadiemuser">
                  <strong>Địa điểm</strong>
                </div>
                <div className="tuanhocuser">
                  <strong>Tuần học</strong>
                </div>
              </div>

              {userSches.map((userSche) => (
                <div className="boxtkbusers" key={userSche.pairID}>
                  <div className="monhocusers">
                    <p>{userSche.Subject_name}</p>
                  </div>
                  <div className="ngayusers">
                    <p>{userSche.day}</p>
                  </div>
                  <div className="tiethocusers">
                    <p>
                      {createSessionString(
                        userSche.begin_session,
                        userSche.end_session
                      )}
                    </p>
                  </div>
                  <div className="diadiemusers">
                    <p>{userSche.location}</p>
                  </div>
                  <div className="tuanhocusers">
                    <p>123 - - - -</p>
                  </div>
                </div>
              ))}
            </div>

            {/* TAB FEEDBACK MENTOR (MENTEE) */}
            <div
              className={`tabfeedback ${
                activeTab === 'feedback' ? 'active-tab' : ''
              }`}
            >
              <div className="boxtkbusersa">
                <div className="idcuamentor">
                  <strong>MentorID</strong>
                </div>
                <div className="tencuamentor">
                  <strong>Họ tên Mentor</strong>
                </div>
              </div>

              {mymentors.map((mymentor) => (
                <React.Fragment key={mymentor.mentorID}>
                  <div
                    onClick={() => handleSeeInfo(mymentor)}
                    className="boxtkbuserss"
                  >
                    <div className="idcuamentors">
                      <p>{mymentor.mentorID}</p>
                    </div>
                    <div className="tencuamentors">
                      <p>{mymentor.FullName}</p>
                    </div>
                  </div>

                  {selectedMentorId === mymentor.mentorID && (
                    <form
                      className="feedbackmentordifen"
                      onSubmit={handleSubmit}
                    >
                      <textarea
                        value={value}
                        onChange={handleChange}
                        className="hinttt"
                        rows={3}
                      ></textarea>
                      <div className="buttoninoutline">
                        <button
                          type="button"
                          className="outoutline"
                          onClick={handleOut}
                        >
                          <strong>Xóa</strong>
                        </button>
                        <button type="submit" className="submitoutline">
                          <strong>Lưu</strong>
                        </button>
                      </div>
                    </form>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Header;
