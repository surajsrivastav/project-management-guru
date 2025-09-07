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
  Fab,
  Alert,
  Snackbar,
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Timeline as TimelineIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import api from '../services/api';

interface Milestone {
  id: number;
  name: string;
  description: string;
  target_date: string;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'Delayed';
  applications: string;
  dependencies: string;
  created_at: string;
}

const Milestones: React.FC = () => {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);
  const [formData, setFormData] = useState<Partial<Milestone>>({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    fetchMilestones();
  }, []);

  const fetchMilestones = async () => {
    try {
      const response = await api.get('/milestones');
      setMilestones(response.data);
    } catch (error) {
      console.error('Error fetching milestones:', error);
      showSnackbar('Error fetching milestones', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleOpenDialog = (milestone?: Milestone) => {
    if (milestone) {
      setEditingMilestone(milestone);
      setFormData(milestone);
    } else {
      setEditingMilestone(null);
      setFormData({
        status: 'Not Started',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingMilestone(null);
    setFormData({});
  };

  const handleSave = async () => {
    try {
      if (editingMilestone) {
        await api.put(`/milestones/${editingMilestone.id}`, formData);
        showSnackbar('Milestone updated successfully', 'success');
      } else {
        await api.post('/milestones', formData);
        showSnackbar('Milestone created successfully', 'success');
      }
      fetchMilestones();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving milestone:', error);
      showSnackbar('Error saving milestone', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this milestone?')) {
      try {
        await api.delete(`/milestones/${id}`);
        showSnackbar('Milestone deleted successfully', 'success');
        fetchMilestones();
      } catch (error) {
        console.error('Error deleting milestone:', error);
        showSnackbar('Error deleting milestone', 'error');
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'success';
      case 'In Progress': return 'primary';
      case 'Delayed': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed': return <CheckCircleIcon />;
      case 'In Progress': return <ScheduleIcon />;
      default: return <TimelineIcon />;
    }
  };

  const isOverdue = (targetDate: string, status: string) => {
    if (status === 'Completed') return false;
    return new Date(targetDate) < new Date();
  };

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Milestone Name', width: 250, flex: 1 },
    { 
      field: 'target_date', 
      headerName: 'Target Date', 
      width: 150,
      renderCell: (params) => {
        const isOverdue = new Date(params.value) < new Date() && params.row.status !== 'Completed';
        return (
          <Box>
            <Typography variant="body2" color={isOverdue ? 'error' : 'inherit'}>
              {new Date(params.value).toLocaleDateString()}
            </Typography>
            {isOverdue && (
              <Chip label="Overdue" size="small" color="error" />
            )}
          </Box>
        );
      }
    },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: 130,
      renderCell: (params) => (
        <Chip 
          icon={getStatusIcon(params.value)}
          label={params.value} 
          color={getStatusColor(params.value) as any}
          size="small"
        />
      )
    },
    { 
      field: 'applications', 
      headerName: 'Applications', 
      width: 200,
      renderCell: (params) => {
        const apps = params.value ? params.value.split(',').map((a: string) => a.trim()) : [];
        return (
          <Box>
            {apps.slice(0, 2).map((app: string, index: number) => (
              <Chip key={index} label={app} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
            ))}
            {apps.length > 2 && (
              <Chip label={`+${apps.length - 2} more`} size="small" variant="outlined" />
            )}
          </Box>
        );
      }
    },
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

  const completedMilestones = milestones.filter(m => m.status === 'Completed').length;
  const totalMilestones = milestones.length;
  const progressPercentage = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" gutterBottom>
              Milestones
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Track your migration milestones and timeline
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            Add Milestone
          </Button>
        </Box>

        {/* Progress Overview */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Overall Milestone Progress
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2">
                  {progressPercentage.toFixed(1)}% Complete
                </Typography>
                <Typography variant="body2">
                  {completedMilestones} / {totalMilestones} milestones
                </Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={progressPercentage} 
                sx={{ height: 8, borderRadius: 4 }}
              />
            </Box>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={3}>
                <Box textAlign="center">
                  <Typography variant="h4" color="success.main">
                    {completedMilestones}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completed
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box textAlign="center">
                  <Typography variant="h4" color="primary.main">
                    {milestones.filter(m => m.status === 'In Progress').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    In Progress
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box textAlign="center">
                  <Typography variant="h4" color="error.main">
                    {milestones.filter(m => isOverdue(m.target_date, m.status)).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Overdue
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Box textAlign="center">
                  <Typography variant="h4" color="text.secondary">
                    {milestones.filter(m => m.status === 'Not Started').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Not Started
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <DataGrid
              rows={milestones}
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
            {editingMilestone ? 'Edit Milestone' : 'Add New Milestone'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Milestone Name"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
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
                <DatePicker
                  label="Target Date"
                  value={formData.target_date ? new Date(formData.target_date) : null}
                  onChange={(date) => setFormData({ ...formData, target_date: date?.toISOString().split('T')[0] })}
                  slotProps={{ textField: { fullWidth: true } }}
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
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="Delayed">Delayed</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Applications"
                  multiline
                  rows={2}
                  value={formData.applications || ''}
                  onChange={(e) => setFormData({ ...formData, applications: e.target.value })}
                  placeholder="Enter application names separated by commas"
                  helperText="Separate multiple applications with commas"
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
                  placeholder="List any dependencies or prerequisites"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button onClick={handleSave} variant="contained">
              {editingMilestone ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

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

export default Milestones;