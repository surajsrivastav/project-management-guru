const axios = require('axios');
const { getDatabase } = require('../database');

class GitHubService {
  constructor() {
    this.token = process.env.GITHUB_TOKEN;
    this.org = process.env.GITHUB_ORG;
    this.repoPrefix = process.env.GITHUB_REPO_PREFIX || 'migration-';
    
    this.client = axios.create({
      baseURL: 'https://api.github.com',
      headers: {
        'Authorization': `token ${this.token}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Tech-Migration-Manager'
      }
    });
  }

  async getCommitsForApplication(applicationId) {
    const db = getDatabase();
    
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
          let commits = [];
          
          if (application.github_repo_url) {
            // Extract repo name from URL
            const repoName = this.extractRepoName(application.github_repo_url);
            commits = await this.getCommitsFromRepo(repoName);
          } else {
            // Try to find repo by naming convention
            const repoName = `${this.repoPrefix}${application.name.toLowerCase().replace(/\s+/g, '-')}`;
            try {
              commits = await this.getCommitsFromRepo(repoName);
            } catch (error) {
              console.log(`No repository found for application: ${application.name}`);
            }
          }

          // Store commits in local database
          await this.storeCommits(commits, applicationId);
          
          resolve(commits);
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  async getCommitsFromRepo(repoName) {
    try {
      const response = await this.client.get(`/repos/${this.org}/${repoName}/commits`, {
        params: {
          per_page: 100,
          since: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString() // Last 90 days
        }
      });

      return response.data.map(commit => ({
        sha: commit.sha,
        message: commit.commit.message,
        author: commit.commit.author.name,
        date: commit.commit.author.date,
        github_repo: repoName
      }));
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error(`Repository ${repoName} not found`);
      }
      throw error;
    }
  }

  async storeCommits(commits, applicationId) {
    const db = getDatabase();
    
    for (const commit of commits) {
      db.run(
        `INSERT OR REPLACE INTO commits 
         (sha, message, author, date, application_id, github_repo)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [commit.sha, commit.message, commit.author, commit.date, applicationId, commit.github_repo]
      );
    }
  }

  async syncCommits() {
    const db = getDatabase();
    
    return new Promise((resolve, reject) => {
      db.all('SELECT id, name, github_repo_url FROM applications', async (err, applications) => {
        if (err) {
          reject(err);
          return;
        }

        try {
          let totalSynced = 0;
          
          for (const app of applications) {
            const commits = await this.getCommitsForApplication(app.id);
            totalSynced += commits.length;
          }
          
          resolve({
            message: `Successfully synced ${totalSynced} commits from GitHub`,
            applicationsProcessed: applications.length,
            totalCommits: totalSynced
          });
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  async createRepository(applicationName, description) {
    try {
      const repoName = `${this.repoPrefix}${applicationName.toLowerCase().replace(/\s+/g, '-')}`;
      
      const repoData = {
        name: repoName,
        description: description,
        private: true,
        auto_init: true,
        gitignore_template: 'Node',
        license_template: 'mit'
      };

      const response = await this.client.post(`/orgs/${this.org}/repos`, repoData);
      return response.data;
    } catch (error) {
      if (error.response?.status === 422) {
        throw new Error(`Repository already exists or invalid name`);
      }
      throw new Error(`Failed to create GitHub repository: ${error.message}`);
    }
  }

  async getRepositoryInfo(repoName) {
    try {
      const response = await this.client.get(`/repos/${this.org}/${repoName}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error(`Repository ${repoName} not found`);
      }
      throw error;
    }
  }

  async getRepositories() {
    try {
      const response = await this.client.get(`/orgs/${this.org}/repos`, {
        params: {
          per_page: 100,
          type: 'all'
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get repositories: ${error.message}`);
    }
  }

  extractRepoName(url) {
    const match = url.match(/github\.com\/[^\/]+\/([^\/]+)/);
    return match ? match[1] : null;
  }

  async getCommitStats(repoName) {
    try {
      const response = await this.client.get(`/repos/${this.org}/${repoName}/stats/contributors`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get commit stats: ${error.message}`);
    }
  }
}

const githubService = new GitHubService();
module.exports = { githubService };