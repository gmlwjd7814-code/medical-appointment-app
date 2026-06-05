"use client";

import Image from "next/image";
import { Calendar, Clock } from "lucide-react";
import { AppointmentSuggestion } from "@/lib/types";
import { doctors } from "@/lib/mockData";

interface AppointmentSlotsProps {
  slots: AppointmentSuggestion[];
  onSelect: (slot: AppointmentSuggestion) => void;
}

export default function AppointmentSlots({ slots, onSelect }: AppointmentSlotsProps) {
  if (slots.length === 0) {
    return (
      <div className="mt-3 p-3 bg-gray-50 rounded-xl text-sm text-gray-500 text-center">
        현재 예약 가능한 시간이 없습니다
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-2 animate-slide-up">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1">
        <Calendar className="w-3 h-3" />
        예약 가능한 시간 선택
      </p>
      <div className="grid grid-cols-1 gap-2">
        {slots.map((slot) => {
          const doctor = doctors.find((d) => d.id === slot.doctorId);
          const colorClass = doctor?.colorClass ?? "bg-blue-500";
          const hasPhoto = !!doctor?.photoPath;

          return (
            <button
              key={slot.slotId}
              onClick={() => onSelect(slot)}
              className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-xl hover:border-blue-400 hover:shadow-md transition-all text-left group"
            >
              {/* 의사 아바타 */}
              <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 border-2 border-gray-100 group-hover:border-blue-300 transition-colors">
                {hasPhoto ? (
                  <Image
                    src={doctor!.photoPath!}
                    alt={slot.doctorName}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className={`w-full h-full ${colorClass} flex items-center justify-center text-white font-bold text-base`}>
                    {slot.doctorName.charAt(0)}
                  </div>
                )}
              </div>

              {/* 의사 정보 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-bold text-gray-800 group-hover:text-blue-700">
                    {slot.doctorName}
                  </span>
                  {doctor?.title && (
                    <span className="text-xs text-gray-400">{doctor.title}</span>
                  )}
                </div>
                <p className="text-xs text-blue-600">{slot.specialty}</p>
                {doctor?.description && (
                  <p className="text-xs text-gray-400 truncate">{doctor.description}</p>
                )}
              </div>

              {/* 날짜·시간 */}
              <div className="text-right flex-shrink-0">
                <p className="text-xs text-gray-500">{slot.displayDate}</p>
                <p className="text-sm font-bold text-blue-600 flex items-center gap-0.5 justify-end">
                  <Clock className="w-3 h-3" />
                  {slot.time}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
