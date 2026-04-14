import React, { useState, useEffect } from 'react';
import { TagOutlined, CheckCircleFilled, GiftOutlined, CloseOutlined, StopOutlined } from '@ant-design/icons';
import promotionAPI from '../../services/promotionAPI';
import './VoucherSelector.css';

const VoucherSelector = ({ bookingValue = 0, bookingStartTime, bookingEndTime, onSelect, selectedPromo }) => {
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

  // Tính số tiền giảm thực tế (VNĐ)
  const calcDiscount = (promo) => {
    if (!promo || !bookingValue) return 0;
    if (promo.discountType === 'PERCENTAGE') {
      return Math.round((bookingValue * promo.discountValue) / 100);
    }
    return Math.min(promo.discountValue || 0, bookingValue || Infinity);
  };

  // Kiểm tra lý do KHÔNG hợp lệ — trả về null nếu hợp lệ, string lý do nếu không
  const getIneligibleReason = (p) => {
    // 1. Giá trị đơn tối thiểu
    if (p.minBookingValue && bookingValue < p.minBookingValue) {
      return `Đơn tối thiểu ${new Intl.NumberFormat('vi-VN').format(p.minBookingValue)}đ`;
    }

    // 2. Khung giờ áp dụng (đồng bộ logic BE isEligible)
    if (p.timeStart && bookingStartTime) {
      const bStart = typeof bookingStartTime === 'string' ? bookingStartTime : bookingStartTime;
      const promoStart = p.timeStart?.substring(0, 5); // "22:00:00" → "22:00"
      const promoEnd = p.timeEnd?.substring(0, 5);

      if (promoStart && promoEnd) {
        const isOvernight = promoEnd <= promoStart; // 22:00 - 00:00

        if (isOvernight) {
          // Qua đêm: booking phải >= promoStart HOẶC < promoEnd
          const startOk = bStart >= promoStart || bStart < promoEnd;
          if (!startOk) return `Chỉ áp dụng ${promoStart} - ${promoEnd}`;
        } else {
          // Bình thường: booking phải trong khoảng
          if (bStart < promoStart) return `Chỉ áp dụng từ ${promoStart}`;
          const bEnd = typeof bookingEndTime === 'string' ? bookingEndTime : bookingEndTime;
          if (bEnd && bEnd > promoEnd) return `Chỉ áp dụng đến ${promoEnd}`;
        }
      } else if (promoStart && bStart < promoStart) {
        return `Chỉ áp dụng từ ${promoStart}`;
      }
    }

    // 3. Ngày hiệu lực
    if (p.startDate) {
      const today = new Date().toISOString().split('T')[0];
      if (today < p.startDate) return `Chưa bắt đầu (từ ${p.startDate})`;
    }
    if (p.endDate) {
      const today = new Date().toISOString().split('T')[0];
      if (today > p.endDate) return `Đã hết hạn`;
    }

    return null; // Hợp lệ
  };

  // Phân loại: eligible vs ineligible
  const allWithStatus = promotions.map((p) => ({
    ...p,
    ineligibleReason: getIneligibleReason(p),
    discount: calcDiscount(p),
  }));

  const eligibleList = allWithStatus.filter((p) => !p.ineligibleReason);
  const ineligibleList = allWithStatus.filter((p) => p.ineligibleReason);

  // Sắp xếp eligible theo discount cao nhất
  const sortedEligible = [...eligibleList].sort((a, b) => b.discount - a.discount);
  // Ineligible xếp sau
  const sortedAll = [...sortedEligible, ...ineligibleList];

  const bestPromo = sortedEligible.length > 0 ? sortedEligible[0] : null;
  const displayPromotions = showAll ? sortedAll : sortedAll.slice(0, 2);

  const formatDiscount = (promo) => {
    if (promo.discountType === 'PERCENTAGE') return `-${promo.discountValue}%`;
    return `-${new Intl.NumberFormat('vi-VN').format(promo.discountValue)}đ`;
  };

  const formatMoney = (value) => new Intl.NumberFormat('vi-VN').format(value || 0);

  // Auto-deselect khi voucher đang chọn bị invalid (do đổi giờ)
  useEffect(() => {
    if (selectedPromo) {
      const reason = getIneligibleReason(selectedPromo);
      if (reason) {
        onSelect(null);
      }
    }
  }, [bookingStartTime, bookingEndTime, bookingValue]);

  if (loading) return null;
  if (sortedAll.length === 0) return null;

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
          const isDisabled = !!promo.ineligibleReason;
          const isBest = promo.id === bestPromo?.id && !isDisabled;

          return (
            <div
              key={promo.id}
              className={`voucher-card ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
              onClick={() => {
                if (isDisabled) return; // Không cho click
                onSelect(isSelected ? null : promo);
              }}
              title={isDisabled ? promo.ineligibleReason : ''}
            >
              <div className="voucher-card-left">
                <div className={`voucher-card-badge ${isDisabled ? 'badge-disabled' : ''}`}>
                  {promo.discountType === 'PERCENTAGE'
                    ? `${promo.discountValue}%`
                    : formatMoney(promo.discountValue) + 'đ'}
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

                {/* Lý do không hợp lệ — nổi bật */}
                {isDisabled && (
                  <div className="voucher-card-ineligible">
                    <StopOutlined style={{ marginRight: 4 }} />
                    {promo.ineligibleReason}
                  </div>
                )}

                {/* Tiết kiệm (chỉ hiện khi hợp lệ) */}
                {!isDisabled && bookingValue > 0 && (
                  <div className="voucher-card-saving">
                    Tiết kiệm: {formatMoney(promo.discount)}đ
                  </div>
                )}

                {promo.minBookingValue > 0 && !isDisabled && (
                  <div className="voucher-card-condition">
                    Đơn tối thiểu: {formatMoney(promo.minBookingValue)}đ
                  </div>
                )}
                {promo.timeStart && (
                  <div className="voucher-card-condition">
                    Khung giờ: {promo.timeStart?.substring(0, 5)} - {promo.timeEnd?.substring(0, 5) || '...'}
                  </div>
                )}
                {promo.endDate && (
                  <div className="voucher-card-expiry">HSD: {promo.endDate}</div>
                )}
              </div>
              <div className="voucher-card-right">
                {isDisabled ? (
                  <StopOutlined className="voucher-check-disabled" />
                ) : isSelected ? (
                  <CheckCircleFilled className="voucher-check selected" />
                ) : (
                  <div className="voucher-check-empty" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {sortedAll.length > 2 && (
        <button className="voucher-show-all" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Thu gọn' : `Xem tất cả ${sortedAll.length} khuyến mãi`}
        </button>
      )}

      {selectedPromo && (
        <div className="voucher-summary">
          <span>Tiết kiệm</span>
          <span className="voucher-summary-value">
            -{formatMoney(calcDiscount(selectedPromo))}đ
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
