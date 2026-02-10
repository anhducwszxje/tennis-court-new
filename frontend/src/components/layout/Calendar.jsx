import React, { useState } from "react";
import { Calendar, DatePicker, Button } from "antd";
import dayjs from "dayjs";
import "./Calendar.css";

export default function CalendarComponent() {
  const [selectedDate, setSelectedDate] = useState(dayjs());

  const handleSelectDate = (date) => {
    setSelectedDate(date);
  };

  const handleChangePanel = (date) => {
    setSelectedDate(date);
  };

  const handlePickDate = (date) => {
    if (date) setSelectedDate(date);
  };

  return (
    <div className="calendar-wrapper">
      <div className="calendar-card">
        {/* HEADER */}
        <div className="calendar-header">
          <div className="calendar-title">
            <h3>Calendar</h3>
            <p>
              Ngày đã chọn: <span>{selectedDate.format("DD/MM/YYYY")}</span>
            </p>
          </div>

          <div className="calendar-actions">
            <DatePicker
              className="calendar-date-picker"
              value={selectedDate}
              onChange={handlePickDate}
              format="DD/MM/YYYY"
            />

            <Button
              type="primary"
              className="calendar-today-btn"
              onClick={() => setSelectedDate(dayjs())}
            >
              Today
            </Button>
          </div>
        </div>

        {/* CALENDAR */}
        <Calendar
          value={selectedDate}
          onSelect={handleSelectDate}
          onPanelChange={handleChangePanel}
          fullscreen={false}
        />
      </div>
    </div>
  );
}
