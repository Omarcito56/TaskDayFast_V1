-- ============================================================
-- TaskDayFast Database Schema for SQL Server
-- Run this script to create the database and all tables
-- ============================================================

-- Create database (run separately if needed)
-- CREATE DATABASE TaskDayFastDB;
-- GO
-- USE TaskDayFastDB;
-- GO

-- ============================================================
-- Table: Users
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Users')
BEGIN
  CREATE TABLE Users (
    Id            UNIQUEIDENTIFIER  NOT NULL DEFAULT NEWID() PRIMARY KEY,
    FullName      NVARCHAR(100)     NOT NULL,
    Email         NVARCHAR(150)     NOT NULL,
    PasswordHash  NVARCHAR(255)     NOT NULL,
    CreatedAt     DATETIME          NOT NULL DEFAULT GETDATE(),
    CONSTRAINT UQ_Users_Email UNIQUE (Email)
  );
END
GO

-- ============================================================
-- Table: Categories
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Categories')
BEGIN
  CREATE TABLE Categories (
    Id        INT           NOT NULL IDENTITY(1,1) PRIMARY KEY,
    Name      NVARCHAR(50)  NOT NULL,
    ColorHex  NVARCHAR(7)   NOT NULL
  );
END
GO

-- ============================================================
-- Table: Tasks
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Tasks')
BEGIN
  CREATE TABLE Tasks (
    Id               UNIQUEIDENTIFIER  NOT NULL DEFAULT NEWID() PRIMARY KEY,
    UserId           UNIQUEIDENTIFIER  NOT NULL,
    CategoryId       INT               NULL,
    Title            NVARCHAR(200)     NOT NULL,
    Date             DATE              NOT NULL,
    StartTime        TIME              NULL,
    EndTime          TIME              NULL,
    IsCompleted      BIT               NOT NULL DEFAULT 0,
    ReminderMinutes  INT               NULL,
    CreatedAt        DATETIME          NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Tasks_Users      FOREIGN KEY (UserId)     REFERENCES Users(Id)      ON DELETE CASCADE,
    CONSTRAINT FK_Tasks_Categories FOREIGN KEY (CategoryId) REFERENCES Categories(Id) ON DELETE SET NULL
  );
END
GO

-- ============================================================
-- Table: QuickNotes
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'QuickNotes')
BEGIN
  CREATE TABLE QuickNotes (
    Id             UNIQUEIDENTIFIER  NOT NULL DEFAULT NEWID() PRIMARY KEY,
    UserId         UNIQUEIDENTIFIER  NOT NULL,
    Content        NVARCHAR(MAX)     NOT NULL,
    AttachmentUrl  NVARCHAR(500)     NULL,
    CreatedAt      DATETIME          NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_QuickNotes_Users FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE CASCADE
  );
END
GO

PRINT 'Schema created successfully.';
