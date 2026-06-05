"use client";

import { UIMessage } from "@/lib/types";
import AppointmentSlots from "./AppointmentSlots";
import BookingConfirmation from "./BookingConfirmation";
import { AppointmentSuggestion } from "@/lib/types";

interface MessageBubbleProps {
  message: UIMessage;
  onSlotSelect: (slot: AppointmentSuggestion) => void;
}

export default function MessageBubble({ message, onSlotSelect }: MessageBubbleProps) {
  const isUser = message.role === "user";

  const timeStr = message.timestamp.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (isUser) {
    return (
      <div className="flex justify-end animate-fade-in">
        <div className="max-w-[75%]">
          <div className="bg-blue-600 text-white px-4 py-3 rounded-2xl rounded-tr-sm shadow-sm">
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          </div>
          <p className="text-xs text-gray-400 text-right mt-1 px-1">{timeStr}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 animate-fade-in">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-1 shadow-sm">
        AI
      </div>
      <div className="max-w-[80%]">
        <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100">
          {message.content && (
            <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
              {message.content}
            </p>
          )}
          {message.availableSlots && (
            <AppointmentSlots
              slots={message.availableSlots}
              onSelect={onSlotSelect}
            />
          )}
          {message.confirmedAppointment && (
            <BookingConfirmation appointment={message.confirmedAppointment} />
          )}
        </div>
        <p className="text-xs text-gray-400 mt-1 px-1">{timeStr}</p>
      </div>
    </div>
  );
}
