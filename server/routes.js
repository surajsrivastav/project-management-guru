const express = require('express');
const { getDatabase } = require('./database');
const { jiraService } = require('./services/jiraService');
const { githubService } = require('./services/githubService');

const setupRoutes = (app) => {
  const router = express.Router();
  const db = getDatabase();

  // Applications routes
  router.get('/api/applications', (req, res) => {
    db.all('SELECT * FROM applications ORDER BY created_at DESC', (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    });
  });

  router.get('/api/applications/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM applications WHERE id = ?', [id], (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!row) {
        res.status(404).json({ error: 'Application not found' });
        return;
      }
      res.json(row);
    });
  });

  router.post('/api/applications', (req, res) => {
    const {
      name, description, pega_version, complexity_level, business_priority,
      estimated_effort_days, start_date, target_completion_date, team_lead,
      assigned_team, dependencies, risks, notes
    } = req.body;

    db.run(
      `INSERT INTO applications 
       (name, description, pega_version, complexity_level, business_priority,
        estimated_effort_days, start_date, target_completion_date, team_lead,
        assigned_team, dependencies, risks, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, description, pega_version, complexity_level, business_priority,
       estimated_effort_days, start_date, target_completion_date, team_lead,
       assigned_team, dependencies, risks, notes],
      function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json({ id: this.lastID, message: 'Application created successfully' });
      }
    );
  });

  router.put('/api/applications/:id', (req, res) => {
    const { id } = req.params;
    const {
      name, description, pega_version, complexity_level, business_priority,
      estimated_effort_days, actual_effort_days, status, start_date,
      target_completion_date, actual_completion_date, jira_epic_key,
      github_repo_url, team_lead, assigned_team, dependencies, risks, notes
    } = req.body;

    db.run(
      `UPDATE applications SET 
       name = ?, description = ?, pega_version = ?, complexity_level = ?,
       business_priority = ?, estimated_effort_days = ?, actual_effort_days = ?,
       status = ?, start_date = ?, target_completion_date = ?,
       actual_completion_date = ?, jira_epic_key = ?, github_repo_url = ?,
       team_lead = ?, assigned_team = ?, dependencies = ?, risks = ?,
       notes = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [name, description, pega_version, complexity_level, business_priority,
       estimated_effort_days, actual_effort_days, status, start_date,
       target_completion_date, actual_completion_date, jira_epic_key,
       github_repo_url, team_lead, assigned_team, dependencies, risks, notes, id],
      function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json({ message: 'Application updated successfully' });
      }
    );
  });

  router.delete('/api/applications/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM applications WHERE id = ?', [id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: 'Application deleted successfully' });
    });
  });

  // Teams routes
  router.get('/api/teams', (req, res) => {
    db.all('SELECT * FROM teams ORDER BY name', (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    });
  });

  router.post('/api/teams', (req, res) => {
    const { name, lead, members, capacity, specialization } = req.body;
    db.run(
      'INSERT INTO teams (name, lead, members, capacity, specialization) VALUES (?, ?, ?, ?, ?)',
      [name, lead, members, capacity, specialization],
      function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json({ id: this.lastID, message: 'Team created successfully' });
      }
    );
  });

  // Milestones routes
  router.get('/api/milestones', (req, res) => {
    db.all('SELECT * FROM milestones ORDER BY target_date', (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json(rows);
    });
  });

  router.post('/api/milestones', (req, res) => {
    const { name, description, target_date, applications, dependencies } = req.body;
    db.run(
      'INSERT INTO milestones (name, description, target_date, applications, dependencies) VALUES (?, ?, ?, ?, ?)',
      [name, description, target_date, applications, dependencies],
      function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json({ id: this.lastID, message: 'Milestone created successfully' });
      }
    );
  });

  // Dashboard metrics
  router.get('/api/dashboard/metrics', (req, res) => {
    const metrics = {};
    
    // Get application counts by status
    db.all(`
      SELECT status, COUNT(*) as count 
      FROM applications 
      GROUP BY status
    `, (err, statusCounts) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      metrics.applicationsByStatus = statusCounts;

      // Get team workload
      db.all(`
        SELECT assigned_team, COUNT(*) as count, 
               SUM(estimated_effort_days) as total_effort
        FROM applications 
        WHERE status != 'Completed'
        GROUP BY assigned_team
      `, (err, teamWorkload) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        metrics.teamWorkload = teamWorkload;

        // Get progress metrics
        db.get(`
          SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
            SUM(estimated_effort_days) as total_estimated_effort,
            SUM(CASE WHEN status = 'Completed' THEN actual_effort_days ELSE 0 END) as total_actual_effort
          FROM applications
        `, (err, progress) => {
          if (err) {
            res.status(500).json({ error: err.message });
            return;
          }
          metrics.progress = progress;
          res.json(metrics);
        });
      });
    });
  });

  // Jira integration routes
  router.get('/api/jira/issues/:applicationId', async (req, res) => {
    try {
      const { applicationId } = req.params;
      const issues = await jiraService.getIssuesForApplication(applicationId);
      res.json(issues);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  router.post('/api/jira/sync', async (req, res) => {
    try {
      const result = await jiraService.syncIssues();
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // GitHub integration routes
  router.get('/api/github/commits/:applicationId', async (req, res) => {
    try {
      const { applicationId } = req.params;
      const commits = await githubService.getCommitsForApplication(applicationId);
      res.json(commits);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  router.post('/api/github/sync', async (req, res) => {
    try {
      const result = await githubService.syncCommits();
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Configuration routes
  router.get('/api/config', (req, res) => {
    db.all('SELECT * FROM config', (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      const config = {};
      rows.forEach(row => {
        config[row.key] = row.value;
      });
      res.json(config);
    });
  });

  router.post('/api/config', (req, res) => {
    const { key, value } = req.body;
    db.run(
      'INSERT OR REPLACE INTO config (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
      [key, value],
      function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json({ message: 'Configuration updated successfully' });
      }
    );
  });

  app.use(router);
};

module.exports = { setupRoutes };