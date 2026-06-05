import { Stethoscope, Phone } from "lucide-react";
import ChatWindow from "@/components/ChatWindow";

const DEPARTMENTS = [
  { name: "내과", icon: "🩺" },
  { name: "소아과", icon: "👶" },
  { name: "정형외과", icon: "🦴" },
  { name: "피부과", icon: "✨" },
  { name: "이비인후과", icon: "👂" },
  { name: "안과", icon: "👁" },
  { name: "산부인과", icon: "🌸" },
  { name: "신경과", icon: "🧠" },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-blue-100 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">
                진료 예약 도우미
              </h1>
              <p className="text-xs text-blue-600 leading-tight">
                AI Medical Appointment Assistant
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1 text-sm text-gray-500">
            <Phone className="w-4 h-4" />
            <span>대표번호: 1588-0000</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 flex gap-6">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col gap-4 w-64 flex-shrink-0">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3">
              <h2 className="text-sm font-bold text-white">진료 안내</h2>
            </div>
            <div className="p-2">
              {DEPARTMENTS.map((dep) => (
                <div
                  key={dep.name}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-blue-50 transition-colors"
                >
                  <span className="text-lg">{dep.icon}</span>
                  <span className="text-sm text-gray-700">{dep.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
            <p className="text-xs font-bold text-amber-700">진료 시간</p>
            <div className="text-xs text-amber-600 space-y-1">
              <p>평일 오전 09:00 – 12:00</p>
              <p>평일 오후 14:00 – 17:00</p>
              <p className="text-amber-400">주말 · 공휴일 휴진</p>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
            <p className="text-xs font-bold text-red-600 mb-1">응급 안내</p>
            <p className="text-xs text-red-500">
              심한 흉통·호흡곤란 등 응급 상황은 즉시{" "}
              <strong>119</strong>에 연락하세요.
            </p>
          </div>
        </aside>

        {/* Chat area */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[70vh] max-h-[80vh]">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-gray-500">AI 상담 중</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <ChatWindow />
          </div>
        </div>
      </main>

      <footer className="text-center py-4 text-xs text-gray-400">
        본 서비스는 예약 안내용입니다. 의학적 진단은 전문 의사에게 문의하세요.
      </footer>
    </div>
  );
}
