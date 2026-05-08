import React, { useState, useEffect } from "react";
import dayjs from "dayjs";
import { checkAvailable } from "../../services/bookingAPI.js";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";

import "./TimeSlotSelector.css";

dayjs.extend(isSameOrBefore);

export default function TimeSlotSelector({ onChange, courtId }) {
  const SLOT_START = 6;
  const SLOT_END = 22; // exclusive

  const today = dayjs().startOf("day");
  const now = dayjs();
  const maxDate = dayjs().add(2, "month").endOf("day");

  const [weekStart, setWeekStart] = useState(() => {
    const start = dayjs().startOf("week");
    const maxWeekStart = maxDate.startOf("week");
    return start.isAfter(maxWeekStart) ? maxWeekStart : start;
  });

  const [mobileDate, setMobileDate] = useState(today);
  const [isMobile, setIsMobile] = useState(false);
  const [selection, setSelection] = useState(null);
  const [bookedRanges, setBookedRanges] = useState([]);

  const hours = [];
  for (let h = SLOT_START; h < SLOT_END; h++) {
    hours.push(h);
  }

  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    weekDays.push(weekStart.add(i, "day"));
  }

  const days = isMobile ? [mobileDate] : weekDays;

  const maxWeekStart = maxDate.startOf("week");
  const minWeekStart = today.startOf("week");

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 600);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  function getCellStart(date, hour) {
    return dayjs(
      `${date.format("YYYY-MM-DD")}T${String(hour).padStart(2, "0")}:00:00`
    );
  }

  function getCellEnd(date, hour) {
    return getCellStart(date, hour).add(1, "hour");
  }

  function isPastSlot(date, hour) {
    const cellStart = getCellStart(date, hour);
    return cellStart.isBefore(now);
  }

  function isBookedSlot(date, hour) {
    const cellStart = getCellStart(date, hour);
    const cellEnd = getCellEnd(date, hour);

    return bookedRanges.some(
      (b) => cellStart.isBefore(b.end) && cellEnd.isAfter(b.start)
    );
  }

  useEffect(() => {
    let mounted = true;

    async function loadBooked() {
      if (!courtId) {
        if (mounted) setBookedRanges([]);
        return;
      }

      try {
        const collected = [];

        for (const d of days) {
          const dateStr = d.format("YYYY-MM-DD");

          try {
            const res = await checkAvailable(
              courtId,
              dateStr,
              "00:00",
              "23:59"
            );

            if (Array.isArray(res)) {
              for (const b of res) {
                const s = dayjs(b.startTime);
                const e = dayjs(b.endTime);
                collected.push({ start: s, end: e });
              }
            }
          } catch (e) {
            console.warn("Failed to fetch bookings for", dateStr, e);
          }
        }

        if (mounted) setBookedRanges(collected);
      } catch (e) {
        console.error("Failed to load booked ranges", e);
        if (mounted) setBookedRanges([]);
      }
    }

    loadBooked();

    return () => {
      mounted = false;
    };
  }, [courtId, weekStart, mobileDate, isMobile]);

  function prevWeek() {
    const prev = weekStart.subtract(7, "day");
    if (prev.isBefore(minWeekStart, "day")) return;
    setWeekStart(prev);
  }

  function nextWeek() {
    const next = weekStart.add(7, "day");
    if (next.isAfter(maxWeekStart, "day")) return;
    setWeekStart(next);
  }

  function prevDay() {
    const prev = mobileDate.subtract(1, "day");
    if (prev.isBefore(today, "day")) return;
    setMobileDate(prev);
  }

  function nextDay() {
    const next = mobileDate.add(1, "day");
    if (next.isAfter(maxDate, "day")) return;
    setMobileDate(next);
  }

  function updateSelection(newSel) {
    setSelection(newSel);

    if (onChange) {
      onChange(newSel);
    }
  }

  function handleCellClick(date, hour) {
    const isOutOfRange =
      date.isBefore(today, "day") || date.isAfter(maxDate, "day");
    const isPast = isPastSlot(date, hour);
    const isBooked = isBookedSlot(date, hour);

    if (isOutOfRange || isPast || isBooked) return;

    if (!selection) {
      updateSelection({ date, startHour: hour, endHour: hour + 1 });
      return;
    }

    if (!date.isSame(selection.date, "day")) {
      updateSelection({ date, startHour: hour, endHour: hour + 1 });
      return;
    }

    const s = selection.startHour;
    const e = selection.endHour;

    if (hour === s - 1) {
      if (isPastSlot(date, hour) || isBookedSlot(date, hour)) return;
      updateSelection({ date, startHour: hour, endHour: e });
      return;
    }

    if (hour === e) {
      if (isPastSlot(date, hour) || isBookedSlot(date, hour)) return;
      updateSelection({ date, startHour: s, endHour: e + 1 });
      return;
    }

    if (hour >= s && hour < e) {
      updateSelection({ date, startHour: hour, endHour: hour + 1 });
      return;
    }

    updateSelection({ date, startHour: hour, endHour: hour + 1 });
  }

  function clearSelection() {
    updateSelection(null);
  }

  return (
    <div className="time-slot-selector">
      <div className="time-slot-header">
        {isMobile ? (
          <>
            <div className="controls">
              <button
                type="button"
                onClick={prevDay}
                disabled={mobileDate.isSame(today, "day")}
              >
                Prev
              </button>

              <button
                type="button"
                onClick={nextDay}
                disabled={mobileDate.isSame(maxDate, "day")}
              >
                Next
              </button>
            </div>

            <div className="time-slot-title">
              <div>{mobileDate.format("dddd")}</div>
              <div>{mobileDate.format("DD/MM/YYYY")}</div>
            </div>

            <div className="controls">
              <button type="button" onClick={clearSelection}>
                Clear
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="controls">
              <button
                type="button"
                onClick={prevWeek}
                disabled={
                  weekStart.isSame(minWeekStart, "day") ||
                  weekStart.isBefore(minWeekStart, "day")
                }
              >
                Prev
              </button>

              <button
                type="button"
                onClick={nextWeek}
                disabled={weekStart.add(7, "day").isAfter(maxWeekStart, "day")}
              >
                Next
              </button>
            </div>

            <div className="time-slot-title">
              {weekStart.format("DD/MM")} - {weekStart.add(6, "day").format("DD/MM")}
            </div>

            <div className="controls">
              <button type="button" onClick={clearSelection}>
                Clear
              </button>
            </div>
          </>
        )}
      </div>

      <div className="time-slot-table-wrapper">
        <table className={isMobile ? "mobile-table" : ""}>
          <thead>
            <tr>
              <th>Time</th>
              {days.map((d) => (
                <th key={d.format("YYYY-MM-DD")}>
                  <div>{d.format("ddd")}</div>
                  <div>{d.format("DD/MM")}</div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {hours.map((h) => (
              <tr key={h}>
                <td>
                  {`${String(h).padStart(2, "0")}:00 - ${String(h + 1).padStart(
                    2,
                    "0"
                  )}:00`}
                </td>

                {days.map((d) => {
                  const isOutOfRange =
                    d.isBefore(today, "day") || d.isAfter(maxDate, "day");
                  const isPast = isPastSlot(d, h);
                  const isDisabled = isOutOfRange || isPast;
                  const isBooked = isBookedSlot(d, h);

                  const isSelected =
                    selection &&
                    d.isSame(selection.date, "day") &&
                    h >= selection.startHour &&
                    h < selection.endHour;

                  let cellClass = "";

                  if (isDisabled) {
                    cellClass = "disabled";
                  } else if (isBooked) {
                    cellClass = "booked";
                  } else if (isSelected) {
                    cellClass = "selected";
                  }

                  return (
                    <td
                      key={`${d.format("YYYY-MM-DD")}-${h}`}
                      className={cellClass}
                      onClick={() =>
                        !isDisabled && !isBooked && handleCellClick(d, h)
                      }
                    >
                      {isDisabled
                        ? "-"
                        : isSelected
                        ? "Selected"
                        : isBooked
                        ? "Booked"
                        : ""}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="note">
        <span>Note: Select one or more consecutive time slots same day.</span>
      </div>
    </div>
  );
}