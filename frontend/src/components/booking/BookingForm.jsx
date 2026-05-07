import React, { useEffect, useState, useMemo } from "react";
import { Form, Input, Button, DatePicker, message, Modal, Radio } from "antd";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { checkAvailable, createBooking } from "../../services/bookingAPI.js";
import paymentAPI from "../../services/paymentAPI.js";
import { emitInstantNotification } from "../../utils/instantNotification.js";
import useFetch from "../../hooks/useFetch.js";
import VoucherSelector from "./VoucherSelector";
import TimeSlotSelector from "./TimeSlotSelector.jsx";
import "./BookingForm.css";

export default function BookingForm({ courtId }) {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [loadingCheck, setLoadingCheck] = useState(false);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [selectedPromo, setSelectedPromo] = useState(null);

  const { data: court } = useFetch(`/courts/${courtId}`, {}, true);
  const pricePerHour = court?.pricePerHour || 0;

  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [paymentType, setPaymentType] = useState("FULL_PAYMENT");

  const bookingValue = useMemo(() => {
    if (!startTime || !endTime || !pricePerHour) return 0;

    const start = dayjs.isDayjs(startTime) ? startTime : dayjs(startTime);
    const end = dayjs.isDayjs(endTime) ? endTime : dayjs(endTime);

    if (!end.isAfter(start)) return 0;

    const minutes = end.diff(start, "minute");
    const hours = minutes / 60;

    return Math.round(hours * pricePerHour);
  }, [startTime, endTime, pricePerHour]);

  const discountAmount = useMemo(() => {
    if (!selectedPromo || bookingValue <= 0) return 0;

    if (selectedPromo.discountType === "PERCENTAGE") {
      return Math.round((bookingValue * selectedPromo.discountValue) / 100);
    }

    return Math.min(selectedPromo.discountValue || 0, bookingValue);
  }, [selectedPromo, bookingValue]);

  const finalPrice = bookingValue - discountAmount;
  const amountToPay =
    paymentType === "DEPOSIT" ? Math.ceil(finalPrice * 0.5) : finalPrice;

  const formatMoney = (value) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(value || 0);

  useEffect(() => {
    if (courtId) {
      form.setFieldsValue({ courtId });
    }
  }, [courtId, form]);

  const isPastStartTime = (dateValue, startValue) => {
    if (!dateValue || !startValue) return false;

    const dateObj = dayjs.isDayjs(dateValue) ? dateValue : dayjs(dateValue);
    const startObj = dayjs.isDayjs(startValue) ? startValue : dayjs(startValue);

    if (!dateObj.isValid() || !startObj.isValid()) return false;

    const startDateTime = dayjs(
      `${dateObj.format("YYYY-MM-DD")}T${startObj.format("HH:mm:ss")}`
    );

    return startDateTime.isBefore(dayjs());
  };

  const handleCheckAvailable = async () => {
    try {
      const values = await form.validateFields(["date", "startTime", "endTime"]);

      if (!values.startTime || !values.endTime) {
        message.error("Vui lòng chọn khung giờ trong bảng.");
        return;
      }

      if (isPastStartTime(values.date, values.startTime)) {
        message.error("Không thể chọn khung giờ đã qua.");
        return;
      }

      const date = values.date.format("YYYY-MM-DD");
      const st = values.startTime.format("HH:mm");
      const et = values.endTime.format("HH:mm");

      setLoadingCheck(true);
      const result = await checkAvailable(courtId, date, st, et);

      if (result === true || (Array.isArray(result) && result.length === 0)) {
        message.success("Sân còn trống, bạn có thể đặt!");
      } else {
        message.error("Sân đã có người đặt trong khoảng thời gian này!");
      }
    } catch (error) {
      message.error("Không thể kiểm tra sân trống!");
    } finally {
      setLoadingCheck(false);
    }
  };

  const handleCreateBooking = async () => {
    setLoadingCreate(true);

    try {
      const values = await form.validateFields(["date", "startTime", "endTime", "note"]);

      if (!values.startTime || !values.endTime) {
        message.error("Vui lòng chọn khung giờ trong bảng.");
        return;
      }

      if (!values.endTime.isAfter(values.startTime)) {
        message.error("Giờ kết thúc phải sau giờ bắt đầu.");
        return;
      }

      if (isPastStartTime(values.date, values.startTime)) {
        message.error("Không thể đặt khung giờ đã qua.");
        return;
      }

      const date = values.date.format("YYYY-MM-DD");
      const st = values.startTime.format("HH:mm");
      const et = values.endTime.format("HH:mm");

      try {
        const avail = await checkAvailable(courtId, date, st, et);
        if (Array.isArray(avail) && avail.length > 0) {
          message.error("Khung giờ này đã có người đặt. Vui lòng chọn thời gian khác.");
          return;
        }
      } catch (e) {
        console.warn("Availability check failed before create", e);
      }

      const bookingData = {
        courtId,
        startTime: `${date}T${values.startTime.format("HH:mm:ss")}`,
        endTime: `${date}T${values.endTime.format("HH:mm:ss")}`,
        note: values.note || "",
        promotionCode: selectedPromo?.promotionCode || null,
      };

      const result = await createBooking(bookingData);
      const createdBooking = result?.result || result;
      const bookingId = createdBooking?.id || result?.id || result?.bookingId;

      if (!bookingId) {
        throw new Error("Không nhận được mã booking từ server");
      }

      const courtName = createdBooking?.courtName || `Sân #${courtId}`;
      const bookingTime = createdBooking?.startTime
        ? dayjs(createdBooking.startTime).format("HH:mm DD/MM/YYYY")
        : `${values.startTime.format("HH:mm")} ${values.date.format("DD/MM/YYYY")}`;

      emitInstantNotification({
        title: "Đã tiếp nhận yêu cầu đặt sân",
        content: `Đơn đặt sân #${bookingId} đã được tạo cho ${courtName} (${bookingTime}).`,
        relatedBookingId: createdBooking?.id || null,
        createdAt: new Date().toISOString(),
      });

      const pt = paymentType || "FULL_PAYMENT";
      const checkoutRes = await paymentAPI.createVNPayCheckout(Number(bookingId), pt);
      const paymentUrl = checkoutRes?.result?.paymentUrl;

      if (!paymentUrl) {
        message.success("Đặt sân thành công! Chuyển sang trang checkout...");
        navigate(`/payment/${bookingId}?paymentType=${pt}&courtId=${courtId}`);
        return;
      }

      message.success("Đặt sân thành công! Đang chuyển tới cổng VNPay...");
      window.location.href = paymentUrl;
      form.resetFields();
      setStartTime(null);
      setEndTime(null);
      setSelectedPromo(null);
    } catch (error) {
      console.error("Booking error:", error);

      const beMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Không thể tạo đơn đặt sân. Vui lòng kiểm tra lại dữ liệu và thử lại.";

      const isPromoError =
        beMessage.includes("khuyến mãi") ||
        beMessage.includes("mã này") ||
        beMessage.includes("khung giờ") ||
        beMessage.includes("lượt") ||
        beMessage.includes("promotion") ||
        beMessage.includes("PROMOTION");

      Modal.error({
        title: isPromoError ? "🎫 Mã khuyến mãi không hợp lệ" : "❌ Đặt sân thất bại",
        content: beMessage,
        centered: true,
        okText: "Đã hiểu",
        maskClosable: true,
      });

      if (isPromoError) {
        setSelectedPromo(null);
      }
    } finally {
      setLoadingCreate(false);
    }
  };

  const handleTimeChange = (selection) => {
    if (!selection) {
      form.setFieldsValue({ startTime: null, endTime: null, date: null });
      setStartTime(null);
      setEndTime(null);
      setSelectedPromo(null);
      return;
    }

    const { date } = selection;
    let start = selection.startTime ?? null;
    let end = selection.endTime ?? null;

    if (!start && selection.startHour != null) {
      start = dayjs(
        `${date.format("YYYY-MM-DD")}T${String(selection.startHour).padStart(2, "0")}:00:00`
      );
    } else if (typeof start === "string") {
      start = dayjs(start);
    }

    if (!end && selection.endHour != null) {
      end = dayjs(
        `${date.format("YYYY-MM-DD")}T${String(selection.endHour).padStart(2, "0")}:00:00`
      );
    } else if (typeof end === "string") {
      end = dayjs(end);
    }

    if (isPastStartTime(date, start)) {
      message.warning("Không thể chọn khung giờ đã qua.");
      form.setFieldsValue({ startTime: null, endTime: null, date });
      setStartTime(null);
      setEndTime(null);
      setSelectedPromo(null);
      return;
    }

    form.setFieldsValue({ date, startTime: start, endTime: end });
    setStartTime(start);
    setEndTime(end);
    setSelectedPromo(null);
  };

  return (
    <div className="booking-form-container">
      <div className="booking-form-header">
        <div className="form-title-wrapper">
          <span className="form-subtitle">Reserve Your Spot</span>
          <h2 className="form-title">Book a Court</h2>
          <div className="title-underline"></div>
        </div>
        <p className="form-description">
          Điền thông tin để đặt sân tennis. Chúng tôi sẽ xác nhận đặt chỗ của bạn ngay lập tức.
        </p>
      </div>

      <div className="booking-form-card">
        <Form
          form={form}
          layout="vertical"
          className="booking-form"
          initialValues={{
            date: dayjs(),
            paymentType: "FULL_PAYMENT",
          }}
        >
          <div className="form-section">
            <Form.Item
              label="Ngày đặt sân"
              name="date"
              rules={[{ required: true, message: "Vui lòng chọn ngày!" }]}
            >
              <DatePicker
                disabled
                style={{ width: "100%" }}
                format="YYYY-MM-DD"
                className="custom-input"
                size="large"
                placeholder="Chọn ngày"
                disabledDate={(current) => {
                  const today = dayjs().startOf("day");
                  const max = dayjs().add(2, "month").endOf("day");
                  if (!current) return true;
                  return current.isBefore(today, "day") || current.isAfter(max, "day");
                }}
              />
            </Form.Item>

            {/* Hidden form values - chỉ nhận từ TimeSlotSelector */}
            <Form.Item
              name="startTime"
              hidden
              rules={[{ required: true, message: "Vui lòng chọn giờ bắt đầu!" }]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              name="endTime"
              hidden
              rules={[{ required: true, message: "Vui lòng chọn giờ kết thúc!" }]}
            >
              <Input />
            </Form.Item>

            <div className="form-section">
              <TimeSlotSelector
                courtId={courtId}
                onChange={handleTimeChange}
                minDateTime={dayjs()}
                disablePastStartSlots
              />
            </div>

            {/* {startTime && endTime && (
              <div className="selected-slot-preview">
                <strong>Khung giờ đã chọn:</strong>{" "}
                {dayjs(startTime).format("HH:mm")} - {dayjs(endTime).format("HH:mm")} |{" "}
                {form.getFieldValue("date")?.format?.("DD/MM/YYYY")}
              </div>
            )} */}
          </div>

          <div className="form-section">
            <Form.Item label="Ghi chú (không bắt buộc)" name="note">
              <Input.TextArea
                placeholder="Nhập ghi chú về đặt sân của bạn..."
                rows={4}
                className="custom-textarea"
              />
            </Form.Item>
          </div>

          <div className="form-section">
            <h3 className="section-title" style={{ fontSize: "15px", marginBottom: "12px" }}>
              Thanh toán & Khuyến mãi
            </h3>

            <Form.Item name="paymentType" initialValue="FULL_PAYMENT">
              <Radio.Group
                style={{ width: "100%", display: "flex" }}
                onChange={(e) => setPaymentType(e.target.value)}
              >
                <Radio.Button value="FULL_PAYMENT" style={{ flex: 1, textAlign: "center" }}>
                  FULL PAYMENT
                </Radio.Button>
                <Radio.Button value="DEPOSIT" style={{ flex: 1, textAlign: "center" }}>
                  DEPOSIT 50% (Sân)
                </Radio.Button>
              </Radio.Group>
            </Form.Item>

            <VoucherSelector
              bookingValue={bookingValue}
              bookingStartTime={
                startTime
                  ? typeof startTime === "string"
                    ? startTime
                    : startTime.format?.("HH:mm")
                  : null
              }
              bookingEndTime={
                endTime
                  ? typeof endTime === "string"
                    ? endTime
                    : endTime.format?.("HH:mm")
                  : null
              }
              onSelect={(promo) => {
                setSelectedPromo(promo);
              }}
              selectedPromo={selectedPromo}
            />

            {bookingValue > 0 && (
              <div className="payment-preview">
                <div className="payment-preview-title">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                  Chi tiết thanh toán
                </div>

                <div className="payment-preview-row">
                  <span className="payment-preview-label">Tổng tiền sân</span>
                  <span className="payment-preview-value">{formatMoney(bookingValue)}</span>
                </div>

                {selectedPromo && discountAmount > 0 && (
                  <div className="payment-preview-row discount">
                    <span className="payment-preview-label">
                      Khuyến mãi (
                      {selectedPromo.discountType === "PERCENTAGE"
                        ? `${selectedPromo.discountValue}%`
                        : formatMoney(selectedPromo.discountValue)}
                      )
                    </span>
                    <span className="payment-preview-value discount-value">
                      -{formatMoney(discountAmount)}
                    </span>
                  </div>
                )}

                <div className="payment-preview-divider" />

                <div className="payment-preview-row subtotal">
                  <span className="payment-preview-label">Thành tiền</span>
                  <span className="payment-preview-value">{formatMoney(finalPrice)}</span>
                </div>

                {paymentType === "DEPOSIT" && (
                  <div className="payment-preview-row deposit-info">
                    <span className="payment-preview-label">Đặt cọc 50% (Sân)</span>
                    <span className="payment-preview-value">{formatMoney(amountToPay)}</span>
                  </div>
                )}

                <div className="payment-preview-total">
                  <span>Số tiền thanh toán</span>
                  <span className="payment-preview-total-value">{formatMoney(amountToPay)}</span>
                </div>
              </div>
            )}
          </div>

          <div className="form-actions">
            <Button
              className="booking-btn booking-btn-outline"
              onClick={handleCheckAvailable}
              loading={loadingCheck}
              size="large"
              icon={
                <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path
                    d="M9 11l3 3L22 4"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              }
            >
              <span>Kiểm tra sân trống</span>
            </Button>

            <Button
              type="primary"
              className="booking-btn booking-btn-primary"
              onClick={handleCreateBooking}
              loading={loadingCreate}
              size="large"
              icon={
                <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path
                    d="M5 12h14M12 5l7 7-7 7"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              }
            >
              <span>Đặt sân ngay</span>
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );
}