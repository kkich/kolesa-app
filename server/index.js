const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const pool = require('./db');
const authRoutes = require('./routes/auth');
const carsRoutes = require('./routes/cars');
const profileRoutes =
  require('./routes/profile');

dotenv.config();

const app = express();
const path = require('path');

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/cars', carsRoutes);
app.use('/api/profile', profileRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(
  '/images',
  express.static(
    path.join(__dirname, '../assets')
  )
);

app.get('/', (req, res) => {
  res.send('Kolesa App API');
});

app.get('/test-db', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT COUNT(*) FROM ads'
    );

    res.json({
      success: true,
      adsCount: result.rows[0].count
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.listen(process.env.PORT, () => {
  console.log(
    `Server started on http://localhost:${process.env.PORT}`
  );
});