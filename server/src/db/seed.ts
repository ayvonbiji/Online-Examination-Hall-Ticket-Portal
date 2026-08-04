import bcrypt from "bcryptjs";
import { db, initSchema } from "./index";

function seed() {
  initSchema();

  const adminCount = (db.prepare("SELECT COUNT(*) AS c FROM admins").get() as { c: number }).c;
  if (adminCount === 0) {
    const passwordHash = bcrypt.hashSync("Admin@123", 10);
    db.prepare(
      "INSERT INTO admins (username, password_hash, name) VALUES (?, ?, ?)"
    ).run("admin", passwordHash, "Portal Administrator");
    console.log("Created default admin -> username: admin | password: Admin@123");
  }

  const centreCount = (db.prepare("SELECT COUNT(*) AS c FROM exam_centres").get() as { c: number }).c;
  let centreId = 1;
  if (centreCount === 0) {
    const info = db
      .prepare(
        "INSERT INTO exam_centres (name, address, city, state) VALUES (?, ?, ?, ?)"
      )
      .run(
        "Government Model Examination Centre",
        "Plot No. 24, Sector 15, Civic Complex Road",
        "New Delhi",
        "Delhi"
      );
    centreId = Number(info.lastInsertRowid);
  } else {
    centreId = (db.prepare("SELECT id FROM exam_centres LIMIT 1").get() as { id: number }).id;
  }

  const examCount = (db.prepare("SELECT COUNT(*) AS c FROM exams").get() as { c: number }).c;
  let examId = 1;
  if (examCount === 0) {
    const info = db
      .prepare(
        `INSERT INTO exams (name, exam_date, exam_time, reporting_time, duration, exam_type, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        "National Eligibility Cum Recruitment Test (NERT) 2026",
        "2026-09-15",
        "10:00 AM - 12:30 PM",
        "08:30 AM",
        "2 Hours 30 Minutes",
        "Closed Book Examination",
        "Scheduled"
      );
    examId = Number(info.lastInsertRowid);
  } else {
    examId = (db.prepare("SELECT id FROM exams LIMIT 1").get() as { id: number }).id;
  }

  const candidateCount = (db.prepare("SELECT COUNT(*) AS c FROM candidates").get() as { c: number }).c;
  if (candidateCount === 0) {
    const candidates = [
      {
        registration_number: "REG2026001",
        roll_number: "10023456",
        name: "Aarav Sharma",
        dob: "2001-05-14",
        email: "aarav.sharma@example.com",
        phone: "9876543210"
      },
      {
        registration_number: "REG2026002",
        roll_number: "10023457",
        name: "Priya Nair",
        dob: "2000-11-02",
        email: "priya.nair@example.com",
        phone: "9876543211"
      },
      {
        registration_number: "REG2026003",
        roll_number: "10023458",
        name: "Rohan Verma",
        dob: "1999-03-22",
        email: "rohan.verma@example.com",
        phone: "9876543212"
      }
    ];

    const insert = db.prepare(
      `INSERT INTO candidates
        (registration_number, roll_number, name, dob, email, phone, exam_id, centre_id)
       VALUES (@registration_number, @roll_number, @name, @dob, @email, @phone, @exam_id, @centre_id)`
    );

    for (const c of candidates) {
      insert.run({ ...c, exam_id: examId, centre_id: centreId });
    }
    console.log("Seeded demo candidates: REG2026001, REG2026002, REG2026003");
  }

  const instructionCount = (db.prepare("SELECT COUNT(*) AS c FROM instructions").get() as { c: number }).c;
  if (instructionCount === 0) {
    const defaults = [
      "Carry a printed copy of your hall ticket to the examination centre.",
      "Bring a valid original photo ID proof (Aadhaar Card, PAN Card, Passport, Driving Licence or Voter ID).",
      "Report to the examination centre at least 30 minutes before the scheduled exam time.",
      "Mobile phones, smartwatches, calculators and other electronic devices are strictly prohibited inside the examination hall.",
      "No books, notes, or study materials of any kind are allowed inside the examination hall.",
      "This is a Closed Book Examination. No reference material may be used during the test.",
      "Candidates must follow all instructions given by the invigilator at all times.",
      "Late entry may not be permitted once the examination has commenced.",
      "Any form of malpractice or impersonation will lead to immediate disqualification and further action."
    ];
    const insert = db.prepare("INSERT INTO instructions (content, sort_order) VALUES (?, ?)");
    defaults.forEach((text, idx) => insert.run(text, idx));
  }

  console.log("Database seed complete.");
}

seed();
