const { v4: uuidv4 } = require('uuid');
const { getPool, sql } = require('../config/db');

// ─── GET /api/notes ──────────────────────────────────────────────────────────
const getNotes = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const pool = await getPool();

    const result = await pool.request()
      .input('userId', sql.UniqueIdentifier, userId)
      .query(`
        SELECT Id, UserId, Content, AttachmentUrl, CreatedAt
        FROM QuickNotes
        WHERE UserId = @userId
        ORDER BY CreatedAt DESC
      `);

    return res.status(200).json(result.recordset);
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/notes ─────────────────────────────────────────────────────────
const createNote = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { content, attachmentUrl } = req.body;

    if (!content) {
      return res.status(400).json({ error: true, message: 'content is required.' });
    }

    const pool = await getPool();
    const newId = uuidv4();

    await pool.request()
      .input('id',            sql.UniqueIdentifier, newId)
      .input('userId',        sql.UniqueIdentifier, userId)
      .input('content',       sql.NVarChar,         content)
      .input('attachmentUrl', sql.NVarChar,         attachmentUrl || null)
      .query(`
        INSERT INTO QuickNotes (Id, UserId, Content, AttachmentUrl)
        VALUES (@id, @userId, @content, @attachmentUrl)
      `);

    // Return the created note
    const created = await pool.request()
      .input('id', sql.UniqueIdentifier, newId)
      .query('SELECT Id, UserId, Content, AttachmentUrl, CreatedAt FROM QuickNotes WHERE Id = @id');

    return res.status(201).json(created.recordset[0]);
  } catch (err) {
    next(err);
  }
};

module.exports = { getNotes, createNote };
