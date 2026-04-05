import React, { useState, useEffect } from "react";
import { Form, Input, Button, DatePicker, TimePicker, message, notification } from "antd";
import dayjs from "dayjs";
import { checkAvailable, createBooking } from "../../services/bookingAPI.js";
import { emitInstantNotification } from "../../utils/instantNotification.js";
import "./BookingForm.css";

export default function BookingForm({ courtId }) {
  const [form] = Form.useForm();

  const [loadingCheck, setLoadingCheck] = useState(false);
  const [loadingCreate, setLoadingCreate] = useState(false);

  useEffect(() => {
    if (courtId) {
      form.setFieldsValue({ courtId });
    }
  }, [courtId, form]);

  const handleCheckAvailable = async () => {
    try {
      const values = await form.validateFields(["date", "startTime", "endTime"]);

      const date = values.date.format("YYYY-MM-DD");
      const startTime = values.startTime.format("HH:mm");
      const endTime = values.endTime.format("HH:mm");

      setLoadingCheck(true);
      const result = await checkAvailable(courtId, date, startTime, endTime);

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
    try {
      const values = await form.validateFields();

      const bookingData = {
        courtId,
        startTime: `${values.date.format("YYYY-MM-DD")}T${values.startTime.format("HH:mm:ss")}`,
        endTime: `${values.date.format("YYYY-MM-DD")}T${values.endTime.format("HH:mm:ss")}`,
        note: values.note || "",
      };

      setLoadingCreate(true);

      const result = await createBooking(bookingData);
      const createdBooking = result?.result || result;
      const bookingId = createdBooking?.id || "N/A";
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

      form.resetFields();
    } catch (error) {
      if (error.response) {
        console.log("Status:", error.response.status);
        console.log("Data:", error.response.data);
      } else if (error.request) {
        console.log("No response:", error.request);
      } else {
        console.log("Error message:", error.message);
      }

      notification.error({
        message: "Đặt sân thất bại",
        description: "Không thể tạo đơn đặt sân. Vui lòng kiểm tra lại dữ liệu và thử lại.",
        placement: "topRight",
      });
    } finally {
      setLoadingCreate(false);
    }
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
          }}
        >
          <div className="form-section">
            <Form.Item
              label="Ngày đặt sân"
              name="date"
              rules={[{ required: true, message: "Vui lòng chọn ngày!" }]}
            >
              <DatePicker
                style={{ width: "100%" }}
                format="YYYY-MM-DD"
                className="custom-input"
                size="large"
                placeholder="Chọn ngày"
              />
            </Form.Item>

            <div className="form-row">
              <Form.Item
                label="Giờ bắt đầu"
                name="startTime"
                rules={[{ required: true, message: "Vui lòng chọn giờ bắt đầu!" }]}
                style={{ flex: 1 }}
              >
                <TimePicker
                  style={{ width: "100%" }}
                  format="HH:mm"
                  className="custom-input"
                  size="large"
                  placeholder="Chọn giờ bắt đầu"
                />
              </Form.Item>

              <Form.Item
                label="Giờ kết thúc"
                name="endTime"
                rules={[{ required: true, message: "Vui lòng chọn giờ kết thúc!" }]}
                style={{ flex: 1 }}
              >
                <TimePicker
                  style={{ width: "100%" }}
                  format="HH:mm"
                  className="custom-input"
                  size="large"
                  placeholder="Chọn giờ kết thúc"
                />
              </Form.Item>
            </div>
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

          <div className="form-actions">
            <Button
              className="booking-btn booking-btn-outline"
              onClick={handleCheckAvailable}
              loading={loadingCheck}
              size="large"
              icon={
                <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M9 11l3 3L22 4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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
                  <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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
