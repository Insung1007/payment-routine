const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const router = express.Router();

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/recurring/dashboard');
  res.render('auth/login', { error: null });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email.trim()]);
  if (!rows.length) {
    return res.render('auth/login', { error: '이메일 또는 비밀번호가 올바르지 않습니다.' });
  }
  const user = rows[0];
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    return res.render('auth/login', { error: '이메일 또는 비밀번호가 올바르지 않습니다.' });
  }
  req.session.user = { id: user.id, email: user.email, nickname: user.nickname, role: user.role };
  res.redirect('/recurring/dashboard');
});

router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/recurring/dashboard');
  res.render('auth/register', { error: null });
});

router.post('/register', async (req, res) => {
  const { email, nickname, password } = req.body;
  if (!email || !nickname || !password || password.length < 4) {
    return res.render('auth/register', { error: '모든 항목을 입력하고 비밀번호는 4자 이상으로 설정하세요.' });
  }
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email.trim()]);
  if (existing.length) {
    return res.render('auth/register', { error: '이미 가입된 이메일입니다.' });
  }
  const [cntRows] = await pool.query('SELECT COUNT(*) AS cnt FROM users');
  const role = cntRows[0].cnt === 0 ? 'admin' : 'user';
  const passwordHash = await bcrypt.hash(password, 10);

  const [result] = await pool.query(
    'INSERT INTO users (email, password_hash, nickname, role) VALUES (?, ?, ?, ?)',
    [email.trim(), passwordHash, nickname.trim(), role]
  );
  req.session.user = {
    id: result.insertId,
    email: email.trim(),
    nickname: nickname.trim(),
    role
  };
  res.redirect('/recurring/dashboard');
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

router.get('/', (req, res) => {
  if (req.session.user) return res.redirect('/recurring/dashboard');
  res.redirect('/login');
});

module.exports = router;
