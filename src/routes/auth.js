import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';

const router = express.Router();

const signToken = (user) => {
  const payload = { sub: user._id.toString(), email: user.email, isStreamer: user.isStreamer };
  return jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });
};

router.post('/register', async (req, res) => {
  try {
    const { email, password, displayName, country } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ error: 'email already in use' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, passwordHash, displayName: displayName || email.split('@')[0], country });
    const token = signToken(user);
    res.json({ token, user: { _id: user._id, email: user.email, displayName: user.displayName } });
  } catch (e) {
    res.status(500).json({ error: 'registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'invalid credentials' });
    if (user.isBanned) return res.status(403).json({ error: 'user banned' });
    const token = signToken(user);
    res.json({ token, user: { _id: user._id, email: user.email, displayName: user.displayName } });
  } catch (e) {
    res.status(500).json({ error: 'login failed' });
  }
});

// Request password reset
router.post('/request-reset', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ ok: true, message: 'If an account exists, a reset email has been sent.' });

    // Generate token and hash
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpiresAt = expires;
    await user.save();

    // Email transport
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 587),
      secure: false,
      auth: process.env.SMTP_USER && process.env.SMTP_PASS ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
    });

    const resetUrl = `${process.env.FRONTEND_BASE_URL || 'https://example.com'}/reset?token=${token}&email=${encodeURIComponent(email)}`;

    const mailOptions = {
      from: process.env.MAIL_FROM || 'no-reply@genzlive.com',
      to: email,
      subject: 'GenZ Live Password Reset',
      text: `Use this token to reset your password: ${token}\n\nReset URL: ${resetUrl}\nThis token expires in 15 minutes.`,
    };

    // For demo: console log the token
    console.log('Password reset token for', email, token);

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      await transporter.sendMail(mailOptions);
    }

    res.json({ ok: true, message: 'If an account exists, a reset email has been sent.' });
  } catch (e) {
    res.status(500).json({ error: 'failed to request reset' });
  }
});

// Reset password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;
    if (!email || !token || !newPassword) return res.status(400).json({ error: 'missing fields' });
    const user = await User.findOne({ email });
    if (!user || !user.resetPasswordTokenHash || !user.resetPasswordExpiresAt) return res.status(400).json({ error: 'invalid token' });
    if (user.resetPasswordExpiresAt.getTime() < Date.now()) return res.status(400).json({ error: 'token expired' });

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    if (tokenHash !== user.resetPasswordTokenHash) return res.status(400).json({ error: 'invalid token' });

    const passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = passwordHash;
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();

    res.json({ ok: true, message: 'password reset successful' });
  } catch (e) {
    res.status(500).json({ error: 'failed to reset password' });
  }
});

export default router;





