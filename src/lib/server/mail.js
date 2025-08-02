import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  host: import.meta.env.VITE_SMTP_HOST, // or your SMTP server
  port: import.meta.env.VITE_SMTP_PORT, // 465 for SSL, 587 for TLS
  secure: true, // true for port 465, false for 587
  auth: {
    user: import.meta.env.VITE_SMTP_USER,
    pass: import.meta.env.VITE_SMTP_PASSWORD,
  },
});
