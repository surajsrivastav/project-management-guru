const axios = require('axios');
const { getDatabase } = require('../database');

class JiraService {
  constructor() {
    this.baseURL = process.env.JIRA_BASE_URL;
    this.username = process.env.JIRA_USERNAME;
    this.apiToken = process.env.JIRA_API_TOKEN;
    this.projectKey = process.env.JIRA_PROJECT_KEY;
    
    this.client = axios.create({
      baseURL: `${this.baseURL}/rest/api/3`,
      auth: {
        username: this.username,
        password: this.apiToken
      },
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
  }

  async getIssuesForApplication(applicationId) {
    const db = getDatabase();
    
    // First get the application details
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM applications WHERE id = ?', [applicationId], async (err, application) => {
        if (err) {
          reject(err);
          return;
        }
        
        if (!application) {
          reject(new Error('Application not found'));
          return;
        }

        try {
          // Get issues from Jira
          const jql = application.jira_epic_key 
            ? `project = ${this.projectKey} AND "Epic Link" = ${application.jira_epic_key}`
            : `project = ${this.projectKey} AND summary ~ "${application.name}"`;
          
          const response = await this.client.get('/search', {
            params: {
              jql: jql,
              maxResults: 100,
              fields: 'summary,status,assignee,priority,created,updated,resolutiondate,issuetype'
            }
          });

          const issues = response.data.issues.map(issue => ({
            jira_key: issue.key,
            title: issue.fields.summary,
            status: issue.fields.status.name,
            priority: issue.fields.priority?.name || 'Medium',
            assignee: issue.fields.assignee?.displayName || 'Unassigned',
            issue_type: issue.fields.issuetype.name,
            created_date: issue.fields.created,
            updated_date: issue.fields.updated,
            resolution_date: issue.fields.resolutiondate
          }));

          // Store issues in local database
          await this.storeIssues(issues, applicationId);
          
          resolve(issues);
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  async storeIssues(issues, applicationId) {
    const db = getDatabase();
    
    for (const issue of issues) {
      db.run(
        `INSERT OR REPLACE INTO issues 
         (jira_key, title, description, issue_type, status, priority, assignee, 
          application_id, created_date, updated_date, resolution_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          issue.jira_key, issue.title, issue.description || '', issue.issue_type,
          issue.status, issue.priority, issue.assignee, applicationId,
          issue.created_date, issue.updated_date, issue.resolution_date
        ]
      );
    }
  }

  async syncIssues() {
    const db = getDatabase();
    
    return new Promise((resolve, reject) => {
      db.all('SELECT id, jira_epic_key, name FROM applications', async (err, applications) => {
        if (err) {
          reject(err);
          return;
        }

        try {
          let totalSynced = 0;
          
          for (const app of applications) {
            if (app.jira_epic_key) {
              const issues = await this.getIssuesForApplication(app.id);
              totalSynced += issues.length;
            }
          }
          
          resolve({
            message: `Successfully synced ${totalSynced} issues from Jira`,
            applicationsProcessed: applications.length,
            totalIssues: totalSynced
          });
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  async createEpic(applicationName, description) {
    try {
      const epicData = {
        fields: {
          project: { key: this.projectKey },
          summary: `Migrate ${applicationName}`,
          description: description,
          issuetype: { name: 'Epic' },
          customfield_10014: applicationName // Epic Name field (adjust field ID as needed)
        }
      };

      const response = await this.client.post('/issue', epicData);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to create Jira epic: ${error.message}`);
    }
  }

  async getProjectInfo() {
    try {
      const response = await this.client.get(`/project/${this.projectKey}`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get project info: ${error.message}`);
    }
  }

  async getIssueTypes() {
    try {
      const response = await this.client.get(`/project/${this.projectKey}`);
      return response.data.issueTypes;
    } catch (error) {
      throw new Error(`Failed to get issue types: ${error.message}`);
    }
  }
}

const jiraService = new JiraService();
module.exports = { jiraService };