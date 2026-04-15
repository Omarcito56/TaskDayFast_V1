const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getPool, sql } = require('../config/db');

// ─── POST /api/auth/register ─────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;

    // Validate required fields
    if (!fullName || !email || !password) {
      return res.status(400).json({ error: true, message: 'fullName, email, and password are required.' });
    }

    const pool = await getPool();

    // Check if email already exists
    const existingUser = await pool.request()
      .input('email', sql.NVarChar, email)
      .query('SELECT Id FROM Users WHERE Email = @email');

    if (existingUser.recordset.length > 0) {
      return res.status(409).json({ error: true, message: 'Email already registered.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newId = uuidv4();

    await pool.request()
      .input('id',           sql.UniqueIdentifier, newId)
      .input('fullName',     sql.NVarChar,         fullName)
      .input('email',        sql.NVarChar,         email)
      .input('passwordHash', sql.NVarChar,         passwordHash)
      .query(`
        INSERT INTO Users (Id, FullName, Email, PasswordHash)
        VALUES (@id, @fullName, @email, @passwordHash)
      `);

    // Generate JWT
    const token = jwt.sign(
      { id: newId, email, fullName },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.status(201).json({
      message: 'User registered successfully.',
      token,
      user: { id: newId, fullName, email },
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/login ────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: true, message: 'email and password are required.' });
    }

    const pool = await getPool();

    const result = await pool.request()
      .input('email', sql.NVarChar, email)
      .query('SELECT Id, FullName, Email, PasswordHash FROM Users WHERE Email = @email');

    if (result.recordset.length === 0) {
      return res.status(401).json({ error: true, message: 'Invalid credentials.' });
    }

    const user = result.recordset[0];

    // Verify password
    const isMatch = await bcrypt.compare(password, user.PasswordHash);
    if (!isMatch) {
      return res.status(401).json({ error: true, message: 'Invalid credentials.' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.Id, email: user.Email, fullName: user.FullName },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: { id: user.Id, fullName: user.FullName, email: user.Email },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login };
