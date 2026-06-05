"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import { Send, Loader2, RotateCcw } from "lucide-react";
import MessageBubble from "./MessageBubble";
import { UIMessage, ApiMessage, AppointmentSuggestion } from "@/lib/types";

const WELCOME: UIMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "안녕하세요! 저는 진료 예약 도우미입니다.\n\n어떤 증상이 있으시거나 어느 진료과 예약이 필요하신지 말씀해 주시면, 가능한 시간을 안내해 드리겠습니다.\n\n예) \"배가 자주 아파요\", \"아이 예방접종 하려고요\", \"무릎이 아픈데 정형외과 예약하고 싶어요\"",
  timestamp: new Date(),
};

const QUICK_INQUIRIES = [
  "감기 증상이 있어요",
  "아이 소아과 예약하고 싶어요",
  "무릎이 아파요",
  "피부 트러블이 있어요",
];

export default function ChatWindow() {
  const [messages, setMessages] = useState<UIMessage[]>([WELCOME]);
  const [history, setHistory] = useState<ApiMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text: string) {
    if (!text.trim() || isLoading) return;

    const userMsg: UIMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
    };

    const newHistory: ApiMessage[] = [
      ...history,
      { role: "user", content: text.trim() },
    ];

    setMessages((prev) => [...prev, userMsg]);
    setHistory(newHistory);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newHistory }),
      });

      const data = await res.json();

      if (data.error) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            content: `오류가 발생했습니다: ${data.error}`,
            timestamp: new Date(),
          },
        ]);
        return;
      }

      const assistantMsg: UIMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.message,
        availableSlots: data.availableSlots,
        confirmedAppointment: data.confirmedAppointment,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setHistory((prev) => [
        ...prev,
        { role: "assistant", content: data.message },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: "네트워크 오류가 발생했습니다. 다시 시도해 주세요.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  }

  function handleSlotSelect(slot: AppointmentSuggestion) {
    const text = `[슬롯 ID: ${slot.slotId}] ${slot.doctorName} 선생님(${slot.specialty}) ${slot.displayDate} ${slot.time} 으로 예약하겠습니다.`;
    sendMessage(text);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function resetChat() {
    setMessages([{ ...WELCOME, id: `welcome-${Date.now()}`, timestamp: new Date() }]);
    setHistory([]);
    setInput("");
  }

  return (
    <div className="flex flex-col h-full">
      {/* Message area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            onSlotSelect={handleSlotSelect}
          />
        ))}

        {isLoading && (
          <div className="flex gap-3 animate-fade-in">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm">
              AI
            </div>
            <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 text-gray-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">응답 생성 중...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick inquiry chips */}
      {messages.length === 1 && (
        <div className="px-4 pb-2 flex flex-wrap gap-2">
          {QUICK_INQUIRIES.map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-full px-3 py-1.5 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="border-t border-gray-100 bg-white px-4 py-3">
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="증상이나 문의 사항을 입력하세요..."
            disabled={isLoading}
            className="flex-1 resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all max-h-32 disabled:opacity-50"
            style={{ minHeight: "48px" }}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white flex items-center justify-center transition-colors flex-shrink-0 shadow-sm"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </form>
        <div className="flex justify-between items-center mt-2">
          <p className="text-xs text-gray-400">Enter로 전송 · Shift+Enter로 줄바꿈</p>
          <button
            onClick={resetChat}
            className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            대화 초기화
          </button>
        </div>
      </div>
    </div>
  );
}
