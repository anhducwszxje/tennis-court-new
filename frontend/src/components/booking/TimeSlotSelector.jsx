import React, { useState, useEffect } from "react";
import dayjs from "dayjs";
import { checkAvailable, createBooking } from "../../services/bookingAPI.js";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";

// Thay đổi import sang file CSS mới
import "./TimeSlotSelector.css";

dayjs.extend(isSameOrBefore);

export default function TimeSlotSelector({ onChange, courtId }) {
  const SLOT_START = 6;
  const SLOT_END = 22; // exclusive
  const today = dayjs().startOf("day");
  const maxDate = dayjs().add(2, "month").endOf("day");

  const [weekStart, setWeekStart] = useState(() => {
    // start from current week's Monday (or current day)
    const start = dayjs().startOf("week");
    // make sure weekStart does not start after maxDate
    const maxWeekStart = maxDate.startOf("week");
    return start.isAfter(maxWeekStart) ? maxWeekStart : start;
  });

  const [selection, setSelection] = useState(null);
  const [bookedRanges, setBookedRanges] = useState([]); // [{start: dayjs, end: dayjs}, ...]

  const hours = [];
  for (let h = SLOT_START; h < SLOT_END; h++) hours.push(h);

  const days = [];
  for (let i = 0; i < 7; i++) days.push(weekStart.add(i, "day"));

  const maxWeekStart = maxDate.startOf("week");
  const minWeekStart = today.startOf("day");

  // Fetch booked ranges for displayed days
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
          // query the backend for any bookings overlapping this full day
          const dateStr = d.format("YYYY-MM-DD");
          try {
            const res = await checkAvailable(courtId, dateStr, "00:00", "23:59");
            if (Array.isArray(res)) {
              for (const b of res) {
                // b.startTime / b.endTime expected as ISO strings
                const s = dayjs(b.startTime);
                const e = dayjs(b.endTime);
                collected.push({ start: s, end: e });
              }
            }
          } catch (e) {
            // ignore per-day errors, continue
            console.warn('Failed to fetch bookings for', dateStr, e);
          }
        }

        if (mounted) setBookedRanges(collected);
      } catch (e) {
        console.error('Failed to load booked ranges', e);
        if (mounted) setBookedRanges([]);
      }
    }

    loadBooked();
    return () => { mounted = false; };
  }, [courtId, weekStart]);

  function prevWeek() {
    const prev = weekStart.subtract(7, "day");
    setWeekStart(prev);
  }

  function nextWeek() {
    const next = weekStart.add(7, "day");
    if (next.isAfter(maxWeekStart, "day")) return;
    setWeekStart(next);
  }

  function updateSelection(newSel) {
    setSelection(newSel);
    if (onChange) {
      onChange(newSel);
    }
  }

  function handleCellClick(date, hour) {
    // disabled range
    if (date.isBefore(today, "day") || date.isAfter(maxDate, "day")) return;

    // don't allow clicking booked slots
    const cellStart = dayjs(date.format("YYYY-MM-DD") + `T${String(hour).padStart(2, "0")}:00`);
    const cellEnd = cellStart.add(1, 'hour');
    const overlapped = bookedRanges.some(b => cellStart.isBefore(b.end) && cellEnd.isAfter(b.start));
    if (overlapped) return;

    if (!selection) {
      updateSelection({ date, startHour: hour, endHour: hour + 1 });
      return;
    }

    // different day => reset to clicked slot
    if (!date.isSame(selection.date, "day")) {
      updateSelection({ date, startHour: hour, endHour: hour + 1 });
      return;
    }

    const s = selection.startHour;
    const e = selection.endHour; // exclusive

    if (hour === s - 1) {
      // extend backward
      updateSelection({ date, startHour: hour, endHour: e });
      return;
    }
    if (hour === e) {
      // extend forward
      updateSelection({ date, startHour: s, endHour: e + 1 });
      return;
    }

    if (hour >= s && hour < e) {
      // clicked inside selection -> collapse to single slot at that hour
      updateSelection({ date, startHour: hour, endHour: hour + 1 });
      return;
    }

    // Non-adjacent click -> reset to single slot (prevent discontinuous selection)
    updateSelection({ date, startHour: hour, endHour: hour + 1 });
  }

  function clearSelection() {
    updateSelection(null);
  }

  return (
    <div className="time-slot-selector">
      
      {/* Header Controls */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "12px" }}>
        <div className="controls">
          <button 
            type="button" 
            onClick={prevWeek} 
            disabled={weekStart.isBefore(minWeekStart, "day") || weekStart.isSame(minWeekStart, "day")}
          >
            Prev
          </button>
          <button 
            type="button" 
            onClick={nextWeek} 
            disabled={weekStart.isAfter(maxWeekStart, "day")}
          >
            Next
          </button>
        </div>
        
        <div style={{ fontWeight: 600 }}>
          {weekStart.format("DD/MM")} - {weekStart.add(6, "day").format("DD/MM")}
        </div>
        
        <div className="controls">
          <button type="button" onClick={clearSelection}>Clear</button>
        </div>
      </div>

      {/* Grid Table */}
      <div style={{ overflowX: "auto" }}>
        <table>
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
                <td>{`${String(h).padStart(2, "0")}:00 - ${String(h + 1).padStart(2, "0")}:00`}</td>
                 {days.map((d) => {
                   const isDisabled = d.isBefore(today, "day") || d.isAfter(maxDate, "day");
                   const isSelected = selection && d.isSame(selection.date, "day") && h >= selection.startHour && h < selection.endHour;
                   const cellStart = dayjs(d.format("YYYY-MM-DD") + `T${String(h).padStart(2, "0")}:00`);
                   const cellEnd = cellStart.add(1, 'hour');
                   const isBooked = bookedRanges.some(b => cellStart.isBefore(b.end) && cellEnd.isAfter(b.start));
                   
                   // Determine CSS Class based on state
                   let cellClass = "";
                   if (isDisabled) cellClass = "disabled";
                   else if (isBooked) cellClass = "booked";
                   else if (isSelected) cellClass = "selected";

                   return (
                     <td
                       key={d.format("YYYY-MM-DD") + "-" + h}
                       className={cellClass}
                       onClick={() => !isDisabled && !isBooked && handleCellClick(d, h)}
                     >
                       {isDisabled ? "-" : isSelected ? "Selected" : isBooked ? "Booked" : ""}
                     </td>
                   );
                 })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer Note */}
      <div className="note">
        <span>Note: Select one or more consecutive time slots (same day).</span>
      </div>
      
    </div>
  );
}