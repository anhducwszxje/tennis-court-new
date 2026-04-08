import React, { useState } from "react";
import { Form, Input, Button, DatePicker, TimePicker, message, Radio } from "antd";
import { Space, Card } from "antd";
import dayjs from "dayjs";
import { checkAvailable, createBooking } from "../../services/bookingAPI.js";
import VoucherSelector from "./VoucherSelector";
import "./BookingForm.css";

export default function BookingForm({ courtId }) {
  const [form] = Form.useForm();

  const [loadingCheck, setLoadingCheck] = useState(false);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [selectedPromo, setSelectedPromo] = useState(null);

  React.useEffect(() => {
    if (courtId) {
      form.setFieldsValue({ courtId });
    }
  }, [courtId, form]);
  // Check available sân
  const handleCheckAvailable = async () => {
    try {
      const values = await form.validateFields([
        "date",
        "startTime",
        "endTime",
      ]);

      const date = values.date.format("YYYY-MM-DD");
      const startTime = values.startTime.format("HH:mm");
      const endTime = values.endTime.format("HH:mm");

      setLoadingCheck(true);

      const result = await checkAvailable(courtId, date, startTime, endTime);

      if (result === true) {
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

  // Create booking
  const handleCreateBooking = async () => {
    try {
      const values = await form.validateFields();

      const bookingData = {
        courtId: courtId,
        startTime: `${values.date.format("YYYY-MM-DD")}T${values.startTime.format(
          "HH:mm:ss",
        )}`,
        endTime: `${values.date.format("YYYY-MM-DD")}T${values.endTime.format(
          "HH:mm:ss",
        )}`,
        note: values.note || "",
        promotionCode: selectedPromo?.promotionCode || null,
      };

      setLoadingCreate(true);

      const result = await createBooking(bookingData);

      message.success("Đặt sân thành công!");
      console.log("Booking created:", result);

      form.resetFields();
    } catch (error) {
      // message.error("Đặt sân thất bại! Kiểm tra lại dữ liệu.");
      if (error.response) {
        // Backend trả về status 4xx / 5xx
        console.log("Status:", error.response.status);
        console.log("Data:", error.response.data);
        console.log("Headers:", error.response.headers);
      } else if (error.request) {
        // Gửi request nhưng không nhận được response
        console.log("No response:", error.request);
      } else {
        // Lỗi cấu hình trước khi gửi request
        console.log("Error message:", error.message);
      }

      message.error("Đặt sân thất bại!");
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
          Điền thông tin để đặt sân tennis. Chúng tôi sẽ xác nhận đặt chỗ của
          bạn ngay lập tức.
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
          {/* Date & Time */}
          <div className="form-section">
            {/* <h3 className="section-title">Ngày & Thời gian</h3> */}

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

            {/* <div className="form-row">
              <Form.Item
                label="Giờ bắt đầu"
                name="startTime"
                rules={[{ required: true, message: "Vui lòng chọn startTime!" }]}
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
                rules={[{ required: true, message: "Vui lòng chọn endTime!" }]}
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
            </div> */}
            {/* <div className="form-row" style={{ display: 'flex', gap: '16px' }}>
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
                  needConfirm={false} 
                  // Chỉ cho phép chọn 00 và 30
                  minuteStep={30}
                  // Ẩn các phút không được chọn để tránh rối mắt
                  hideDisabledOptions 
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
                  needConfirm={false}
                  // Chỉ cho phép chọn 00 và 30
                  minuteStep={30}
                  hideDisabledOptions
                />
              </Form.Item>
            </div> */}
            <div className="form-row" style={{ display: "flex", gap: "16px" }}>
              <Form.Item
                label="Giờ bắt đầu"
                name="startTime"
                rules={[
                  { required: true, message: "Vui lòng chọn giờ bắt đầu!" },
                ]}
                style={{ flex: 1 }}
              >
                <TimePicker
                  style={{ width: "100%" }}
                  format="HH:mm"
                  className="custom-input"
                  size="large"
                  placeholder="Chọn giờ bắt đầu"
                  needConfirm={false}
                  minuteStep={30}
                  hideDisabledOptions
                  // Ngăn việc hiển thị thời gian thay đổi khi di chuột hoặc cuộn
                  // Chỉ hiển thị giá trị sau khi đã thực sự click chọn
                  inputReadOnly={true}
                />
              </Form.Item>

              <Form.Item
                label="Giờ kết thúc"
                name="endTime"
                rules={[
                  { required: true, message: "Vui lòng chọn giờ kết thúc!" },
                ]}
                style={{ flex: 1 }}
              >
                <TimePicker
                  style={{ width: "100%" }}
                  format="HH:mm"
                  className="custom-input"
                  size="large"
                  placeholder="Chọn giờ kết thúc"
                  needConfirm={false}
                  minuteStep={30}
                  hideDisabledOptions
                  // Chỉ hiển thị giá trị khi click chọn
                  inputReadOnly={true}
                />
              </Form.Item>
            </div>
          </div>

          {/* Note */}
          <div className="form-section">
            {/* <h3 className="section-title">Ghi chú</h3> */}
            <Form.Item label="Ghi chú (không bắt buộc)" name="note">
              <Input.TextArea
                placeholder="Nhập ghi chú về đặt sân của bạn..."
                rows={4}
                className="custom-textarea"
              />
            </Form.Item>
          </div>

          {/* Payment Section */}
          <div className="form-section">
            <h3 className="section-title" style={{ fontSize: '15px', marginBottom: '12px' }}>Thanh toán & Khuyến mãi</h3>
            <Form.Item
              name="paymentMethod"
              initialValue="VNPAY"
            >
              <Radio.Group style={{ width: '100%', display: 'flex' }}>
                <Radio.Button value="VNPAY" style={{ flex: 1, textAlign: 'center' }}>Thanh toán VNPay</Radio.Button>
                <Radio.Button value="CASH" style={{ flex: 1, textAlign: 'center' }}>Thanh toán tại sân</Radio.Button>
              </Radio.Group>
            </Form.Item>

            {/* Voucher Selector */}
            <VoucherSelector
              bookingValue={0}
              onSelect={setSelectedPromo}
              selectedPromo={selectedPromo}
            />
          </div>

          {/* Action Buttons */}
          <div className="form-actions">
            <Button
              className="booking-btn booking-btn-outline"
              onClick={handleCheckAvailable}
              loading={loadingCheck}
              size="large"
              icon={
                <svg
                  className="btn-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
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
                <svg
                  className="btn-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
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
