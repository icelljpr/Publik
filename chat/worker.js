// Cloudflare Worker. Secret: GEMINI_KEY. Variable: MODEL (ID model Gemini), ORIGIN (https://icelljpr.github.io)
export default {
  async fetch(req, env) {
    const h = {"Access-Control-Allow-Origin": env.ORIGIN, "Access-Control-Allow-Headers": "Content-Type", "Content-Type": "application/json"};
    const out = (o, status = 200) => new Response(JSON.stringify(o), {status, headers: h});
    if (req.method === "OPTIONS") return new Response(null, {headers: h});
    if (req.method !== "POST" || req.headers.get("Origin") !== env.ORIGIN) return out({}, 403);
    try {
      const body = await req.json();
      const pesan = String(body.pesan || "").slice(0, 300);
      const riwayat = (Array.isArray(body.riwayat) ? body.riwayat : []).slice(-6)
        .map(r => ({role: r.saya ? "user" : "model", parts: [{text: String(r.teks || "").slice(0, 300) || "-"}]}));
      const faq = await (await fetch("https://raw.githubusercontent.com/upilbalmon/DataAutoResponder/main/knowledge/faq.md")).text();
      const aturan = "Kamu asisten toko servis HP. Jawab singkat dalam bahasa Indonesia, panggil Kak. Jawab hanya dari data. Jangan sebut harga, stok, atau status servis. Jika tidak ada di data, arahkan ke admin.\n\n" + faq;
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.MODEL}:generateContent`, {
        method: "POST",
        headers: {"Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY},
        body: JSON.stringify({system_instruction: {parts: [{text: aturan}]}, contents: [...riwayat, {role: "user", parts: [{text: pesan}]}]})
      });
      if (!r.ok) return out({}, 502);
      const d = await r.json();
      return out({balasan: d.candidates?.[0]?.content?.parts?.map(p => p.text).join("") || ""});
    } catch { return out({}, 500); }
  }
};
