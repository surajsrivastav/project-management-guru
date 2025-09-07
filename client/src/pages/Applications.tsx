import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Card,
  CardContent,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Fab,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  GitHub as GitHubIcon,
  BugReport as BugReportIcon,
  Sync as SyncIcon,
} from '@mui/icons-material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import api from '../services/api';
import { useSocket } from '../contexts/SocketContext';

interface Application {
  id: number;
  name: string;
  description: string;
  pega_version: string;
  complexity_level: 'Low' | 'Medium' | 'High' | 'Critical';
  business_priority: 'Low' | 'Medium' | 'High' | 'Critical';
  estimated_effort_days: number;
  actual_effort_days?: number;
  status: 'Not Started' | 'In Progress' | 'Code Review' | 'Testing' | 'Completed' | 'On Hold';
  start_date?: string;
  target_completion_date?: string;
  actual_completion_date?: string;
  jira_epic_key?: string;
  github_repo_url?: string;
  team_lead: string;
  assigned_team: string;
  dependencies?: string;
  risks?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

const Applications: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  const [formData, setFormData] = useState<Partial<Application>>({});
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
  const { socket } = useSocket();

  useEffect(() => {
    fetchApplications();

    if (socket) {
      socket.on('application-updated', handleApplicationUpdate);
      return () => {
        socket.off('application-updated');
      };
    }
  }, [socket]);

  const fetchApplications = async () => {
    try {
      const response = await api.get('/applications');
      setApplications(response.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
      showSnackbar('Error fetching applications', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApplicationUpdate = (data: { applicationId: number; data: any }) => {
    setApplications(prev => 
      prev.map(app => 
        app.id === data.applicationId ? { ...app, ...data.data } : app
      )
    );
  };

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleOpenDialog = (app?: Application) => {
    if (app) {
      setEditingApp(app);
      setFormData(app);
    } else {
      setEditingApp(null);
      setFormData({
        complexity_level: 'Medium',
        business_priority: 'Medium',
        status: 'Not Started',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingApp(null);
    setFormData({});
  };

  const handleSave = async () => {
    try {
      if (editingApp) {
        await api.put(`/applications/${editingApp.id}`, formData);
        showSnackbar('Application updated successfully', 'success');
      } else {
        await api.post('/applications', formData);
        showSnackbar('Application created successfully', 'success');
      }
      fetchApplications();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving application:', error);
      showSnackbar('Error saving application', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      try {
        await api.delete(`/applications/${id}`);
        showSnackbar('Application deleted successfully', 'success');
        fetchApplications();
      } catch (error) {
        console.error('Error deleting application:', error);
        showSnackbar('Error deleting application', 'error');
      }
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, app: Application) => {
    setAnchorEl(event.currentTarget);
    setSelectedApp(app);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedApp(null);
  };

  const handleSyncJira = async () => {
    if (selectedApp) {
      try {
        await api.get(`/jira/issues/${selectedApp.id}`);
        showSnackbar('Jira issues synced successfully', 'success');
      } catch (error) {
        console.error('Error syncing Jira:', error);
        showSnackbar('Error syncing Jira issues', 'error');
      }
    }
    handleMenuClose();
  };

  const handleSyncGitHub = async () => {
    if (selectedApp) {
      try {
        await api.get(`/github/commits/${selectedApp.id}`);
        showSnackbar('GitHub commits synced successfully', 'success');
      } catch (error) {
        console.error('Error syncing GitHub:', error);
        showSnackbar('Error syncing GitHub commits', 'error');
      }
    }
    handleMenuClose();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'success';
      case 'In Progress': return 'primary';
      case 'Code Review': return 'warning';
      case 'Testing': return 'info';
      case 'On Hold': return 'error';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'error';
      case 'High': return 'warning';
      case 'Medium': return 'info';
      case 'Low': return 'success';
      default: return 'default';
    }
  };

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Application Name', width: 200, flex: 1 },
    { field: 'pega_version', headerName: 'Pega Version', width: 120 },
    { 
      field: 'complexity_level', 
      headerName: 'Complexity', 
      width: 120,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          color={params.value === 'Critical' ? 'error' : params.value === 'High' ? 'warning' : 'default'}
          size="small"
        />
      )
    },
    { 
      field: 'business_priority', 
      headerName: 'Priority', 
      width: 120,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          color={getPriorityColor(params.value) as any}
          size="small"
        />
      )
    },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: 130,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          color={getStatusColor(params.value) as any}
          size="small"
        />
      )
    },
    { field: 'estimated_effort_days', headerName: 'Est. Days', width: 100 },
    { field: 'team_lead', headerName: 'Team Lead', width: 150 },
    { field: 'assigned_team', headerName: 'Team', width: 150 },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<EditIcon />}
          label="Edit"
          onClick={() => handleOpenDialog(params.row)}
        />,
        <GridActionsCellItem
          icon={<DeleteIcon />}
          label="Delete"
          onClick={() => handleDelete(params.row.id)}
        />,
      ],
    },
  ];

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" gutterBottom>
              Applications
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage your Pega to React/Node.js migration applications
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            Add Application
          </Button>
        </Box>

        <Card>
          <CardContent>
            <DataGrid
              rows={applications}
              columns={columns}
              loading={loading}
              autoHeight
              pageSizeOptions={[10, 25, 50]}
              initialState={{
                pagination: { paginationModel: { pageSize: 25 } },
              }}
              disableRowSelectionOnClick
            />
          </CardContent>
        </Card>

        {/* Add/Edit Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {editingApp ? 'Edit Application' : 'Add New Application'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Application Name"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Pega Version"
                  value={formData.pega_version || ''}
                  onChange={(e) => setFormData({ ...formData, pega_version: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Complexity Level"
                  value={formData.complexity_level || 'Medium'}
                  onChange={(e) => setFormData({ ...formData, complexity_level: e.target.value as any })}
                >
                  <MenuItem value="Low">Low</MenuItem>
                  <MenuItem value="Medium">Medium</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                  <MenuItem value="Critical">Critical</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Business Priority"
                  value={formData.business_priority || 'Medium'}
                  onChange={(e) => setFormData({ ...formData, business_priority: e.target.value as any })}
                >
                  <MenuItem value="Low">Low</MenuItem>
                  <MenuItem value="Medium">Medium</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                  <MenuItem value="Critical">Critical</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Estimated Effort (Days)"
                  type="number"
                  value={formData.estimated_effort_days || ''}
                  onChange={(e) => setFormData({ ...formData, estimated_effort_days: parseInt(e.target.value) || 0 })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Status"
                  value={formData.status || 'Not Started'}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                >
                  <MenuItem value="Not Started">Not Started</MenuItem>
                  <MenuItem value="In Progress">In Progress</MenuItem>
                  <MenuItem value="Code Review">Code Review</MenuItem>
                  <MenuItem value="Testing">Testing</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="On Hold">On Hold</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Team Lead"
                  value={formData.team_lead || ''}
                  onChange={(e) => setFormData({ ...formData, team_lead: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Assigned Team"
                  value={formData.assigned_team || ''}
                  onChange={(e) => setFormData({ ...formData, assigned_team: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Start Date"
                  value={formData.start_date ? new Date(formData.start_date) : null}
                  onChange={(date) => setFormData({ ...formData, start_date: date?.toISOString().split('T')[0] })}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Target Completion Date"
                  value={formData.target_completion_date ? new Date(formData.target_completion_date) : null}
                  onChange={(date) => setFormData({ ...formData, target_completion_date: date?.toISOString().split('T')[0] })}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Jira Epic Key"
                  value={formData.jira_epic_key || ''}
                  onChange={(e) => setFormData({ ...formData, jira_epic_key: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="GitHub Repository URL"
                  value={formData.github_repo_url || ''}
                  onChange={(e) => setFormData({ ...formData, github_repo_url: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Dependencies"
                  multiline
                  rows={2}
                  value={formData.dependencies || ''}
                  onChange={(e) => setFormData({ ...formData, dependencies: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Risks"
                  multiline
                  rows={2}
                  value={formData.risks || ''}
                  onChange={(e) => setFormData({ ...formData, risks: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={3}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleSave} variant="contained">
              {editingApp ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Context Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleSyncJira}>
            <BugReportIcon sx={{ mr: 1 }} />
            Sync Jira Issues
          </MenuItem>
          <MenuItem onClick={handleSyncGitHub}>
            <GitHubIcon sx={{ mr: 1 }} />
            Sync GitHub Commits
          </MenuItem>
        </Menu>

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
    </LocalizationProvider>
  );
};

export default Applications;