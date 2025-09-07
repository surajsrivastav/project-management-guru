const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || './data/migration.db';

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let db;

const initDatabase = () => {
  db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
      console.error('Error opening database:', err.message);
    } else {
      console.log('📁 Connected to SQLite database');
      createTables();
    }
  });
};

const createTables = () => {
  const tables = [
    // Applications table
    `CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      pega_version TEXT,
      complexity_level TEXT CHECK(complexity_level IN ('Low', 'Medium', 'High', 'Critical')),
      business_priority TEXT CHECK(business_priority IN ('Low', 'Medium', 'High', 'Critical')),
      estimated_effort_days INTEGER,
      actual_effort_days INTEGER,
      status TEXT CHECK(status IN ('Not Started', 'In Progress', 'Code Review', 'Testing', 'Completed', 'On Hold')) DEFAULT 'Not Started',
      start_date DATE,
      target_completion_date DATE,
      actual_completion_date DATE,
      jira_epic_key TEXT,
      github_repo_url TEXT,
      team_lead TEXT,
      assigned_team TEXT,
      dependencies TEXT,
      risks TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,

    // Teams table
    `CREATE TABLE IF NOT EXISTS teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      lead TEXT,
      members TEXT,
      capacity INTEGER DEFAULT 0,
      specialization TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,

    // Milestones table
    `CREATE TABLE IF NOT EXISTS milestones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      target_date DATE,
      status TEXT CHECK(status IN ('Not Started', 'In Progress', 'Completed', 'Delayed')) DEFAULT 'Not Started',
      applications TEXT,
      dependencies TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,

    // Issues table (Jira integration)
    `CREATE TABLE IF NOT EXISTS issues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      jira_key TEXT UNIQUE,
      title TEXT NOT NULL,
      description TEXT,
      issue_type TEXT,
      status TEXT,
      priority TEXT,
      assignee TEXT,
      application_id INTEGER,
      created_date DATETIME,
      updated_date DATETIME,
      resolution_date DATETIME,
      FOREIGN KEY (application_id) REFERENCES applications (id)
    )`,

    // Commits table (GitHub integration)
    `CREATE TABLE IF NOT EXISTS commits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sha TEXT UNIQUE,
      message TEXT,
      author TEXT,
      date DATETIME,
      application_id INTEGER,
      github_repo TEXT,
      FOREIGN KEY (application_id) REFERENCES applications (id)
    )`,

    // Migration metrics table
    `CREATE TABLE IF NOT EXISTS migration_metrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date DATE,
      total_applications INTEGER,
      completed_applications INTEGER,
      in_progress_applications INTEGER,
      total_issues INTEGER,
      resolved_issues INTEGER,
      total_commits INTEGER,
      team_velocity REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,

    // Configuration table
    `CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ];

  tables.forEach(sql => {
    db.run(sql, (err) => {
      if (err) {
        console.error('Error creating table:', err.message);
      }
    });
  });

  // Insert default teams
  insertDefaultData();
};

const insertDefaultData = () => {
  const defaultTeams = [
    { name: 'Frontend Team', lead: 'John Doe', capacity: 5, specialization: 'React, UI/UX' },
    { name: 'Backend Team', lead: 'Jane Smith', capacity: 4, specialization: 'Node.js, APIs' },
    { name: 'DevOps Team', lead: 'Mike Johnson', capacity: 3, specialization: 'Infrastructure, CI/CD' },
    { name: 'QA Team', lead: 'Sarah Wilson', capacity: 3, specialization: 'Testing, Quality Assurance' }
  ];

  defaultTeams.forEach(team => {
    db.run(
      'INSERT OR IGNORE INTO teams (name, lead, capacity, specialization) VALUES (?, ?, ?, ?)',
      [team.name, team.lead, team.capacity, team.specialization]
    );
  });

  // Insert sample applications
  const sampleApplications = [
    {
      name: 'Customer Portal',
      description: 'Main customer-facing application for account management',
      pega_version: '8.6',
      complexity_level: 'High',
      business_priority: 'Critical',
      estimated_effort_days: 45,
      status: 'In Progress',
      team_lead: 'John Doe',
      assigned_team: 'Frontend Team'
    },
    {
      name: 'Order Management System',
      description: 'Internal system for processing and tracking orders',
      pega_version: '8.5',
      complexity_level: 'Medium',
      business_priority: 'High',
      estimated_effort_days: 30,
      status: 'Not Started',
      team_lead: 'Jane Smith',
      assigned_team: 'Backend Team'
    },
    {
      name: 'Reporting Dashboard',
      description: 'Analytics and reporting interface for business metrics',
      pega_version: '8.7',
      complexity_level: 'Low',
      business_priority: 'Medium',
      estimated_effort_days: 20,
      status: 'Completed',
      team_lead: 'John Doe',
      assigned_team: 'Frontend Team'
    }
  ];

  sampleApplications.forEach(app => {
    db.run(
      `INSERT OR IGNORE INTO applications 
       (name, description, pega_version, complexity_level, business_priority, 
        estimated_effort_days, status, team_lead, assigned_team) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [app.name, app.description, app.pega_version, app.complexity_level, 
       app.business_priority, app.estimated_effort_days, app.status, 
       app.team_lead, app.assigned_team]
    );
  });
};

const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
};

module.exports = {
  initDatabase,
  getDatabase
};