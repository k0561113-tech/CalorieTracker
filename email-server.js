const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const sqlite3 = require('sqlite3').verbose();

const envFiles = [
  path.join(__dirname, 'email.env'),
  path.join(__dirname, 'backend', '.env'),
];

envFiles.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    dotenv.config({ path: filePath, override: false });
  }
});

const port = parseInt(process.env.EMAIL_SERVER_PORT, 10) || 3001;
const smtpHost = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10) || 587;
const smtpUser = (process.env.SMTP_USER || '').trim();
const smtpPass = (process.env.SMTP_PASS || '').trim().replace(/\s+/g, '');
const fromAddress = (process.env.SMTP_FROM || `NutriLife <${smtpUser}>`).trim();
const useTls = (process.env.SMTP_USE_TLS || 'true').toLowerCase() === 'true';
const secure = (process.env.SMTP_SECURE || '').toLowerCase() === 'true' || smtpPort === 465;
const dbPath = path.join(__dirname, 'db.sqlite3');

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function loadMealReport(userEmail, period = 'today') {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, err => {
      if (err) return reject(err);
    });

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let startDate = new Date(today);
    let periodLabel = 'Today';

    if (period === 'week') {
      const day = today.getDay();
      startDate.setDate(today.getDate() - (day === 0 ? 6 : day - 1));
      periodLabel = 'This Week';
    } else if (period === 'month') {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      periodLabel = 'This Month';
    }

    const start = formatDate(startDate);
    const end = formatDate(today);

    db.get(
      'SELECT id, username, email, first_name, last_name FROM auth_user WHERE email = ? LIMIT 1',
      [userEmail],
      (err, user) => {
        if (err) {
          db.close();
          return reject(err);
        }

        if (!user) {
          db.close();
          return reject(new Error('User not found')); 
        }

        db.all(
          `SELECT food_name, meal_type, calories, protein, carbs, fat, fiber, sugar, sodium, created_at
           FROM api_meal
           WHERE user_id = ? AND date(created_at) >= ? AND date(created_at) <= ?
           ORDER BY created_at`,
          [user.id, start, end],
          (err, meals) => {
            db.close();
            if (err) return reject(err);
            resolve({ user, meals, periodLabel, start, end });
          }
        );
      }
    );
  });
}

function renderMealReportHtml({ user, meals, periodLabel, start, end }) {
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username;
  let totals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0 };
  const rowsHtml = meals
    .map(meal => {
      totals.calories += meal.calories || 0;
      totals.protein += meal.protein || 0;
      totals.carbs += meal.carbs || 0;
      totals.fat += meal.fat || 0;
      totals.fiber += meal.fiber || 0;
      totals.sugar += meal.sugar || 0;
      totals.sodium += meal.sodium || 0;
      const createdAt = new Date(meal.created_at).toLocaleString('en-US', { timeZone: 'UTC', hour12: true });
      return `
        <tr>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;">${createdAt}</td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-transform:capitalize;">${meal.food_name} <span style="color:#9ca3af;font-size:11px;">(${meal.meal_type})</span></td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">${Math.round(meal.calories)} kcal</td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">${Math.round(meal.protein)} g</td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">${Math.round(meal.carbs)} g</td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">${Math.round(meal.fat)} g</td>
        </tr>`;
    })
    .join('');

  return `
    <div style="font-family: -apple-system, Segoe UI, Roboto, sans-serif; max-width:640px; margin:0 auto; color:#111827;">
      <h1 style="color:#059669;font-size:22px;margin-bottom:4px;">${fullName}'s Nutrition Report</h1>
      <p style="color:#6b7280;margin-top:0;">Period: <strong>${periodLabel}</strong> &middot; ${start}${start !== end ? ` to ${end}` : ''}</p>
      <table style="width:100%;border-collapse:collapse;margin-top:16px;font-size:13px;">
        <thead>
          <tr style="background:#f0fdf4;text-align:left;">
            <th style="padding:8px;">Date</th>
            <th style="padding:8px;">Meal</th>
            <th style="padding:8px;text-align:right;">Calories</th>
            <th style="padding:8px;text-align:right;">Protein</th>
            <th style="padding:8px;text-align:right;">Carbs</th>
            <th style="padding:8px;text-align:right;">Fat</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml || '<tr><td colspan="6" style="padding:16px;text-align:center;color:#9ca3af;">No meals logged during this period.</td></tr>'}
        </tbody>
      </table>
      <div style="margin-top:24px;padding:16px;background:#f0fdf4;border-radius:12px;">
        <h3 style="margin:0 0 8px 0;font-size:14px;color:#059669;">Totals</h3>
        <p style="margin:2px 0;font-size:13px;">Calories: <strong>${Math.round(totals.calories)} kcal</strong></p>
        <p style="margin:2px 0;font-size:13px;">Protein: <strong>${Math.round(totals.protein)} g</strong></p>
        <p style="margin:2px 0;font-size:13px;">Carbs: <strong>${Math.round(totals.carbs)} g</strong></p>
        <p style="margin:2px 0;font-size:13px;">Fat: <strong>${Math.round(totals.fat)} g</strong></p>
        <p style="margin:2px 0;font-size:13px;">Fiber: <strong>${Math.round(totals.fiber)} g</strong></p>
        <p style="margin:2px 0;font-size:13px;">Sugar: <strong>${Math.round(totals.sugar)} g</strong></p>
        <p style="margin:2px 0;font-size:13px;">Sodium: <strong>${Math.round(totals.sodium)} mg</strong></p>
      </div>
      <p style="color:#9ca3af;font-size:11px;margin-top:24px;">Sent from NutriLife.</p>
    </div>`;
}

const app = express();
app.use(cors());
app.use(bodyParser.json());

function createTransporter() {
  const isPlaceholderValue = (value) => /your-|example|placeholder/i.test(value || '');

  if (!smtpHost || !smtpPort || !smtpUser || !smtpPass) {
    throw new Error('SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS must be set in backend/.env or email.env');
  }

  if (smtpHost.includes('gmail.com')) {
    if (isPlaceholderValue(smtpUser) || isPlaceholderValue(smtpPass) || !/^[A-Za-z0-9]{16}$/.test(smtpPass)) {
      throw new Error('Gmail SMTP requires a real Gmail address and a 16-character Google App Password. Update backend/.env or email.env with those values.');
    }
  }

  const transportOptions = {
    host: smtpHost,
    port: smtpPort,
    secure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    tls: {
      rejectUnauthorized: false,
    },
  };

  if (smtpHost.includes('gmail.com')) {
    transportOptions.service = 'gmail';
    transportOptions.requireTLS = true;
  } else {
    transportOptions.requireTLS = useTls;
  }

  return nodemailer.createTransport(transportOptions);
}

let transporter;
try {
  transporter = createTransporter();
  transporter.verify((error, success) => {
    if (error) {
      console.error('[email-server] SMTP verification failed:', error);
    } else {
      console.log('[email-server] SMTP transporter is ready');
    }
  });
} catch (error) {
  console.error('[email-server] Configuration error:', error.message);
  process.exit(1);
}

app.post('/api/send-meal-report', async (req, res) => {
  const { to, subject, html, userEmail, period = 'today' } = req.body || {};
  if (!to) {
    return res.status(400).json({ ok: false, message: 'Missing required field: to' });
  }

  let emailSubject = subject;
  let emailHtml = html;

  if (userEmail && !html) {
    try {
      const report = await loadMealReport(userEmail, period);
      emailSubject = `Nutrition Report — ${report.periodLabel} (${report.start}${report.start !== report.end ? ` to ${report.end}` : ''})`;
      emailHtml = renderMealReportHtml(report);
    } catch (err) {
      console.error('[email-server] Meal report generation failed:', err);
      return res.status(500).json({ ok: false, message: err.message || 'Failed to generate meal report' });
    }
  }

  if (!emailSubject || !emailHtml) {
    return res.status(400).json({ ok: false, message: 'Missing required fields: subject or html or userEmail' });
  }

  try {
    const info = await transporter.sendMail({
      from: fromAddress,
      to,
      subject: emailSubject,
      html: emailHtml,
    });

    console.log(`[email-server] Sent meal report to ${to}: ${info.messageId}`);
    return res.json({ ok: true, message: 'Email sent successfully', info: { messageId: info.messageId } });
  } catch (err) {
    console.error('[email-server] Send failed:', err);
    return res.status(502).json({ ok: false, message: err.message || 'Failed to send email' });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(port, () => {
  console.log(`[email-server] Nodemailer email server listening on http://localhost:${port}`);
  console.log(`[email-server] SMTP host=${smtpHost} user=${smtpUser} secure=${secure}`);
});
