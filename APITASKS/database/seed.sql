-- ============================================================
-- TaskDayFast - Seed: Initial Categories
-- Run AFTER schema.sql
-- ============================================================

USE TaskDayFastDB;
GO

IF NOT EXISTS (SELECT 1 FROM Categories)
BEGIN
  INSERT INTO Categories (Name, ColorHex) VALUES
    ('Trabajo',   '#4A90E2'),
    ('Personal',  '#7ED321'),
    ('Salud',     '#D0021B'),
    ('Estudio',   '#F5A623'),
    ('Hogar',     '#9B59B6');
  PRINT 'Categories seeded successfully.';
END
GO
