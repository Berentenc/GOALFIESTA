const { onRequest } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const express = require("express");
const cors = require("cors");

admin.initializeApp();
const db = admin.firestore();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// Bot Token'ınızı Firebase ortam değişkeninden güvenli şekilde alır
const BOT_TOKEN = process.env.BOT_TOKEN;
const TG_API = `https://telegram.org{BOT_TOKEN}`;

// 1. Telegram Stars (XTR) Ödeme Linki Oluşturma
app.post("/create-invoice", async (req, res) => {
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

// 2. Telegram Ödeme Onayı (Webhook) & Firestore Kaydı
app.post("/webhook", async (req, res) => {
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
    const now = Date.now();

    // Canlı yayına düşmesi için Firestore'a yaz
    await db.collection("live_gifts").doc("latest").set({
      id: now,
      sender: info.userName,
      userId: info.userId,
      gift: info.gift,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });

    // Kullanıcının toplam hediye puanını kalıcı olarak artır
    await db.collection("gift_leaderboard").doc(String(info.userId)).set({
      name: info.userName,
      totalStars: admin.firestore.FieldValue.increment(info.gift.stars)
    }, { merge: true });
  }

  res.sendStatus(200);
});

// 3. Canlı Ekrana Son Hediyeyi Gönderme
app.get("/latest-gift", async (req, res) => {
  const after = Number(req.query.after || 0);
  const doc = await db.collection("live_gifts").doc("latest").get();
  if (doc.exists && doc.data().id > after) {
    return res.json(doc.data());
  }
  res.json(null);
});

exports.api = onRequest(app);

