# Setup Guide - Tech Migration Manager

This guide will walk you through setting up the Tech Migration Manager application for your Pega to React/Node.js migration project.

## 📋 Pre-Setup Checklist

Before you begin, ensure you have:

- [ ] Node.js v16+ installed
- [ ] npm or yarn package manager
- [ ] Access to your Jira instance (optional)
- [ ] GitHub organization access (optional)
- [ ] Admin rights to create API tokens

## 🚀 Step-by-Step Setup

### Step 1: Initial Installation

```bash
# 1. Navigate to your project directory
cd /path/to/your/project

# 2. Install server dependencies
npm install

# 3. Install client dependencies
cd client
npm install
cd ..
```

### Step 2: Environment Configuration

```bash
# 1. Copy the example environment file
cp .env.example .env

# 2. Open the .env file in your preferred editor
nano .env  # or code .env, vim .env, etc.
```

### Step 3: Configure Basic Settings

Edit your `.env` file with the following minimum configuration:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database
DB_PATH=./data/migration.db

# Authentication (Generate strong secrets)
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
SESSION_SECRET=your-session-secret-here-also-make-it-long-and-random
```

**Important**: Generate strong, unique secrets for JWT_SECRET and SESSION_SECRET. You can use:
```bash
# Generate random secrets
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Step 4: Start the Application

```bash
# Start the development server
npm run dev
```

You should see output similar to:
```
🚀 Migration Manager Server running on port 3001
📊 Dashboard available at http://localhost:3001
🔧 Environment: development
📁 Connected to SQLite database
```

### Step 5: Access the Application

Open your browser and navigate to:
- **Application**: http://localhost:3001
- **API Endpoints**: http://localhost:3001/api/

## 🔧 Optional Integrations Setup

### Jira Integration

If you want to integrate with Jira for issue tracking:

#### 1. Create Jira API Token

1. Go to [Atlassian Account Settings](https://id.atlassian.com/manage-profile/security/api-tokens)
2. Click "Create API token"
3. Give it a descriptive name (e.g., "Migration Manager")
4. Copy the generated token

#### 2. Get Your Jira Information

- **Base URL**: Your Jira instance URL (e.g., `https://yourcompany.atlassian.net`)
- **Username**: Your email address used for Jira
- **Project Key**: The key of your Jira project (visible in project URL)

#### 3. Configure in Application

1. Go to http://localhost:3001/settings
2. Click on the "Jira" tab
3. Enable Jira integration
4. Enter your Jira details:
   - Base URL
   - Username/Email
   - API Token
   - Project Key
5. Click "Save Jira Settings"
6. Click "Test Connection" to verify

### GitHub Integration

If you want to integrate with GitHub for repository tracking:

#### 1. Create GitHub Personal Access Token

1. Go to [GitHub Settings → Developer settings → Personal access tokens](https://github.com/settings/tokens)
2. Click "Generate new token (classic)"
3. Select the following scopes:
   - `repo` (Full control of private repositories)
   - `read:org` (Read org and team membership)
   - `read:user` (Read user profile data)
4. Copy the generated token

#### 2. Configure in Application

1. Go to http://localhost:3001/settings
2. Click on the "GitHub" tab
3. Enable GitHub integration
4. Enter your GitHub details:
   - Personal Access Token
   - Organization name
   - Repository prefix (default: "migration-")
5. Click "Save GitHub Settings"
6. Click "Test Connection" to verify

## 📊 Initial Data Setup

### Step 1: Add Your Teams

1. Go to the "Teams" page
2. Click "Add Team"
3. Create teams for your migration:
   - Frontend Team (React specialists)
   - Backend Team (Node.js specialists)
   - DevOps Team (Infrastructure)
   - QA Team (Testing)

Example team setup:
```
Team Name: Frontend Team
Team Lead: John Doe
Capacity: 5
Specialization: React, UI/UX, Frontend Development
Members: John Doe, Jane Smith, Mike Johnson, Sarah Wilson, Tom Brown
```

### Step 2: Add Your Applications

1. Go to the "Applications" page
2. Click "Add Application"
3. Add each Pega application you're migrating

Example application:
```
Application Name: Customer Portal
Description: Main customer-facing application for account management
Pega Version: 8.6
Complexity Level: High
Business Priority: Critical
Estimated Effort: 45 days
Team Lead: John Doe
Assigned Team: Frontend Team
```

### Step 3: Create Milestones

1. Go to the "Milestones" page
2. Click "Add Milestone"
3. Create key migration milestones

Example milestones:
```
Milestone 1: Foundation Setup
- Target Date: 2024-02-15
- Applications: Customer Portal, Order Management
- Status: In Progress

Milestone 2: Core Features Migration
- Target Date: 2024-04-30
- Applications: Customer Portal, Order Management, Reporting Dashboard
- Status: Not Started
```

## 🎯 First Steps After Setup

### 1. Explore the Dashboard

- Review the migration overview
- Check team workload distribution
- Monitor application status

### 2. Configure Notifications

- Go to Settings → General tab
- Enable notifications and email alerts
- Set up auto-sync intervals

### 3. Import Existing Data (Optional)

If you have existing project data:
- Export from your current project management tool
- Use the CSV import feature (if available)
- Or manually add applications and milestones

### 4. Set Up Regular Sync

- Configure automatic syncing with Jira and GitHub
- Set appropriate sync intervals (recommended: 60 minutes)
- Monitor sync logs for any issues

## 🔍 Verification Checklist

After setup, verify the following:

- [ ] Application starts without errors
- [ ] Dashboard loads and shows sample data
- [ ] Can add/edit applications
- [ ] Can add/edit teams
- [ ] Can add/edit milestones
- [ ] Jira integration works (if configured)
- [ ] GitHub integration works (if configured)
- [ ] Real-time updates work (try opening multiple browser tabs)
- [ ] Reports generate correctly
- [ ] Settings can be saved and loaded

## 🚨 Troubleshooting Common Issues

### Issue: "Cannot connect to database"

**Solution**: Ensure the data directory exists and is writable:
```bash
mkdir -p data
chmod 755 data
```

### Issue: "Port 3001 already in use"

**Solution**: Change the port in your `.env` file:
```env
PORT=3002
```

### Issue: "Jira connection failed"

**Solutions**:
- Verify your API token is correct
- Check that your Jira URL is accessible
- Ensure your project key is correct
- Verify your username/email is correct

### Issue: "GitHub connection failed"

**Solutions**:
- Verify your personal access token has the correct permissions
- Check that your organization name is spelled correctly
- Ensure the token hasn't expired

### Issue: "Application won't start"

**Solutions**:
- Check that all dependencies are installed: `npm install`
- Verify Node.js version: `node --version` (should be 16+)
- Check for port conflicts
- Review server logs for specific error messages

## 📞 Getting Help

If you encounter issues:

1. Check the troubleshooting section above
2. Review the server console for error messages
3. Check the browser console for frontend errors
4. Verify your environment configuration
5. Ensure all dependencies are properly installed

## 🎉 You're Ready!

Once you've completed the setup and verification, you're ready to start managing your Pega to React/Node.js migration project!

**Next Steps**:
1. Add your actual applications and teams
2. Set up your migration timeline
3. Configure your integrations
4. Start tracking your migration progress

Happy migrating! 🚀