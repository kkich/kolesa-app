const express = require('express');
const pool = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { brand, yearFrom, yearTo, sort } = req.query;

    let query = `
      SELECT ads.*, users.phone_number
      FROM ads
      JOIN users ON ads.user_id = users.id
      WHERE ads.status = 'active'
    `;

    const values = [];

    if (brand) {
      values.push(`%${brand}%`);
      query += ` AND ads.brand ILIKE $${values.length}`;
    }

    if (yearFrom) {
      values.push(yearFrom);
      query += ` AND ads.year >= $${values.length}`;
    }

    if (yearTo) {
      values.push(yearTo);
      query += ` AND ads.year <= $${values.length}`;
    }

    if (sort === 'asc') {
      query += ` ORDER BY ads.price ASC`;
    } else if (sort === 'desc') {
      query += ` ORDER BY ads.price DESC`;
    } else {
      query += ` ORDER BY ads.id DESC`;
    }

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка загрузки объявлений' });
  }
});

module.exports = router;