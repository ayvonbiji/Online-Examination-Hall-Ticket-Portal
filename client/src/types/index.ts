export interface Candidate {
  id: number;
  registration_number: string;
  roll_number: string;
  name: string;
  dob: string;
  email: string | null;
  phone: string | null;
  photo_path: string | null;
  signature_path: string | null;
  exam_id: number | null;
  centre_id: number | null;
  exam_name?: string;
  centre_name?: string;
  ticket_number?: string | null;
  ticket_generated_at?: string | null;
  created_at?: string;
}

export interface Exam {
  id: number;
  name: string;
  exam_date: string;
  exam_time: string;
  reporting_time: string;
  duration: string | null;
  exam_type: string;
  status: string;
}

export interface ExamCentre {
  id: number;
  name: string;
  address: string;
  city: string | null;
  state: string | null;
}

export interface HallTicketRecord {
  id: number;
  ticket_number: string;
  qr_data: string;
  barcode_data: string;
  generated_at: string;
}

export interface HallTicketPayload {
  candidate: Candidate;
  exam: Exam | null;
  centre: ExamCentre | null;
  ticket: HallTicketRecord | null;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: number;
  created_at: string;
}

export interface Instruction {
  id: number;
  content: string;
  sort_order: number;
}

export interface AdminUser {
  id: number;
  username: string;
  name: string;
}

export interface Stats {
  totalCandidates: number;
  totalExams: number;
  hallTicketsGenerated: number;
  registeredToday: number;
  unreadMessages: number;
}
