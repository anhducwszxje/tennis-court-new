import React, { useState } from 'react';
import { message } from 'antd';
import { StarFilled, CameraOutlined, CloseOutlined, SendOutlined } from '@ant-design/icons';
import reviewAPI from '../../services/reviewAPI';
import './UserReviewSection.css';

const UserReviewSection = ({ bookingId, courtId, courtName, onReviewSubmit }) => {
  const MAX_IMAGES = 10;
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [images, setImages] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > MAX_IMAGES) {
      message.warning(`Tối đa ${MAX_IMAGES} ảnh`);
      return;
    }
    const newImages = [...images, ...files];
    const newPreviews = [...previewUrls, ...files.map(f => URL.createObjectURL(f))];
    setImages(newImages);
    setPreviewUrls(newPreviews);
  };

  const removeImage = (index) => {
    URL.revokeObjectURL(previewUrls[index]);
    setImages(images.filter((_, i) => i !== index));
    setPreviewUrls(previewUrls.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      message.warning('Vui lòng chọn số sao');
      return;
    }
    setSubmitting(true);
    try {
      const reviewData = {
        bookingId: Number(bookingId),
        rating: Number(rating),
        comment: comment.trim(),
      };
      await reviewAPI.create(reviewData, images);
      message.success('Đánh giá đã được gửi thành công!');
      setSubmitted(true);
      if (onReviewSubmit) onReviewSubmit();
    } catch (err) {
      console.error('Review submit error:', err);
      message.error('Gửi đánh giá thất bại!');
    } finally {
      setSubmitting(false);
    }
  };

  const ratingLabels = ['', 'Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Tuyệt vời'];

  if (submitted) {
    return (
      <div className="user-review-section submitted">
        <div className="review-success-icon">✅</div>
        <h4 className="review-success-title">Cảm ơn bạn!</h4>
        <p className="review-success-desc">Đánh giá của bạn đã được ghi nhận.</p>
      </div>
    );
  }

  return (
    <div className="user-review-section">
      <div className="review-section-header">
        <h4 className="review-section-title">Đánh giá trải nghiệm</h4>
        <p className="review-section-subtitle">
          Cho chúng tôi biết trải nghiệm của bạn tại <strong>{courtName}</strong>
        </p>
      </div>

      {/* Star Rating */}
      <div className="review-rating-group">
        <div className="review-stars-row">
          {[1, 2, 3, 4, 5].map((star) => (
            <StarFilled
              key={star}
              className={`review-star ${star <= (hoverRating || rating) ? 'active' : ''}`}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
            />
          ))}
        </div>
        {(hoverRating || rating) > 0 && (
          <span className="review-rating-label">
            {ratingLabels[hoverRating || rating]}
          </span>
        )}
      </div>

      {/* Comment */}
      <div className="review-comment-group">
        <textarea
          className="review-textarea"
          placeholder="Chia sẻ trải nghiệm của bạn (không bắt buộc)..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
        />
      </div>

      {/* Image Upload */}
      <div className="review-images-group">
        <div className="review-images-row">
          {previewUrls.map((url, i) => (
            <div key={i} className="review-image-preview">
              <img src={url} alt="" />
              <button className="review-image-remove" onClick={() => removeImage(i)}>
                <CloseOutlined />
              </button>
            </div>
          ))}
          {images.length < MAX_IMAGES && (
            <label className="review-image-upload">
              <CameraOutlined className="upload-icon" />
              <span>Thêm ảnh</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                style={{ display: 'none' }}
              />
            </label>
          )}
        </div>
      </div>

      {/* Submit */}
      <button
        className="review-submit-btn"
        onClick={handleSubmit}
        disabled={submitting || rating === 0}
      >
        {submitting ? (
          <span>Đang gửi...</span>
        ) : (
          <>
            <SendOutlined /> Gửi đánh giá
          </>
        )}
      </button>
    </div>
  );
};

export default UserReviewSection;
