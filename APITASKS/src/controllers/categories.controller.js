const { getPool, sql } = require('../config/db');

// ─── GET /api/categories ─────────────────────────────────────────────────────
const getCategories = async (req, res, next) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT Id, Name, ColorHex FROM Categories ORDER BY Id ASC');
    return res.status(200).json(result.recordset);
  } catch (err) {
    next(err);
  }
};

module.exports = { getCategories };
