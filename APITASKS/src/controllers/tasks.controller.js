const { v4: uuidv4 } = require('uuid');
const { getPool, sql } = require('../config/db');

// ─── GET /api/tasks?date=YYYY-MM-DD ──────────────────────────────────────────
const getTasks = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { date } = req.query;

    const pool = await getPool();
    let query = `
      SELECT
        t.Id, t.UserId, t.CategoryId, t.Title, t.Date,
        t.StartTime, t.EndTime, t.IsCompleted, t.ReminderMinutes, t.CreatedAt,
        c.Name AS CategoryName, c.ColorHex AS CategoryColor
      FROM Tasks t
      LEFT JOIN Categories c ON t.CategoryId = c.Id
      WHERE t.UserId = @userId
    `;

    const request = pool.request().input('userId', sql.UniqueIdentifier, userId);

    if (date) {
      query += ' AND t.Date = @date';
      request.input('date', sql.Date, date);
    }

    query += ' ORDER BY t.Date ASC, t.StartTime ASC';

    const result = await request.query(query);

    return res.status(200).json(result.recordset);
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/tasks ─────────────────────────────────────────────────────────
const createTask = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { title, date, startTime, endTime, categoryId, reminderMinutes } = req.body;

    if (!title || !date) {
      return res.status(400).json({ error: true, message: 'title and date are required.' });
    }

    const pool = await getPool();
    const newId = uuidv4();

    await pool.request()
      .input('id',              sql.UniqueIdentifier, newId)
      .input('userId',          sql.UniqueIdentifier, userId)
      .input('categoryId',      sql.Int,              categoryId || null)
      .input('title',           sql.NVarChar,         title)
      .input('date',            sql.Date,             date)
      .input('startTime',       sql.VarChar,          startTime || null)
      .input('endTime',         sql.VarChar,          endTime || null)
      .input('reminderMinutes', sql.Int,              reminderMinutes || null)
      .query(`
        INSERT INTO Tasks (Id, UserId, CategoryId, Title, Date, StartTime, EndTime, IsCompleted, ReminderMinutes)
        VALUES (@id, @userId, @categoryId, @title, @date, @startTime, @endTime, 0, @reminderMinutes)
      `);

    // Return the created task
    const created = await pool.request()
      .input('id', sql.UniqueIdentifier, newId)
      .query(`
        SELECT t.Id, t.UserId, t.CategoryId, t.Title, t.Date,
               t.StartTime, t.EndTime, t.IsCompleted, t.ReminderMinutes, t.CreatedAt,
               c.Name AS CategoryName, c.ColorHex AS CategoryColor
        FROM Tasks t
        LEFT JOIN Categories c ON t.CategoryId = c.Id
        WHERE t.Id = @id
      `);

    return res.status(201).json(created.recordset[0]);
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/tasks/:id ───────────────────────────────────────────────────────
const updateTask = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { title, date, startTime, endTime, categoryId, reminderMinutes, isCompleted } = req.body;

    const pool = await getPool();

    // Verify task belongs to user
    const check = await pool.request()
      .input('id',     sql.UniqueIdentifier, id)
      .input('userId', sql.UniqueIdentifier, userId)
      .query('SELECT Id FROM Tasks WHERE Id = @id AND UserId = @userId');

    if (check.recordset.length === 0) {
      return res.status(404).json({ error: true, message: 'Task not found or access denied.' });
    }

    // Build dynamic SET clause
    const updates = [];
    const request = pool.request()
      .input('id',     sql.UniqueIdentifier, id)
      .input('userId', sql.UniqueIdentifier, userId);

    if (title !== undefined)           { updates.push('Title = @title');                    request.input('title',           sql.NVarChar, title); }
    if (date !== undefined)            { updates.push('Date = @date');                     request.input('date',            sql.Date,     date); }
    if (startTime !== undefined)       { updates.push('StartTime = @startTime');           request.input('startTime',       sql.VarChar,  startTime); }
    if (endTime !== undefined)         { updates.push('EndTime = @endTime');               request.input('endTime',         sql.VarChar,  endTime); }
    if (categoryId !== undefined)      { updates.push('CategoryId = @categoryId');         request.input('categoryId',      sql.Int,      categoryId); }
    if (reminderMinutes !== undefined) { updates.push('ReminderMinutes = @reminderMinutes'); request.input('reminderMinutes', sql.Int,      reminderMinutes); }
    if (isCompleted !== undefined)     { updates.push('IsCompleted = @isCompleted');       request.input('isCompleted',     sql.Bit,      isCompleted ? 1 : 0); }

    if (updates.length === 0) {
      return res.status(400).json({ error: true, message: 'No fields provided to update.' });
    }

    await request.query(`UPDATE Tasks SET ${updates.join(', ')} WHERE Id = @id AND UserId = @userId`);

    // Return updated task
    const updated = await pool.request()
      .input('id', sql.UniqueIdentifier, id)
      .query(`
        SELECT t.Id, t.UserId, t.CategoryId, t.Title, t.Date,
               t.StartTime, t.EndTime, t.IsCompleted, t.ReminderMinutes, t.CreatedAt,
               c.Name AS CategoryName, c.ColorHex AS CategoryColor
        FROM Tasks t
        LEFT JOIN Categories c ON t.CategoryId = c.Id
        WHERE t.Id = @id
      `);

    return res.status(200).json(updated.recordset[0]);
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/tasks/:id ────────────────────────────────────────────────────
const deleteTask = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const pool = await getPool();

    // Verify task belongs to user
    const check = await pool.request()
      .input('id',     sql.UniqueIdentifier, id)
      .input('userId', sql.UniqueIdentifier, userId)
      .query('SELECT Id FROM Tasks WHERE Id = @id AND UserId = @userId');

    if (check.recordset.length === 0) {
      return res.status(404).json({ error: true, message: 'Task not found or access denied.' });
    }

    await pool.request()
      .input('id',     sql.UniqueIdentifier, id)
      .input('userId', sql.UniqueIdentifier, userId)
      .query('DELETE FROM Tasks WHERE Id = @id AND UserId = @userId');

    return res.status(200).json({ message: 'Task deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
