import React, { useState, useEffect } from 'react';
import {
  SearchOutlined,
  EyeOutlined,
  UserOutlined,
  LeftOutlined,
  RightOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { message, Button, Modal } from 'antd';
import { motion } from 'framer-motion';
import api from '../../services/api';
import CreateUserModal from '../../components/common/CreateUserModal';
import UpdateUserModal from '../../components/common/UpdateUserModal';
import '../admin/AdminPages.css'; // Reusing the clean CSS

/**
 * StaffUsers - Trang quản lý người dùng dành cho Staff.
 * Nhân viên lễ tân chỉ có thể xem, tạo mới và cập nhật người dùng có role là USER.
 */
const StaffUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const pageSize = 8;

  const currentRole = 'STAFF'; // Always STAFF here

  // Avatar colors rotation
  const avatarColors = ['avatar-blue', 'avatar-green', 'avatar-purple', 'avatar-orange', 'avatar-lime'];

  // ==================== FETCH USERS ====================
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users');
      if (response.code === 0) {
        // Staff chỉ thấy được role USER (hoạt động ngầm lọc nếu Backend trả dư)
        const onlyUsers = (response.result || []).filter(u => getUserRole(u) === 'USER');
        setUsers(onlyUsers);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  // ==================== VIEW DETAIL ====================
  const handleViewDetail = async (userId) => {
    try {
      const response = await api.get(`/users/${userId}`);
      if (response.code === 0) {
        setSelectedUser(response.result);
        setShowDetailModal(true);
      }
    } catch (error) {
      console.error('Error fetching user detail:', error);
    }
  };

  // ==================== EDIT USER ====================
  const handleEditUser = async (userId) => {
    try {
      const response = await api.get(`/users/${userId}`);
      if (response.code === 0) {
        setSelectedUser(response.result);
        setShowUpdateModal(true);
      }
    } catch (error) {
      console.error('Error fetching user for edit:', error);
    }
  };

  // ==================== DELETE USER ====================
  const handleDeleteUser = (userId, username) => {
    Modal.confirm({
      title: 'Xác nhận xóa',
      content: `Bạn có chắc muốn xóa người dùng "${username}"?`,
      okText: 'Xóa',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await api.delete(`/users/${userId}`);
          message.success(`Đã xóa người dùng ${username}`);
          fetchUsers();
        } catch (error) {
          message.error('Bạn không có quyền thực hiện');
        }
      },
    });
  };

  // ==================== FILTERING & PAGINATION ====================
  const filteredUsers = users.filter((user) => {
    return !searchTerm ||
      (user.username && user.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.firstName && user.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.lastName && user.lastName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.phoneNumber && user.phoneNumber.includes(searchTerm)) ||
      (user.phone && user.phone.includes(searchTerm));
  });

  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Reset page khi filter thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // ==================== GET ROLE ==================== 
  const getUserRole = (user) => {
    const roles = user.roles?.map((r) => (typeof r === 'string' ? r : r.name)) || [];
    if (roles.includes('ADMIN')) return 'ADMIN';
    if (roles.includes('STAFF')) return 'STAFF';
    return 'USER';
  };

  const getRoleClass = (role) => {
    if (role === 'ADMIN') return 'admin';
    if (role === 'STAFF') return 'staff';
    return 'user';
  };

  // ==================== RENDER ====================
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Page Header */}
      <div className="admin-page-header">
        <div className="admin-page-header-left">
          <h2>Quản lý khách hàng</h2>
          <p>Tìm kiếm, tạo mới và cập nhật thông tin khách hàng ({filteredUsers.length} khách)</p>
        </div>
        <div className="admin-page-header-right">
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={() => setShowCreateModal(true)}
            size="large"
            style={{ borderRadius: 6, backgroundColor: '#00b96b' }}
          >
            Tạo khách hàng
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="admin-filter-bar">
        <div className="admin-filter-search">
          <SearchOutlined className="filter-search-icon" />
          <input
            type="text"
            placeholder="Tìm theo tên, email, sđt..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {/* Không cần comboBox vì staff chỉ quản lý USER */}
      </div>

      {/* Data Table */}
      <div className="admin-data-card">
        {loading ? (
          <div className="admin-loading">
            <div className="loading-spinner" />
          </div>
        ) : paginatedUsers.length === 0 ? (
          <div className="admin-empty-state">
            <div className="empty-icon"><UserOutlined /></div>
            <h4>Không tìm thấy khách hàng</h4>
            <p>Thử thay đổi từ khóa hoặc tạo người dùng mới.</p>
          </div>
        ) : (
          <>
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Khách hàng</th>
                  <th>Username</th>
                  <th>Số điện thoại</th>
                  <th>Ngày tạo</th>
                  <th style={{ textAlign: 'right' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((user, index) => {
                  return (
                    <tr key={user.userId || user.id || index}>
                      <td style={{ fontWeight: 600, color: '#888' }}>#{user.userId || user.id}</td>
                      <td>
                        <div className="table-user-cell">
                          <div className={`table-user-avatar ${avatarColors[index % avatarColors.length]}`}>
                            {(user.firstName || user.username || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="table-user-name">
                              {user.firstName && user.lastName
                                ? `${user.firstName} ${user.lastName}`
                                : user.username}
                            </div>
                            <div className="table-user-email">{user.email || '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ color: '#999' }}>@{user.username}</td>
                      <td>{user.phoneNumber || user.phone || '—'}</td>
                      <td style={{ color: '#666' }}>{user.createdAt || '—'}</td>
                      <td>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            className="table-action-btn"
                            title="Sửa"
                            onClick={() => handleEditUser(user.userId || user.id)}
                          >
                            <EditOutlined />
                          </button>
                          <button
                            className="table-action-btn"
                            title="Xem chi tiết"
                            onClick={() => handleViewDetail(user.userId || user.id)}
                          >
                            <EyeOutlined />
                          </button>
                          <button
                            className="table-action-btn danger"
                            title="Xóa"
                            onClick={() => handleDeleteUser(user.userId || user.id, user.username)}
                          >
                            <DeleteOutlined />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="admin-table-footer">
              <div className="admin-table-count">
                Hiển thị {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filteredUsers.length)} trong {filteredUsers.length}
              </div>
              <div className="admin-pagination">
                <button
                  className="admin-page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  <LeftOutlined />
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`admin-page-btn ${currentPage === page ? 'active' : ''}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
                <button
                  className="admin-page-btn"
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  <RightOutlined />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedUser && (
        <div className="admin-modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>Chi tiết người dùng</h3>
              <button className="admin-modal-close" onClick={() => setShowDetailModal(false)}>✕</button>
            </div>
            <div className="admin-modal-body">
              <div className="admin-form-group">
                <label className="admin-form-label">ID</label>
                <div style={{ color: '#fff', fontSize: 14 }}>#{selectedUser.userId || selectedUser.id}</div>
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Username</label>
                <div style={{ color: '#fff', fontSize: 14 }}>@{selectedUser.username}</div>
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Họ tên</label>
                <div style={{ color: '#fff', fontSize: 14 }}>
                  {selectedUser.firstName && selectedUser.lastName
                    ? `${selectedUser.firstName} ${selectedUser.lastName}`
                    : '—'}
                </div>
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Email</label>
                <div style={{ color: '#fff', fontSize: 14 }}>{selectedUser.email || '—'}</div>
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Số điện thoại</label>
                <div style={{ color: '#fff', fontSize: 14 }}>{selectedUser.phoneNumber || selectedUser.phone || '—'}</div>
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Role</label>
                <div>
                  {(selectedUser.roles || []).map((r, i) => {
                    const roleName = typeof r === 'string' ? r : r.name;
                    return (
                      <span key={i} className={`role-tag ${getRoleClass(roleName)}`} style={{ marginRight: 6 }}>
                        {roleName}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="admin-modal-footer">
              <button className="admin-btn admin-btn-secondary" onClick={() => setShowDetailModal(false)}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      <CreateUserModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={fetchUsers}
        currentRole={currentRole}
      />

      {/* Update User Modal */}
      <UpdateUserModal
        visible={showUpdateModal}
        onClose={() => setShowUpdateModal(false)}
        onSuccess={fetchUsers}
        currentRole={currentRole}
        user={selectedUser}
      />
    </motion.div>
  );
};

export default StaffUsers;

