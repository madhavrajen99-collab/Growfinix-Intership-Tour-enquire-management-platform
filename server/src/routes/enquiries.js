import { Router } from "express";
import { pool } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const STATUSES = ["new", "contacted", "quoted", "booked", "closed"];

function toEnquiry(row) {
  const travelDate = row.travel_date
    ? row.travel_date instanceof Date
      ? row.travel_date.toISOString().slice(0, 10)
      : String(row.travel_date).slice(0, 10)
    : "";
  return {
    id: String(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone,
    destination: row.destination,
    travelDate,
    travelers: row.travelers,
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function readEnquiryInput(body = {}) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const destination = typeof body.destination === "string" ? body.destination.trim() : "";
  const travelDate = typeof body.travelDate === "string" ? body.travelDate : "";
  const travelers = Number(body.travelers);
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  const status = typeof body.status === "string" ? body.status : "new";

  if (name.length < 2 || name.length > 80) return { error: "Enter a name between 2 and 80 characters." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { error: "Enter a valid email address." };
  if (phone.length > 32) return { error: "Phone number must be 32 characters or fewer." };
  if (destination.length < 2 || destination.length > 120) return { error: "Enter a destination between 2 and 120 characters." };
  if (travelDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(travelDate)) return { error: "Enter a valid travel date." };
    const parsedDate = new Date(`${travelDate}T00:00:00.000Z`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== travelDate) {
      return { error: "Enter a valid travel date." };
    }
  }
  if (!Number.isInteger(travelers) || travelers < 1 || travelers > 50) return { error: "Travelers must be between 1 and 50." };
  if (notes.length > 1200) return { error: "Notes must be 1,200 characters or fewer." };
  if (!STATUSES.includes(status)) return { error: "Choose a valid enquiry status." };

  return {
    value: {
      name,
      email,
      phone,
      destination,
      travelDate: travelDate || null,
      travelers,
      notes,
      status,
    },
  };
}

router.use(requireAuth);

router.get("/", async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
  const status = typeof req.query.status === "string" ? req.query.status : "all";
  if (status !== "all" && !STATUSES.includes(status)) {
    return res.status(400).json({ message: "Choose a valid enquiry status." });
  }
  const pattern = `%${search}%`;
  const result = await pool.query(
    `SELECT * FROM enquiries
     WHERE user_id = $1
       AND ($2 = 'all' OR status = $2)
       AND ($3 = '' OR name ILIKE $4 OR email ILIKE $4 OR destination ILIKE $4)
     ORDER BY updated_at DESC, id DESC`,
    [req.user.id, status, search, pattern],
  );
  return res.json({ enquiries: result.rows.map(toEnquiry) });
});

router.post("/", async (req, res) => {
  const parsed = readEnquiryInput(req.body);
  if (parsed.error) return res.status(400).json({ message: parsed.error });
  const value = parsed.value;
  const result = await pool.query(
    `INSERT INTO enquiries
       (user_id, name, email, phone, destination, travel_date, travelers, notes, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [req.user.id, value.name, value.email, value.phone, value.destination, value.travelDate, value.travelers, value.notes, value.status],
  );
  return res.status(201).json({ enquiry: toEnquiry(result.rows[0]) });
});

router.put("/:id", async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ message: "Invalid enquiry ID." });
  const parsed = readEnquiryInput(req.body);
  if (parsed.error) return res.status(400).json({ message: parsed.error });
  const value = parsed.value;
  const result = await pool.query(
    `UPDATE enquiries SET
       name = $3, email = $4, phone = $5, destination = $6, travel_date = $7,
       travelers = $8, notes = $9, status = $10, updated_at = NOW()
     WHERE id = $1 AND user_id = $2
     RETURNING *`,
    [req.params.id, req.user.id, value.name, value.email, value.phone, value.destination, value.travelDate, value.travelers, value.notes, value.status],
  );
  if (!result.rowCount) return res.status(404).json({ message: "Enquiry not found." });
  return res.json({ enquiry: toEnquiry(result.rows[0]) });
});

router.delete("/:id", async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ message: "Invalid enquiry ID." });
  const result = await pool.query(
    "DELETE FROM enquiries WHERE id = $1 AND user_id = $2 RETURNING id",
    [req.params.id, req.user.id],
  );
  if (!result.rowCount) return res.status(404).json({ message: "Enquiry not found." });
  return res.json({ message: "Enquiry deleted." });
});

export { router as enquiriesRouter };
