"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { X, Calendar, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";

const CustomDatePicker = ({
    id,
    required,
    value = "",
    onChange,
    placeholder,
    className = "",
    name,
    error,
    min,
    max,
    ...props
}) => {
    const [showCalendar, setShowCalendar] = useState(false);
    const [calendarViewDate, setCalendarViewDate] = useState(new Date());
    const [calendarPickerMode, setCalendarPickerMode] = useState("days"); // "days" | "months" | "years"
    const [manualDateText, setManualDateText] = useState("");
    const calendarContainerRef = useRef(null);
    const dropdownRef = useRef(null);

    const [dropdownStyle, setDropdownStyle] = useState({});

    const updateDropdownPosition = useCallback(() => {
        if (showCalendar && calendarContainerRef.current) {
            const rect = calendarContainerRef.current.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            const spaceAbove = rect.top;
            const dropdownHeight = 350;
            const dropdownWidth = 260;

            let leftPos = rect.left;
            if (leftPos + dropdownWidth > window.innerWidth) {
                leftPos = window.innerWidth - dropdownWidth - 16;
            }
            if (leftPos < 16) leftPos = 16;

            if (spaceBelow < dropdownHeight && spaceAbove > spaceBelow) {
                setDropdownStyle({
                    position: "fixed",
                    bottom: window.innerHeight - rect.top + 6,
                    left: leftPos,
                    width: dropdownWidth,
                    zIndex: 100050,
                });
            } else {
                setDropdownStyle({
                    position: "fixed",
                    top: rect.bottom + 6,
                    left: leftPos,
                    width: dropdownWidth,
                    zIndex: 100050,
                });
            }
        }
    }, [showCalendar]);

    useLayoutEffect(() => {
        if (showCalendar) {
            updateDropdownPosition();
        }
    }, [showCalendar, updateDropdownPosition]);

    useEffect(() => {
        if (showCalendar) {
            updateDropdownPosition();
            window.addEventListener("scroll", updateDropdownPosition, true);
            window.addEventListener("resize", updateDropdownPosition);
            return () => {
                window.removeEventListener("scroll", updateDropdownPosition, true);
                window.removeEventListener("resize", updateDropdownPosition);
            };
        }
    }, [showCalendar, updateDropdownPosition]);

    const parseLocalDate = useCallback((val) => {
        if (!val) return null;
        if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}/.test(val)) {
            const [y, m, d] = val.split("T")[0].split("-").map(Number);
            return new Date(y, m - 1, d);
        }
        const d = new Date(val);
        return isNaN(d.getTime()) ? null : d;
    }, []);

    useEffect(() => {
        if (value) {
            const parsed = parseLocalDate(value);
            if (parsed) {
                setCalendarViewDate(parsed);
                const dd = String(parsed.getDate()).padStart(2, "0");
                const mm = String(parsed.getMonth() + 1).padStart(2, "0");
                const yyyy = parsed.getFullYear();
                setManualDateText(`${dd}-${mm}-${yyyy}`);
            } else {
                setManualDateText("");
            }
        } else {
            setManualDateText("");
        }
    }, [value, parseLocalDate]);

    useEffect(() => {
        if (!showCalendar) return;
        const handleOutsideClick = (e) => {
            const isOutsideContainer =
                calendarContainerRef.current && !calendarContainerRef.current.contains(e.target);
            const isOutsideDropdown =
                dropdownRef.current && !dropdownRef.current.contains(e.target);

            if (isOutsideContainer && isOutsideDropdown) {
                setShowCalendar(false);
                setCalendarPickerMode("days");
                if (value) {
                    const d = parseLocalDate(value);
                    if (d) {
                        const dd = String(d.getDate()).padStart(2, "0");
                        const mm = String(d.getMonth() + 1).padStart(2, "0");
                        const yyyy = d.getFullYear();
                        setManualDateText(`${dd}-${mm}-${yyyy}`);
                    }
                } else {
                    setManualDateText("");
                }
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, [showCalendar, value, parseLocalDate]);

    const months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
    ];

    const year = calendarViewDate.getFullYear();
    const month = calendarViewDate.getMonth();
    const yearsList = Array.from({ length: 111 }, (_, i) => 1940 + i);
    const totalDays = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay();

    const handlePrevMonth = () => {
        setCalendarViewDate(new Date(year, month - 1, 1));
    };

    const handleNextMonth = () => {
        setCalendarViewDate(new Date(year, month + 1, 1));
    };

    const handleSelectDay = (dayNum, targetYear = year, targetMonth = month) => {
        const yyyy = String(targetYear);
        const mm = String(targetMonth + 1).padStart(2, "0");
        const dd = String(dayNum).padStart(2, "0");
        const dateStr = `${yyyy}-${mm}-${dd}`;
        if (onChange) {
            onChange({
                target: {
                    name: name || id,
                    value: dateStr,
                },
            });
        }
        setManualDateText(`${dd}-${mm}-${yyyy}`);
        setShowCalendar(false);
    };

    const handleManualDateChange = (e) => {
        const val = e.target.value;
        setManualDateText(val);

        const triggerChange = (dateStr) => {
            if (onChange) {
                onChange({
                    target: {
                        name: name || id,
                        value: dateStr,
                    },
                    preventDefault: () => {},
                    stopPropagation: () => {},
                });
            }
        };

        if (!val || !val.trim()) {
            triggerChange("");
            return;
        }

        const trimmed = val.trim();
        const cleanedVal = trimmed.replace(/[\/.\s]/g, "-");

        const matchDMY = cleanedVal.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
        const matchYMD = cleanedVal.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
        const match8Digits = trimmed.match(/^(\d{2})(\d{2})(\d{4})$/);

        let parsedYear, parsedMonth, parsedDay;

        if (matchDMY) {
            parsedDay = parseInt(matchDMY[1], 10);
            parsedMonth = parseInt(matchDMY[2], 10);
            parsedYear = parseInt(matchDMY[3], 10);
        } else if (matchYMD) {
            parsedYear = parseInt(matchYMD[1], 10);
            parsedMonth = parseInt(matchYMD[2], 10);
            parsedDay = parseInt(matchYMD[3], 10);
        } else if (match8Digits) {
            parsedDay = parseInt(match8Digits[1], 10);
            parsedMonth = parseInt(match8Digits[2], 10);
            parsedYear = parseInt(match8Digits[3], 10);
        }

        if (parsedYear && parsedMonth && parsedDay) {
            const parsed = new Date(parsedYear, parsedMonth - 1, parsedDay);
            if (
                !isNaN(parsed.getTime()) &&
                parsedMonth >= 1 &&
                parsedMonth <= 12 &&
                parsedDay >= 1 &&
                parsedDay <= 31
            ) {
                const dateStr = `${parsedYear}-${String(parsedMonth).padStart(2, "0")}-${String(parsedDay).padStart(2, "0")}`;
                triggerChange(dateStr);
                setCalendarViewDate(parsed);
            }
        }
    };

    const dayCells = [];
    for (let i = 0; i < firstDayIndex; i++) {
        dayCells.push(<div key={`pad-${i}`} className="h-7 w-7" />);
    }
    for (let d = 1; d <= totalDays; d++) {
        const yyyy = String(year);
        const mm = String(month + 1).padStart(2, "0");
        const dd = String(d).padStart(2, "0");
        const dateStr = `${yyyy}-${mm}-${dd}`;
        const isSelected = value === dateStr;
        const today = new Date();
        const isToday =
            today.getDate() === d &&
            today.getMonth() === month &&
            today.getFullYear() === year;

        const isPastMin = min && dateStr < min;
        const isFutureMax = max && dateStr > max;
        const isDisabled = Boolean(isPastMin || isFutureMax);

        dayCells.push(
            <button
                key={`day-${d}`}
                type="button"
                disabled={isDisabled}
                onClick={(e) => {
                    e.preventDefault();
                    if (!isDisabled) handleSelectDay(d);
                }}
                className={`h-7 w-7 text-[11px] font-medium rounded-full flex items-center justify-center transition-all ${
                    isDisabled
                        ? "text-third/30 cursor-not-allowed opacity-40"
                        : isSelected
                          ? "bg-fourth text-white font-semibold shadow-sm scale-105 cursor-pointer"
                          : isToday
                            ? "border border-fourth text-fourth hover:bg-fourth/10 cursor-pointer"
                            : "text-primary hover:bg-primary/10 cursor-pointer"
                }`}
            >
                {d}
            </button>
        );
    }

    return (
        <div
            className="flex flex-col gap-1 w-full relative animate-in fade-in"
            ref={calendarContainerRef}
        >
            <div className="relative w-full">
                <input
                    type="text"
                    id={id}
                    placeholder={placeholder || "DD-MM-YYYY"}
                    required={required}
                    value={manualDateText}
                    onFocus={() => setShowCalendar(true)}
                    onClick={() => setShowCalendar(true)}
                    onChange={handleManualDateChange}
                    className={`${className} ${value ? "!pr-12" : "!pr-8"} text-primary placeholder:text-third cursor-pointer`}
                    {...props}
                />
                {value && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (onChange) onChange({ target: { name: name || id, value: "" } });
                            setManualDateText("");
                            setShowCalendar(false);
                        }}
                        className="absolute inset-y-0 right-7 flex items-center text-third hover:text-red-400 z-10 cursor-pointer"
                    >
                        <X size={13} />
                    </button>
                )}
                <div
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setShowCalendar((prev) => !prev);
                    }}
                    className="absolute inset-y-0 right-2.5 flex items-center cursor-pointer text-third hover:text-fourth transition-colors z-10"
                >
                    <Calendar size={15} />
                </div>
            </div>

            {showCalendar &&
                typeof document !== "undefined" &&
                createPortal(
                    <div
                        ref={dropdownRef}
                        data-datepicker-dropdown="true"
                        style={{ ...dropdownStyle, zIndex: 100050 }}
                        className="custom-datepicker-dropdown z-[100050] bg-secondary rounded-xl border border-third/30 shadow-2xl p-3 flex flex-col gap-2 animate-in fade-in duration-150 select-none text-primary"
                        onMouseDown={(e) => {
                            e.stopPropagation();
                        }}
                    >
                        {calendarPickerMode === "months" ? (
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between w-full pb-1.5 border-b border-third/20">
                                    <span className="text-[12px] font-bold text-primary">
                                        Select Month ({year})
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setCalendarPickerMode("days")}
                                        className="p-1 hover:bg-primary/10 rounded transition text-third hover:text-primary cursor-pointer"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                                <div className="grid grid-cols-3 gap-1.5 my-1">
                                    {months.map((m, idx) => (
                                        <button
                                            key={m}
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setCalendarViewDate(new Date(year, idx, 1));
                                                setCalendarPickerMode("days");
                                            }}
                                            className={`py-2 px-1 text-[11px] font-semibold rounded-md text-center transition cursor-pointer ${
                                                idx === month
                                                    ? "bg-fourth text-white font-bold shadow-sm"
                                                    : "bg-primary/5 text-primary hover:bg-fourth/15 hover:text-fourth"
                                            }`}
                                        >
                                            {m.slice(0, 3)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : calendarPickerMode === "years" ? (
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between w-full pb-1.5 border-b border-third/20">
                                    <span className="text-[12px] font-bold text-primary">
                                        Select Year
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setCalendarPickerMode("days")}
                                        className="p-1 hover:bg-primary/10 rounded transition text-third hover:text-primary cursor-pointer"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                                <div className="grid grid-cols-3 gap-1.5 max-h-[195px] overflow-y-auto custom-scrollbar overscroll-contain my-1 pr-1">
                                    {yearsList.map((y) => (
                                        <button
                                            key={y}
                                            type="button"
                                            ref={(el) => {
                                                if (el && y === year && calendarPickerMode === "years") {
                                                    el.scrollIntoView({
                                                        block: "center",
                                                        inline: "nearest",
                                                    });
                                                }
                                            }}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setCalendarViewDate(new Date(y, month, 1));
                                                setCalendarPickerMode("days");
                                            }}
                                            className={`py-1.5 px-2 text-[12px] font-semibold rounded-md text-center transition cursor-pointer ${
                                                y === year
                                                    ? "bg-fourth text-white font-bold shadow-sm scale-105"
                                                    : "bg-primary/5 text-primary hover:bg-fourth/15 hover:text-fourth"
                                            }`}
                                        >
                                            {y}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center justify-between w-full pb-1.5 border-b border-third/20 gap-1">
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handlePrevMonth();
                                        }}
                                        className="p-1 hover:bg-primary/10 rounded transition text-third hover:text-primary shrink-0 cursor-pointer"
                                    >
                                        <ChevronLeft size={15} />
                                    </button>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setCalendarPickerMode("months");
                                            }}
                                            className="flex items-center gap-1 text-[12px] font-bold text-primary bg-primary/5 hover:bg-fourth/15 hover:text-fourth border border-third/30 rounded px-2 py-0.5 transition cursor-pointer"
                                        >
                                            <span>{months[month]}</span>
                                            <ChevronDown size={12} className="text-third" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setCalendarPickerMode("years");
                                            }}
                                            className="flex items-center gap-1 text-[12px] font-bold text-primary bg-primary/5 hover:bg-fourth/15 hover:text-fourth border border-third/30 rounded px-2 py-0.5 transition cursor-pointer"
                                        >
                                            <span>{year}</span>
                                            <ChevronDown size={12} className="text-third" />
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleNextMonth();
                                        }}
                                        className="p-1 hover:bg-primary/10 rounded transition text-third hover:text-primary shrink-0 cursor-pointer"
                                    >
                                        <ChevronRight size={15} />
                                    </button>
                                </div>
                                <div className="grid grid-cols-7 gap-1 text-[10px] text-third font-bold text-center">
                                    <div>SU</div>
                                    <div>MO</div>
                                    <div>TU</div>
                                    <div>WE</div>
                                    <div>TH</div>
                                    <div>FR</div>
                                    <div>SA</div>
                                </div>
                                <div className="grid grid-cols-7 gap-1 justify-items-center">
                                    {dayCells}
                                </div>
                                <div className="flex items-center justify-end border-t border-third/20 pt-2 mt-1">
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            if (onChange)
                                                onChange({ target: { name: name || id, value: "" } });
                                            setManualDateText("");
                                            setShowCalendar(false);
                                            setCalendarPickerMode("days");
                                        }}
                                        className="text-[10px] text-red-400 font-bold hover:underline cursor-pointer"
                                    >
                                        CLEAR
                                    </button>
                                </div>
                            </>
                        )}
                    </div>,
                    document.body
                )}
        </div>
    );
};

export default CustomDatePicker;
