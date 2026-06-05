import { Doctor, TimeSlot } from "./types";

export const doctors: Doctor[] = [
  // ── 소화기내과 ──────────────────────────────────────────
  {
    id: "doc-gi-1",
    name: "이태영",
    title: "진료부장",
    specialty: "내과",
    description: "소화기내과 전문, 위·대장 내시경, 간질환",
    initial: "이",
    colorClass: "bg-blue-600",
    photoPath: "/doctors/lee-taeyoung.png",
  },
  {
    id: "doc-gi-2",
    name: "임원",
    title: "과장",
    specialty: "내과",
    description: "소화기내과 전문, 소화불량, 역류성 식도염",
    initial: "임",
    colorClass: "bg-blue-500",
    photoPath: "/doctors/lim-won.png",
  },
  {
    id: "doc-gi-3",
    name: "박상규",
    title: "과장",
    specialty: "내과",
    description: "소화기내과 전문, 염증성 장질환, 기능성 위장장애",
    initial: "박",
    colorClass: "bg-blue-400",
    photoPath: "/doctors/park-sanggyu.png",
  },
  {
    id: "doc-gi-4",
    name: "김동균",
    title: "과장",
    specialty: "내과",
    description: "소화기내과 전문, 췌장·담도 질환, 간경변",
    initial: "김",
    colorClass: "bg-indigo-500",
    photoPath: "/doctors/kim-donggyun.png",
  },
  // ── 기타 진료과 ─────────────────────────────────────────
  {
    id: "doc-ped-1",
    name: "이서연",
    title: "과장",
    specialty: "소아과",
    description: "영유아 발달, 소아 질환 전문",
    initial: "이",
    colorClass: "bg-emerald-500",
  },
  {
    id: "doc-orth-1",
    name: "박지훈",
    title: "과장",
    specialty: "정형외과",
    description: "관절, 척추, 스포츠 의학 전문",
    initial: "박",
    colorClass: "bg-amber-500",
  },
  {
    id: "doc-derm-1",
    name: "최수아",
    title: "과장",
    specialty: "피부과",
    description: "피부 질환, 미용 피부과 전문",
    initial: "최",
    colorClass: "bg-pink-500",
  },
  {
    id: "doc-ent-1",
    name: "정다은",
    title: "과장",
    specialty: "이비인후과",
    description: "귀, 코, 목 전문",
    initial: "정",
    colorClass: "bg-violet-500",
  },
  {
    id: "doc-eye-1",
    name: "강현우",
    title: "과장",
    specialty: "안과",
    description: "시력, 안질환 전문",
    initial: "강",
    colorClass: "bg-cyan-500",
  },
  {
    id: "doc-ob-1",
    name: "윤지민",
    title: "과장",
    specialty: "산부인과",
    description: "여성 건강, 산전 케어 전문",
    initial: "윤",
    colorClass: "bg-rose-500",
  },
  {
    id: "doc-neu-1",
    name: "임태양",
    title: "과장",
    specialty: "신경과",
    description: "두통, 어지러움, 신경 질환 전문",
    initial: "임",
    colorClass: "bg-indigo-500",
  },
];

const TIMES = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

function slotAvailable(docIdx: number, dayIdx: number, timeIdx: number): boolean {
  return (docIdx * 3 + dayIdx * 7 + timeIdx * 2) % 5 !== 0;
}

export function generateTimeSlots(): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let dayOffset = 0;
  let workDayCount = 0;

  while (workDayCount < 7) {
    dayOffset++;
    const date = new Date(today);
    date.setDate(today.getDate() + dayOffset);
    const dow = date.getDay();
    if (dow === 0 || dow === 6) continue;

    workDayCount++;
    const dateStr = date.toISOString().split("T")[0];

    doctors.forEach((doc, docIdx) => {
      TIMES.forEach((time, timeIdx) => {
        slots.push({
          id: `slot-${doc.id}-${dateStr}-${time.replace(":", "")}`,
          doctorId: doc.id,
          date: dateStr,
          time,
          duration: 30,
          isAvailable: slotAvailable(docIdx, workDayCount, timeIdx),
        });
      });
    });
  }

  return slots;
}
