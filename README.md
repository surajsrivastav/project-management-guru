# Tech Migration Manager

A comprehensive project management application designed for senior program managers to oversee large-scale technology migrations, specifically from Pega platform applications to React and Node.js.

## 🚀 Features

### Core Functionality
- **Application Inventory Management**: Track all applications being migrated with detailed metadata
- **Team Management**: Organize development teams and track their capacity
- **Milestone Tracking**: Set and monitor migration milestones and deadlines
- **Real-time Dashboard**: Comprehensive overview of migration progress
- **Advanced Reporting**: Detailed analytics and performance metrics

### Integrations
- **Jira Integration**: Sync issues, epics, and project data
- **GitHub Integration**: Track commits, repositories, and development activity
- **Real-time Updates**: Live updates via WebSocket connections

### Key Metrics
- Application completion status
- Team workload distribution
- Effort estimation vs. actual tracking
- Velocity and burndown charts
- Risk and dependency management

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js
- **SQLite** database for data persistence
- **Socket.IO** for real-time communication
- **Axios** for external API integrations

### Frontend
- **React** with TypeScript
- **Material-UI** for modern, responsive UI components
- **Recharts** for data visualization
- **React Router** for navigation

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager
- Git

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd tech-migration-manager

# Install server dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### 2. Environment Configuration

```bash
# Copy the example environment file
cp .env.example .env

# Edit the .env file with your configuration
nano .env
```

### 3. Configure Your Environment

Edit the `.env` file with your specific settings:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database
DB_PATH=./data/migration.db

# Jira Integration (Optional)
JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_USERNAME=your-email@company.com
JIRA_API_TOKEN=your-jira-api-token
JIRA_PROJECT_KEY=YOUR_PROJECT_KEY

# GitHub Integration (Optional)
GITHUB_TOKEN=your-github-personal-access-token
GITHUB_ORG=your-organization
GITHUB_REPO_PREFIX=migration-

# Authentication
JWT_SECRET=your-super-secret-jwt-key-here
SESSION_SECRET=your-session-secret-here
```

### 4. Start the Application

```bash
# Start the development server
npm run dev

# Or start production server
npm start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

## 🔧 Configuration

### Jira Integration Setup

1. **Create API Token**:
   - Go to [Atlassian Account Settings](https://id.atlassian.com/manage-profile/security/api-tokens)
   - Create a new API token
   - Copy the token to your `.env` file

2. **Get Project Key**:
   - Navigate to your Jira project
   - The project key is visible in the URL or project settings

3. **Configure in App**:
   - Go to Settings → Jira tab
   - Enter your Jira URL, username, API token, and project key
   - Test the connection

### GitHub Integration Setup

1. **Create Personal Access Token**:
   - Go to [GitHub Settings → Developer settings → Personal access tokens](https://github.com/settings/tokens)
   - Generate a new token with the following permissions:
     - `repo` (Full control of private repositories)
     - `read:org` (Read org and team membership)
     - `read:user` (Read user profile data)

2. **Configure in App**:
   - Go to Settings → GitHub tab
   - Enter your token, organization name, and repository prefix
   - Test the connection

## 📊 Usage Guide

### Getting Started

1. **Dashboard Overview**: Start at the main dashboard to see overall migration progress
2. **Add Applications**: Use the Applications page to add your Pega applications
3. **Set Up Teams**: Configure your development teams in the Teams section
4. **Create Milestones**: Define key milestones and deadlines
5. **Configure Integrations**: Set up Jira and GitHub connections in Settings

### Managing Applications

1. **Add New Application**:
   - Click "Add Application" on the Applications page
   - Fill in application details (name, description, Pega version)
   - Set complexity level and business priority
   - Assign to a team and team lead
   - Add estimated effort and target dates

2. **Track Progress**:
   - Update application status as work progresses
   - Record actual effort vs. estimated effort
   - Add notes and risk assessments
   - Link to Jira epics and GitHub repositories

### Team Management

1. **Create Teams**:
   - Define team names and specializations
   - Set team capacity and assign team leads
   - Add team members

2. **Monitor Workload**:
   - View team workload distribution on the dashboard
   - Track capacity utilization
   - Identify over/under-allocated teams

### Milestone Tracking

1. **Create Milestones**:
   - Define key migration milestones
   - Set target dates and dependencies
   - Associate applications with milestones

2. **Monitor Progress**:
   - Track milestone completion status
   - Identify overdue milestones
   - View milestone progress charts

## 📈 Reports and Analytics

### Available Reports

1. **Team Velocity**: Track team performance over time
2. **Burndown Charts**: Monitor sprint progress
3. **Application Status**: Distribution of applications by status
4. **Team Workload**: Workload distribution across teams
5. **Detailed Application Report**: Comprehensive application details

### Exporting Data

- Export application data to CSV format
- Generate custom reports based on filters
- Download charts and visualizations

## 🔒 Security Considerations

### Environment Variables
- Never commit `.env` files to version control
- Use strong, unique secrets for JWT and session keys
- Rotate API tokens regularly

### API Security
- All API endpoints require proper authentication
- Input validation on all user inputs
- SQL injection protection through parameterized queries

### Data Protection
- Sensitive data is encrypted in transit
- API tokens are stored securely
- Regular database backups recommended

## 🚀 Deployment

### Production Deployment

1. **Build the Application**:
   ```bash
   npm run build
   ```

2. **Set Production Environment**:
   ```bash
   export NODE_ENV=production
   ```

3. **Start Production Server**:
   ```bash
   npm start
   ```

### Docker Deployment (Optional)

```dockerfile
# Dockerfile example
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Errors**:
   - Ensure the data directory exists and is writable
   - Check database file permissions

2. **Jira Integration Issues**:
   - Verify API token permissions
   - Check project key format
   - Ensure Jira URL is correct

3. **GitHub Integration Issues**:
   - Verify token has required permissions
   - Check organization name spelling
   - Ensure repository naming convention

4. **Port Conflicts**:
   - Change PORT in `.env` file if 3001 is in use
   - Update client API base URL accordingly

### Logs and Debugging

- Check server console for error messages
- Enable debug logging by setting `NODE_ENV=development`
- Review browser console for frontend errors

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the configuration guide

## 🔄 Updates and Maintenance

### Regular Maintenance Tasks

1. **Database Cleanup**: Remove old or completed applications
2. **Token Rotation**: Update API tokens regularly
3. **Backup**: Regular database backups
4. **Updates**: Keep dependencies updated

### Monitoring

- Monitor application performance
- Track error rates and response times
- Review team velocity trends
- Monitor milestone completion rates

---

**Built for Senior Program Managers** - Streamline your Pega to React/Node.js migration with comprehensive project management tools.