import React from 'react';
import { WarningOutlined } from '@ant-design/icons';

const DeleteCourtModal = ({ court, onConfirm, onCancel }) => {
  if (!court) return null;

  return (
    <div className="delete-modal-overlay" onClick={onCancel}>
      <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
        <div className="delete-modal-icon">
          <WarningOutlined />
        </div>
        <h3>Xác nhận xóa</h3>
        <p>
          Bạn có chắc chắn muốn xóa sân <strong>{court.name}</strong>?
          <br />
          Hành động này sẽ vô hiệu hóa sân và hủy tất cả booking liên quan.
        </p>
        <div className="delete-modal-actions">
          <button className="btn-cancel" onClick={onCancel}>
            Hủy & Giữ lại
          </button>
          <button className="btn-delete-confirm" onClick={onConfirm}>
            Xác nhận xóa
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteCourtModal;
