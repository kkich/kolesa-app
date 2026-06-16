const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('../db');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { username, password, full_name, phone_number } = req.body;

    if (!username || !password || !full_name || !phone_number) {
      return res.status(400).json({ message: 'Заполните все поля' });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (username, password_hash, full_name, phone_number, avatar_path)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, username, full_name, phone_number, avatar_path`,
      [username, password_hash, full_name, phone_number, 'images/avatars/default.png']
    );

    res.status(201).json({
      message: 'Регистрация успешна',
      user: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка регистрации' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Неверный логин или пароль' });
    }

    const user = result.rows[0];

    const isPasswordCorrect =
      user.password_hash.startsWith('$2')
        ? await bcrypt.compare(password, user.password_hash)
        : password === user.password_hash;

    if (!isPasswordCorrect) {
      return res.status(401).json({ message: 'Неверный логин или пароль' });
    }

    res.json({
      message: 'Вход выполнен',
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        phone_number: user.phone_number,
        avatar_path: user.avatar_path
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка входа' });
  }
});

module.exports = router;