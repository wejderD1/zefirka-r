const Router = require("express");
const nodemailer = require("nodemailer");

const router = new Router();

router.post("/send-email", async (req, res) => {
  const { name, email, phone, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({
      message: "Uzupełnij wymagane pola: imię, e-mail oraz treść wiadomości.",
    });
  }

  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const recipient = process.env.CONTACT_EMAIL || "zefirka.wiolet@gmail.com";

  // Graceful fallback when SMTP is not yet configured in .env
  if (!smtpHost || !smtpUser || !smtpPass) {
    console.log("[Zefirka Inquiry]", {
      date: new Date().toISOString(),
      name,
      email,
      phone,
      message,
    });
    return res.status(200).json({
      message: "Dziękujemy za wiadomość! Skontaktujemy się z Tobą wkrótce.",
      mode: "logged",
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `"Zefirka Formularz" <${smtpUser}>`,
      replyTo: email,
      to: recipient,
      subject: `Nowe zapytanie ze strony Zefirka — ${name}`,
      text: `Nowa wiadomość od: ${name}\nE-mail: ${email}\nTelefon: ${
        phone || "nie podano"
      }\n\nTreść zapytania:\n${message}`,
    });

    return res.status(200).json({
      message: "Dziękujemy! Twoja wiadomość została wysłana.",
    });
  } catch (error) {
    console.error("Email send error:", error);
    return res.status(500).json({
      message:
        "Nie udało się wysłać wiadomości. Spróbuj ponownie lub zadzwoń do nas.",
    });
  }
});

module.exports = router;
