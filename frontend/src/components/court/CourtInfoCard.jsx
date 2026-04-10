import React from 'react';
import { Card, Tag, Rate, Spin } from 'antd';
import {
  EnvironmentOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  StarFilled,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import useFetch from '../../hooks/useFetch';
import { COURT_TYPE_LABELS, SURFACE_TYPE_LABELS } from '../../utils/constants';
import './CourtInfoCard.css';

/**
 * CourtInfoCard Component - Hiển thị thông tin sân trong trang booking
 */
const CourtInfoCard = ({ courtId }) => {
  // Fetch court detail from API
  const { data: court, loading, error } = useFetch(`/courts/${courtId}`, {}, true);

  const getImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return url.startsWith('/') ? url : `/${url}`;
  };

  if (loading) {
    return (
      <Card className="court-info-card loading">
        <div className="card-loading">
          <Spin size="large" />
          <p>Đang tải thông tin sân...</p>
        </div>
      </Card>
    );
  }

  if (error || !court) {
    return (
      <Card className="court-info-card error">
        <p className="error-text">Không thể tải thông tin sân</p>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="court-info-card" bordered={false}>
        <div className="card-header">
          <h3 className="card-title">Thông tin sân đặt</h3>
        </div>

        {/* Court Image */}
        <div className="court-image-container">
          <img
            src={court.images?.length > 0
              ? (getImageUrl(court.images[0].url) || 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800')
              : (court.imageUrl || 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800')}
            alt={court.name}
            className="court-image"
          />
          <div className="image-overlay">
            <Tag className="court-type-tag">
              {COURT_TYPE_LABELS[court.courtType] || court.courtType}
            </Tag>
            <Tag className="surface-type-tag">
              {SURFACE_TYPE_LABELS[court.surfaceType] || court.surfaceType}
            </Tag>
          </div>
        </div>

        {/* Court Details */}
        <div className="court-details-wrapper">
          <h4 className="court-name">{court.name}</h4>

          <div className="court-rating">
            <StarFilled className="star-icon" />
            <span className="rating-value">{court.rating || 4.5}</span>
            <span className="rating-count">({court.reviewCount || 0})</span>
          </div>

          <div className="court-info-items">
            <div className="info-item">
              <EnvironmentOutlined className="info-icon location" />
              <span className="info-text">{court.address}</span>
            </div>

            <div className="info-item">
              <DollarOutlined className="info-icon price" />
              <span className="info-text">
                <strong>{(court.pricePerHour || 0).toLocaleString()}đ</strong>
                <span className="unit">/giờ</span>
              </span>
            </div>

            <div className="info-item">
              <ClockCircleOutlined className="info-icon time" />
              <span className="info-text">
                {court.openingHours?.weekday || '06:00 - 22:00'}
              </span>
            </div>
          </div>

          {court.description && (
            <div className="court-description">
              <p>{court.description}</p>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};

export default CourtInfoCard;
