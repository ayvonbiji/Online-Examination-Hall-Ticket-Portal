import { db } from "../db";
import { generateBarcodeDataUrl, generateQrDataUrl, buildTicketNumber } from "./codes";

export interface CandidateRow {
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
}

export async function ensureHallTicket(candidate: CandidateRow) {
  let ticket = db
    .prepare("SELECT * FROM hall_tickets WHERE candidate_id = ?")
    .get(candidate.id) as
    | { id: number; ticket_number: string; qr_data: string; barcode_data: string; generated_at: string }
    | undefined;

  if (!ticket) {
    const ticketNumber = buildTicketNumber(candidate.registration_number);
    const qrPayload = JSON.stringify({
      reg: candidate.registration_number,
      roll: candidate.roll_number,
      name: candidate.name,
      ticket: ticketNumber
    });
    const [qr_data, barcode_data] = await Promise.all([
      generateQrDataUrl(qrPayload),
      generateBarcodeDataUrl(candidate.registration_number)
    ]);

    db.prepare(
      `INSERT INTO hall_tickets (candidate_id, ticket_number, qr_data, barcode_data)
       VALUES (?, ?, ?, ?)`
    ).run(candidate.id, ticketNumber, qr_data, barcode_data);

    ticket = db
      .prepare("SELECT * FROM hall_tickets WHERE candidate_id = ?")
      .get(candidate.id) as typeof ticket;
  }

  return ticket!;
}

export function buildFullHallTicketPayload(candidateId: number) {
  const candidate = db
    .prepare("SELECT * FROM candidates WHERE id = ?")
    .get(candidateId) as CandidateRow | undefined;
  if (!candidate) return null;

  const exam = candidate.exam_id
    ? (db.prepare("SELECT * FROM exams WHERE id = ?").get(candidate.exam_id) as any)
    : null;
  const centre = candidate.centre_id
    ? (db.prepare("SELECT * FROM exam_centres WHERE id = ?").get(candidate.centre_id) as any)
    : null;
  const ticket = db
    .prepare("SELECT * FROM hall_tickets WHERE candidate_id = ?")
    .get(candidateId) as any;

  return { candidate, exam, centre, ticket };
}
