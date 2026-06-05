export interface Doctor {
  id: string;
  name: string;
  title: string;
  specialty: string;
  description: string;
  initial: string;
  colorClass: string;
  photoPath?: string;
}

export interface TimeSlot {
  id: string;
  doctorId: string;
  date: string;
  time: string;
  duration: number;
  isAvailable: boolean;
}

export interface AppointmentSuggestion {
  slotId: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  displayDate: string;
}

export interface BookedAppointment {
  appointmentId: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  patientName: string;
  patientPhone: string;
  reason: string;
}

export interface UIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  availableSlots?: AppointmentSuggestion[];
  confirmedAppointment?: BookedAppointment;
  timestamp: Date;
}

export interface ApiMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  message: string;
  availableSlots?: AppointmentSuggestion[];
  confirmedAppointment?: BookedAppointment;
  error?: string;
}
