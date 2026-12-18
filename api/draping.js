// Pipe & drape quote request WITH photos. Emails info@ through Resend (the key lives in the Vercel env var RESEND_API_KEY).
// Requests without photos still go through Web3Forms from the page itself.
const TO = process.env.DRAPING_TO || "info@ellerbeeeventrentals.com";
const FROM = process.env.DRAPING_FROM || "Ellerbee Website <orders@ellerbeeeventrentals.com>";
const MAX_PHOTOS = 5, MAX_TOTAL_BYTES = 4 * 1024 * 1024;
const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").slice(0, n);

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "POST only" });
  try {
    const b = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    if (b.botcheck) return res.status(200).json({ ok: true });
    const f = b.fields && typeof b.fields === "object" ? b.fields : {};
    const name = clean(f.Name, 120), email = clean(f.Email, 160), phone = clean(f.Phone, 40);
    if (!name || !phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ ok: false, error: "Please add your name, phone and a valid email." });
    const photos = Array.isArray(b.photos) ? b.photos.slice(0, MAX_PHOTOS) : [];
    let total = 0; const attachments = [];
    photos.forEach((p, i) => {
      const data = String((p && p.data) || "").replace(/^data:image\/[a-z+]+;base64,/, "");
      if (!/^[A-Za-z0-9+/=]+$/.test(data)) return;
      const buf = Buffer.from(data, "base64");
      const jpeg = buf[0] === 0xFF && buf[1] === 0xD8, png = buf[0] === 0x89 && buf[1] === 0x50;
      if (!jpeg && !png) return;                       // photos only
      total += buf.length; if (total > MAX_TOTAL_BYTES) return;
      attachments.push({ filename: `inspiration-${i + 1}.${jpeg ? "jpg" : "png"}`, content: data });
    });
    if (!process.env.RESEND_API_KEY) return res.status(500).json({ ok: false, error: "not configured" });
    const lines = Object.keys(f).filter(k => k !== "access_key" && k !== "subject").map(k => `${clean(k, 60)}: ${clean(f[k], 2000)}`);
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM, to: [TO], reply_to: email,
        subject: "New Pipe & Drape / custom draping quote request" + (attachments.length ? ` (${attachments.length} photo${attachments.length > 1 ? "s" : ""})` : ""),
        text: lines.join("\n") + (attachments.length ? `\n\nInspiration photos attached: ${attachments.length}` : ""),
        attachments,
      }),
    });
    if (!r.ok) return res.status(502).json({ ok: false, error: "email failed" });
    return res.status(200).json({ ok: true, photos: attachments.length });
  } catch (e) {
    return res.status(400).json({ ok: false, error: "bad request" });
  }
};
