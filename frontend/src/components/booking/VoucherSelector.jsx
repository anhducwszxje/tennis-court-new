import React, { useState, useEffect } from 'react';
import { TagOutlined, CheckCircleFilled, GiftOutlined, CloseOutlined } from '@ant-design/icons';
import promotionAPI from '../../services/promotionAPI';
import './VoucherSelector.css';

const VoucherSelector = ({ bookingValue = 0, bookingDate, bookingTime, onSelect, selectedPromo }) => {
  const [promotions, setPromotions] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPromotions = async () => {
      try {
        const res = await promotionAPI.getActive();
        setPromotions(res?.result || []);
      } catch (err) {
        console.error('Failed to fetch promotions:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPromotions();
  }, []);

  // Filter valid promotions
  const validPromotions = promotions.filter((p) => {
    if (p.minBookingValue && bookingValue < p.minBookingValue) return false;
    if (p.startDate && bookingDate && bookingDate < p.startDate) return false;
    if (p.endDate && bookingDate && bookingDate > p.endDate) return false;
    return true;
  });

  // Sort: auto-apply first, then by discount value descending
  const sortedPromotions = [...validPromotions].sort((a, b) => {
    if (a.autoApply && !b.autoApply) return -1;
    if (!a.autoApply && b.autoApply) return 1;
    return (b.discountValue || 0) - (a.discountValue || 0);
  });

  const bestPromo = sortedPromotions.length > 0 ? sortedPromotions[0] : null;
  const displayPromotions = showAll ? sortedPromotions : sortedPromotions.slice(0, 1);

  const calcDiscount = (promo) => {
    if (!promo) return 0;
    if (promo.discountType === 'PERCENTAGE') {
      return Math.round((bookingValue * promo.discountValue) / 100);
    }
    return promo.discountValue || 0;
  };

  const formatDiscount = (promo) => {
    if (promo.discountType === 'PERCENTAGE') return `-${promo.discountValue}%`;
    return `-${new Intl.NumberFormat('vi-VN').format(promo.discountValue)}đ`;
  };

  if (loading) return null;
  if (sortedPromotions.length === 0) return null;

  return (
    <div className="voucher-selector">
      <div className="voucher-header">
        <GiftOutlined className="voucher-header-icon" />
        <span className="voucher-header-title">Khuyến mãi</span>
        {selectedPromo && (
          <span className="voucher-active-badge">
            Đang áp dụng: {formatDiscount(selectedPromo)}
          </span>
        )}
      </div>

      <div className="voucher-list">
        {displayPromotions.map((promo) => {
          const isSelected = selectedPromo?.id === promo.id;
          const discount = calcDiscount(promo);
          const isBest = promo.id === bestPromo?.id;

          return (
            <div
              key={promo.id}
              className={`voucher-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelect(isSelected ? null : promo)}
            >
              <div className="voucher-card-left">
                <div className="voucher-card-badge">
                  {promo.discountType === 'PERCENTAGE'
                    ? `${promo.discountValue}%`
                    : new Intl.NumberFormat('vi-VN').format(promo.discountValue) + 'đ'}
                </div>
              </div>
              <div className="voucher-card-body">
                <div className="voucher-card-name">
                  {promo.name}
                  {isBest && <span className="voucher-best-tag">Best</span>}
                </div>
                <div className="voucher-card-code">
                  <TagOutlined style={{ marginRight: 4 }} />
                  {promo.promotionCode || 'Auto'}
                </div>
                {promo.minBookingValue > 0 && (
                  <div className="voucher-card-condition">
                    Đơn tối thiểu: {new Intl.NumberFormat('vi-VN').format(promo.minBookingValue)}đ
                  </div>
                )}
                {promo.endDate && (
                  <div className="voucher-card-expiry">HSD: {promo.endDate}</div>
                )}
              </div>
              <div className="voucher-card-right">
                {isSelected ? (
                  <CheckCircleFilled className="voucher-check selected" />
                ) : (
                  <div className="voucher-check-empty" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {sortedPromotions.length > 1 && (
        <button className="voucher-show-all" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Thu gọn' : `Xem tất cả ${sortedPromotions.length} khuyến mãi`}
        </button>
      )}

      {selectedPromo && (
        <div className="voucher-summary">
          <span>Tiết kiệm</span>
          <span className="voucher-summary-value">
            -{new Intl.NumberFormat('vi-VN').format(calcDiscount(selectedPromo))}đ
          </span>
          <button className="voucher-remove" onClick={() => onSelect(null)}>
            <CloseOutlined /> Bỏ chọn
          </button>
        </div>
      )}
    </div>
  );
};

export default VoucherSelector;
