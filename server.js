const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

const BOT_TOKEN = process.env.BOT_TOKEN;
const TG_API = `https://telegram.org{BOT_TOKEN}`;
const PORT = process.env.PORT || 3000;

let latestGiftEvent = { id: 0 };
const leaderboard = {};

// 1. Telegram Stars (XTR) Fatura Linki Oluşturma
app.post("/api/create-invoice", async (req, res) => {
  try {
    const { userId, userName, gift } = req.body;
    const payload = JSON.stringify({ userId, userName, gift });

    const response = await fetch(`${TG_API}/createInvoiceLink`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: gift.name,
        description: `GOALFIESTA Canlı Hediye: ${gift.name}`,
        payload: payload,
        provider_token: "",
        currency: "XTR",
        prices: [{ label: gift.name, amount: gift.stars }]
      })
    });

    const data = await response.json();
    res.json({ invoiceUrl: data.result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Telegram Ödeme Onayı (Webhook)
app.post("/api/webhook", async (req, res) => {
  const update = req.body;

  if (update.pre_checkout_query) {
    await fetch(`${TG_API}/answerPreCheckoutQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pre_checkout_query_id: update.pre_checkout_query.id, ok: true })
    });
  }

  if (update.message?.successful_payment) {
    const info = JSON.parse(update.message.successful_payment.invoice_payload);
    latestGiftEvent = {
      id: Date.now(),
      sender: info.userName,
      gift: info.gift
    };
    leaderboard[info.userName] = (leaderboard[info.userName] || 0) + info.gift.stars;
  }

  res.sendStatus(200);
});

// 3. Canlı Yayına Son Hediyeyi Gönderme
app.get("/api/latest-gift", (req, res) => {
  const after = Number(req.query.after || 0);
  if (latestGiftEvent.id > after) return res.json(latestGiftEvent);
  res.json(null);
});

// 4. En Cömertler Liderlik Tablosu
app.get("/api/leaderboard", (req, res) => {
  const sorted = Object.entries(leaderboard)
    .map(([name, stars]) => ({ name, stars }))
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 20);
  res.json(sorted);
});

app.get("/", (req, res) => res.send("GOALFIESTA Stars Sunucusu Aktif!"));

app.listen(PORT, () => console.log(`Sunucu ${PORT} portunda çalışıyor`));
