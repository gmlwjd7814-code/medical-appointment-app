"use client";

import Image from "next/image";
import { CheckCircle, Calendar, Clock, User, Phone, FileText } from "lucide-react";
import { BookedAppointment } from "@/lib/types";
import { doctors } from "@/lib/mockData";

interface BookingConfirmationProps {
  appointment: BookedAppointment;
}

export default function BookingConfirmation({ appointment }: BookingConfirmationProps) {
  const doctor = doctors.find((d) => d.name === appointment.doctorName);

  const displayDate = new Date(appointment.date + "T00:00:00").toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  return (
    <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-2xl overflow-hidden animate-slide-up">
      <div className="bg-emerald-500 px-4 py-3 flex items-center gap-2">
        <CheckCircle className="w-5 h-5 text-white" />
        <span className="text-white font-bold text-sm">예약 완료</span>
        <span className="ml-auto text-emerald-100 text-xs font-mono">
          {appointment.appointmentId}
        </span>
      </div>

      {/* 의사 프로필 */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-3 border-b border-emerald-100">
        <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-emerald-200 flex-shrink-0">
          {doctor?.photoPath ? (
            <Image
              src={doctor.photoPath}
              alt={appointment.doctorName}
              width={56}
              height={56}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div className={`w-full h-full ${doctor?.colorClass ?? "bg-blue-500"} flex items-center justify-center text-white font-bold text-lg`}>
              {appointment.doctorName.charAt(0)}
            </div>
          )}
        </div>
        <div>
          <p className="text-xs text-gray-500">{appointment.specialty}</p>
          <p className="font-bold text-gray-800">
            {appointment.doctorName}{" "}
            {doctor?.title && (
              <span className="text-sm font-normal text-gray-500">{doctor.title}</span>
            )}
          </p>
          {doctor?.description && (
            <p className="text-xs text-gray-400">{doctor.description}</p>
          )}
        </div>
      </div>

      <div className="p-4 space-y-2.5">
        <Row icon={<Calendar className="w-4 h-4 text-emerald-600" />} label="일시" value={displayDate} />
        <Row icon={<Clock className="w-4 h-4 text-emerald-600" />} label="시간" value={appointment.time} />
        <Row icon={<User className="w-4 h-4 text-emerald-600" />} label="환자명" value={appointment.patientName} />
        <Row icon={<Phone className="w-4 h-4 text-emerald-600" />} label="연락처" value={appointment.patientPhone} />
        <Row icon={<FileText className="w-4 h-4 text-emerald-600" />} label="방문 사유" value={appointment.reason} />
        <p className="text-xs text-emerald-600 pt-1">
          예약 변경·취소는 병원으로 문의하세요. 내원 30분 전 도착을 권장합니다.
        </p>
      </div>
    </div>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 flex-shrink-0">{icon}</span>
      <div>
        <span className="text-xs text-gray-500">{label}</span>
        <p className="text-sm font-medium text-gray-800">{value}</p>
      </div>
    </div>
  );
}
