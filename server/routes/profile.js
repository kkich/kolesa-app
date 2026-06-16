const express = require('express');
const pool = require('../db');
const multer = require('multer');
const path = require('path');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/avatars');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === 'image/jpeg' ||
      file.mimetype === 'image/png'
    ) {
      cb(null, true);
    } else {
      cb(new Error('Можно загружать только JPG или PNG'));
    }
  }
});

router.post('/avatar/:id', upload.single('avatar'), async (req, res) => {
  try {
    const userId = req.params.id;

    const avatarPath = `uploads/avatars/${req.file.filename}`;

    const result = await pool.query(
      `
      UPDATE users
      SET avatar_path = $1
      WHERE id = $2
      RETURNING id, username, full_name, phone_number, avatar_path
      `,
      [avatarPath, userId]
    );

    res.json({
      message: 'Аватар обновлен',
      user: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      message: 'Ошибка загрузки аватара'
    });
  }
});

router.get('/:id', async (req, res) => {
  try {

    const userId = req.params.id;

    const userResult = await pool.query(
      `
      SELECT
        id,
        username,
        full_name,
        phone_number,
        avatar_path
      FROM users
      WHERE id = $1
      `,
      [userId]
    );

    if (!userResult.rows.length) {
      return res.status(404).json({
        message: 'Пользователь не найден'
      });
    }

    const adsResult = await pool.query(
      `
      SELECT *
      FROM ads
      WHERE user_id = $1
      ORDER BY id DESC
      `,
      [userId]
    );

    res.json({
      user: userResult.rows[0],
      ads: adsResult.rows
    });

  } catch (error) {

    res.status(500).json({
      message: 'Ошибка загрузки профиля'
    });

  }
});
router.post('/add-ad', async (req, res) => {
  try {

    const {
      user_id,
      brand,
      model,
      year,
      price,
      description
    } = req.body;

    const result = await pool.query(
      `
      INSERT INTO ads (
        user_id,
        brand,
        model,
        year,
        price,
        description,
        image_path,
        status
      )
      VALUES (
        $1,$2,$3,$4,$5,$6,
        'images/cars/default.jpg',
        'active'
      )
      RETURNING *
      `,
      [
        user_id,
        brand,
        model,
        year,
        price,
        description
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {

    res.status(500).json({
      message: 'Ошибка создания объявления'
    });

  }
});
router.patch('/sold/:id', async (req, res) => {
  try {

    await pool.query(
      `
      UPDATE ads
      SET status = 'sold'
      WHERE id = $1
      `,
      [req.params.id]
    );

    res.json({
      message: 'Объявление снято с продажи'
    });

  } catch (error) {

    res.status(500).json({
      message: 'Ошибка'
    });

  }
});

module.exports = router;