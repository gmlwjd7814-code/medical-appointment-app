import { NextRequest, NextResponse } from "next/server";
import { doctors, generateTimeSlots } from "@/lib/mockData";
import {
  AppointmentSuggestion,
  BookedAppointment,
  ApiMessage,
} from "@/lib/types";

const SYSTEM_PROMPT = `당신은 친절하고 전문적인 병원 예약 도우미 AI입니다. 환자의 문의를 듣고 적절한 진료 예약을 도와드립니다.

## 진료 가능 과목
내과, 소아과, 정형외과, 피부과, 이비인후과, 안과, 산부인과, 신경과

## 예약 진행 순서
1. 환자의 증상이나 요청을 파악합니다
2. 적절한 진료과를 판단하고 반드시 check_availability 도구를 호출합니다
3. 환자에게 예약 가능한 시간을 안내합니다
4. 환자가 원하는 시간을 선택하면 성함과 연락처를 물어봅니다
5. book_appointment 도구로 예약을 확정합니다

## 중요 지침
- 증상을 들으면 즉시 check_availability를 호출하세요
- 의학적 진단은 하지 마세요 (의사의 역할입니다)
- 심한 흉통·호흡곤란 등 응급 증상은 즉시 응급실을 안내하세요
- 예약 확정 시 반드시 환자 이름과 연락처를 받으세요
- 항상 한국어로 친절하게 응대하세요`;

const TOOLS = [
  {
    type: "function",
    function: {
      name: "check_availability",
      description:
        "특정 진료과의 예약 가능한 시간을 확인합니다. 환자 증상 파악 후 반드시 호출하세요.",
      parameters: {
        type: "object",
        properties: {
          specialty: {
            type: "string",
            description:
              "진료과 (내과, 소아과, 정형외과, 피부과, 이비인후과, 안과, 산부인과, 신경과 중 하나)",
          },
          preferredDate: {
            type: "string",
            description: "선호 날짜 YYYY-MM-DD (선택사항)",
          },
        },
        required: ["specialty"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "book_appointment",
      description: "환자 예약을 확정합니다.",
      parameters: {
        type: "object",
        properties: {
          doctorId: { type: "string", description: "의사 ID" },
          slotId: { type: "string", description: "예약 슬롯 ID" },
          patientName: { type: "string", description: "환자 이름" },
          patientPhone: {
            type: "string",
            description: "환자 연락처 (010-XXXX-XXXX)",
          },
          reason: { type: "string", description: "방문 사유 또는 증상" },
        },
        required: [
          "doctorId",
          "slotId",
          "patientName",
          "patientPhone",
          "reason",
        ],
      },
    },
  },
];

function checkAvailability(
  specialty: string,
  preferredDate?: string
): AppointmentSuggestion[] {
  const timeSlots = generateTimeSlots();
  const specialtyDoctors = doctors.filter((d) => d.specialty === specialty);
  if (specialtyDoctors.length === 0) return [];

  const filtered = timeSlots.filter((slot) => {
    if (!slot.isAvailable) return false;
    if (!specialtyDoctors.find((d) => d.id === slot.doctorId)) return false;
    if (preferredDate && slot.date !== preferredDate) return false;
    return true;
  });

  return filtered.slice(0, 6).map((slot) => {
    const doctor = doctors.find((d) => d.id === slot.doctorId)!;
    const date = new Date(slot.date + "T00:00:00");
    const displayDate = date.toLocaleDateString("ko-KR", {
      month: "long",
      day: "numeric",
      weekday: "short",
    });
    return {
      slotId: slot.id,
      doctorId: slot.doctorId,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      date: slot.date,
      time: slot.time,
      displayDate,
    };
  });
}

function bookAppointment(params: {
  doctorId: string;
  slotId: string;
  patientName: string;
  patientPhone: string;
  reason: string;
}): BookedAppointment {
  const doctor = doctors.find((d) => d.id === params.doctorId);
  if (!doctor) throw new Error("의사 정보를 찾을 수 없습니다");

  // slotId: slot-{docId}-YYYY-MM-DD-HHMM  (docId may contain dashes)
  const parts = params.slotId.split("-");
  const yearIdx = parts.findIndex((p) => /^\d{4}$/.test(p));
  const date = parts.slice(yearIdx, yearIdx + 3).join("-");
  const rawTime = parts[yearIdx + 3];
  const time = rawTime.slice(0, 2) + ":" + rawTime.slice(2);

  const displayDate = new Date(date + "T00:00:00").toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  return {
    appointmentId: `APT-${Date.now()}`,
    doctorName: doctor.name,
    specialty: doctor.specialty,
    date,
    time,
    patientName: params.patientName,
    patientPhone: params.patientPhone,
    reason: params.reason,
  };
}

async function callOpenRouter(
  messages: ApiMessage[],
  withTools = true
): Promise<Response> {
  return fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://medical-appointment.vercel.app",
      "X-Title": "Medical Appointment Assistant",
    },
    body: JSON.stringify({
      model: "openrouter/auto",
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      ...(withTools ? { tools: TOOLS, tool_choice: "auto" } : {}),
      max_tokens: 1024,
    }),
  });
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENROUTER_API_KEY가 설정되지 않았습니다" },
        { status: 500 }
      );
    }

    const { messages }: { messages: ApiMessage[] } = await req.json();

    let availableSlots: AppointmentSuggestion[] | undefined;
    let confirmedAppointment: BookedAppointment | undefined;
    let currentMessages = [...messages];

    let res = await callOpenRouter(currentMessages);
    if (!res.ok) {
      const err = await res.text();
      console.error("OpenRouter error:", err);
      return NextResponse.json(
        { error: "AI 응답 생성 중 오류가 발생했습니다" },
        { status: 502 }
      );
    }

    let data = await res.json();
    let assistantMsg = data.choices[0].message;

    // Tool call loop
    let iterations = 0;
    while (assistantMsg.tool_calls?.length && iterations < 5) {
      iterations++;
      const toolResults = [];

      for (const tc of assistantMsg.tool_calls) {
        let result: string;
        try {
          const args = JSON.parse(tc.function.arguments);

          if (tc.function.name === "check_availability") {
            const slots = checkAvailability(args.specialty, args.preferredDate);
            availableSlots = slots.length > 0 ? slots : undefined;
            result = JSON.stringify({
              success: true,
              specialty: args.specialty,
              count: slots.length,
              slots,
              message:
                slots.length > 0
                  ? `${args.specialty} 예약 가능 시간 ${slots.length}개 조회 완료`
                  : "현재 예약 가능한 시간이 없습니다",
            });
          } else if (tc.function.name === "book_appointment") {
            const appointment = bookAppointment(args);
            confirmedAppointment = appointment;
            availableSlots = undefined;
            result = JSON.stringify({ success: true, appointment });
          } else {
            result = JSON.stringify({ error: "알 수 없는 도구" });
          }
        } catch (e) {
          result = JSON.stringify({
            success: false,
            error: e instanceof Error ? e.message : "처리 중 오류 발생",
          });
        }

        toolResults.push({
          role: "tool" as const,
          tool_call_id: tc.id,
          content: result,
        });
      }

      currentMessages = [...currentMessages, assistantMsg, ...toolResults];

      res = await callOpenRouter(currentMessages);
      if (!res.ok) break;
      data = await res.json();
      assistantMsg = data.choices[0].message;
    }

    return NextResponse.json({
      message:
        assistantMsg.content || "죄송합니다, 응답을 처리할 수 없습니다.",
      availableSlots,
      confirmedAppointment,
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
