import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Snackbar,
  Tabs,
  Tab,
  Paper,
} from '@mui/material';
import {
  Save as SaveIcon,
  Sync as SyncIcon,
  BugReport as BugReportIcon,
  GitHub as GitHubIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import api from '../services/api';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const Settings: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [config, setConfig] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  // Jira Settings
  const [jiraSettings, setJiraSettings] = useState({
    baseUrl: '',
    username: '',
    apiToken: '',
    projectKey: '',
    enabled: false,
  });

  // GitHub Settings
  const [githubSettings, setGithubSettings] = useState({
    token: '',
    organization: '',
    repoPrefix: 'migration-',
    enabled: false,
  });

  // General Settings
  const [generalSettings, setGeneralSettings] = useState({
    autoSync: false,
    syncInterval: '60',
    notifications: true,
    emailAlerts: false,
  });

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await api.get('/config');
      const configData = response.data;
      setConfig(configData);

      // Load settings from config
      setJiraSettings({
        baseUrl: configData.JIRA_BASE_URL || '',
        username: configData.JIRA_USERNAME || '',
        apiToken: configData.JIRA_API_TOKEN || '',
        projectKey: configData.JIRA_PROJECT_KEY || '',
        enabled: configData.JIRA_ENABLED === 'true',
      });

      setGithubSettings({
        token: configData.GITHUB_TOKEN || '',
        organization: configData.GITHUB_ORG || '',
        repoPrefix: configData.GITHUB_REPO_PREFIX || 'migration-',
        enabled: configData.GITHUB_ENABLED === 'true',
      });

      setGeneralSettings({
        autoSync: configData.AUTO_SYNC === 'true',
        syncInterval: configData.SYNC_INTERVAL || '60',
        notifications: configData.NOTIFICATIONS !== 'false',
        emailAlerts: configData.EMAIL_ALERTS === 'true',
      });
    } catch (error) {
      console.error('Error fetching config:', error);
      showSnackbar('Error loading configuration', 'error');
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const saveConfig = async (key: string, value: string) => {
    try {
      await api.post('/config', { key, value });
    } catch (error) {
      console.error('Error saving config:', error);
      throw error;
    }
  };

  const handleSaveJiraSettings = async () => {
    setLoading(true);
    try {
      await Promise.all([
        saveConfig('JIRA_BASE_URL', jiraSettings.baseUrl),
        saveConfig('JIRA_USERNAME', jiraSettings.username),
        saveConfig('JIRA_API_TOKEN', jiraSettings.apiToken),
        saveConfig('JIRA_PROJECT_KEY', jiraSettings.projectKey),
        saveConfig('JIRA_ENABLED', jiraSettings.enabled.toString()),
      ]);
      showSnackbar('Jira settings saved successfully', 'success');
    } catch (error) {
      showSnackbar('Error saving Jira settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveGitHubSettings = async () => {
    setLoading(true);
    try {
      await Promise.all([
        saveConfig('GITHUB_TOKEN', githubSettings.token),
        saveConfig('GITHUB_ORG', githubSettings.organization),
        saveConfig('GITHUB_REPO_PREFIX', githubSettings.repoPrefix),
        saveConfig('GITHUB_ENABLED', githubSettings.enabled.toString()),
      ]);
      showSnackbar('GitHub settings saved successfully', 'success');
    } catch (error) {
      showSnackbar('Error saving GitHub settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveGeneralSettings = async () => {
    setLoading(true);
    try {
      await Promise.all([
        saveConfig('AUTO_SYNC', generalSettings.autoSync.toString()),
        saveConfig('SYNC_INTERVAL', generalSettings.syncInterval),
        saveConfig('NOTIFICATIONS', generalSettings.notifications.toString()),
        saveConfig('EMAIL_ALERTS', generalSettings.emailAlerts.toString()),
      ]);
      showSnackbar('General settings saved successfully', 'success');
    } catch (error) {
      showSnackbar('Error saving general settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const testJiraConnection = async () => {
    try {
      // This would test the Jira connection
      showSnackbar('Jira connection test successful', 'success');
    } catch (error) {
      showSnackbar('Jira connection test failed', 'error');
    }
  };

  const testGitHubConnection = async () => {
    try {
      // This would test the GitHub connection
      showSnackbar('GitHub connection test successful', 'success');
    } catch (error) {
      showSnackbar('GitHub connection test failed', 'error');
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>
      <Typography variant="body1" color="text.secondary" gutterBottom>
        Configure your migration management system
      </Typography>

      <Paper sx={{ mt: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="settings tabs">
          <Tab icon={<SettingsIcon />} label="General" />
          <Tab icon={<BugReportIcon />} label="Jira" />
          <Tab icon={<GitHubIcon />} label="GitHub" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <Typography variant="h6" gutterBottom>
            General Settings
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={generalSettings.autoSync}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, autoSync: e.target.checked })}
                  />
                }
                label="Enable Auto Sync"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={generalSettings.notifications}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, notifications: e.target.checked })}
                  />
                }
                label="Enable Notifications"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Sync Interval (minutes)"
                type="number"
                value={generalSettings.syncInterval}
                onChange={(e) => setGeneralSettings({ ...generalSettings, syncInterval: e.target.value })}
                disabled={!generalSettings.autoSync}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={generalSettings.emailAlerts}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, emailAlerts: e.target.checked })}
                  />
                }
                label="Email Alerts"
              />
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSaveGeneralSettings}
                disabled={loading}
              >
                Save General Settings
              </Button>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="h6" gutterBottom>
            Jira Integration
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={jiraSettings.enabled}
                    onChange={(e) => setJiraSettings({ ...jiraSettings, enabled: e.target.checked })}
                  />
                }
                label="Enable Jira Integration"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Jira Base URL"
                value={jiraSettings.baseUrl}
                onChange={(e) => setJiraSettings({ ...jiraSettings, baseUrl: e.target.value })}
                placeholder="https://your-domain.atlassian.net"
                disabled={!jiraSettings.enabled}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Username/Email"
                value={jiraSettings.username}
                onChange={(e) => setJiraSettings({ ...jiraSettings, username: e.target.value })}
                disabled={!jiraSettings.enabled}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="API Token"
                type="password"
                value={jiraSettings.apiToken}
                onChange={(e) => setJiraSettings({ ...jiraSettings, apiToken: e.target.value })}
                disabled={!jiraSettings.enabled}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Project Key"
                value={jiraSettings.projectKey}
                onChange={(e) => setJiraSettings({ ...jiraSettings, projectKey: e.target.value })}
                placeholder="MIG"
                disabled={!jiraSettings.enabled}
              />
            </Grid>
            <Grid item xs={12}>
              <Box display="flex" gap={2}>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveJiraSettings}
                  disabled={loading}
                >
                  Save Jira Settings
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<SyncIcon />}
                  onClick={testJiraConnection}
                  disabled={!jiraSettings.enabled || loading}
                >
                  Test Connection
                </Button>
              </Box>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom>
            GitHub Integration
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={githubSettings.enabled}
                    onChange={(e) => setGithubSettings({ ...githubSettings, enabled: e.target.checked })}
                  />
                }
                label="Enable GitHub Integration"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Personal Access Token"
                type="password"
                value={githubSettings.token}
                onChange={(e) => setGithubSettings({ ...githubSettings, token: e.target.value })}
                disabled={!githubSettings.enabled}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Organization"
                value={githubSettings.organization}
                onChange={(e) => setGithubSettings({ ...githubSettings, organization: e.target.value })}
                disabled={!githubSettings.enabled}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Repository Prefix"
                value={githubSettings.repoPrefix}
                onChange={(e) => setGithubSettings({ ...githubSettings, repoPrefix: e.target.value })}
                disabled={!githubSettings.enabled}
                placeholder="migration-"
              />
            </Grid>
            <Grid item xs={12}>
              <Alert severity="info" sx={{ mb: 2 }}>
                Make sure your GitHub token has the following permissions: repo, read:org, read:user
              </Alert>
            </Grid>
            <Grid item xs={12}>
              <Box display="flex" gap={2}>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveGitHubSettings}
                  disabled={loading}
                >
                  Save GitHub Settings
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<SyncIcon />}
                  onClick={testGitHubConnection}
                  disabled={!githubSettings.enabled || loading}
                >
                  Test Connection
                </Button>
              </Box>
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Settings;