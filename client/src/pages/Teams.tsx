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
  Avatar,
  AvatarGroup,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  Group as GroupIcon,
} from '@mui/icons-material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import api from '../services/api';

interface Team {
  id: number;
  name: string;
  lead: string;
  members: string;
  capacity: number;
  specialization: string;
  created_at: string;
}

const Teams: React.FC = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [formData, setFormData] = useState<Partial<Team>>({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const response = await api.get('/teams');
      setTeams(response.data);
    } catch (error) {
      console.error('Error fetching teams:', error);
      showSnackbar('Error fetching teams', 'error');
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

  const handleOpenDialog = (team?: Team) => {
    if (team) {
      setEditingTeam(team);
      setFormData(team);
    } else {
      setEditingTeam(null);
      setFormData({
        capacity: 0,
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingTeam(null);
    setFormData({});
  };

  const handleSave = async () => {
    try {
      if (editingTeam) {
        await api.put(`/teams/${editingTeam.id}`, formData);
        showSnackbar('Team updated successfully', 'success');
      } else {
        await api.post('/teams', formData);
        showSnackbar('Team created successfully', 'success');
      }
      fetchTeams();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving team:', error);
      showSnackbar('Error saving team', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this team?')) {
      try {
        await api.delete(`/teams/${id}`);
        showSnackbar('Team deleted successfully', 'success');
        fetchTeams();
      } catch (error) {
        console.error('Error deleting team:', error);
        showSnackbar('Error deleting team', 'error');
      }
    }
  };

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Team Name', width: 200, flex: 1 },
    { field: 'lead', headerName: 'Team Lead', width: 150 },
    { 
      field: 'members', 
      headerName: 'Members', 
      width: 200,
      renderCell: (params) => {
        const members = params.value ? params.value.split(',').map((m: string) => m.trim()) : [];
        return (
          <AvatarGroup max={4}>
            {members.map((member: string, index: number) => (
              <Avatar key={index} sx={{ width: 32, height: 32 }}>
                {member.charAt(0).toUpperCase()}
              </Avatar>
            ))}
          </AvatarGroup>
        );
      }
    },
    { field: 'capacity', headerName: 'Capacity', width: 100 },
    { 
      field: 'specialization', 
      headerName: 'Specialization', 
      width: 200,
      renderCell: (params) => (
        <Chip label={params.value} size="small" color="primary" variant="outlined" />
      )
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

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Teams
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your development teams and their capacity
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Add Team
        </Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {teams.map((team) => (
          <Grid item xs={12} sm={6} md={4} key={team.id}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <GroupIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">{team.name}</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Lead: {team.lead}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Capacity: {team.capacity} members
                </Typography>
                <Chip 
                  label={team.specialization} 
                  size="small" 
                  color="primary" 
                  variant="outlined" 
                  sx={{ mt: 1 }}
                />
                <Box display="flex" justifyContent="flex-end" mt={2}>
                  <IconButton 
                    size="small" 
                    onClick={() => handleOpenDialog(team)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton 
                    size="small" 
                    onClick={() => handleDelete(team.id)}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <CardContent>
          <DataGrid
            rows={teams}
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
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingTeam ? 'Edit Team' : 'Add New Team'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Team Name"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Team Lead"
                value={formData.lead || ''}
                onChange={(e) => setFormData({ ...formData, lead: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Capacity"
                type="number"
                value={formData.capacity || 0}
                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Specialization"
                value={formData.specialization || ''}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                placeholder="e.g., React, Node.js, DevOps, QA"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Team Members"
                multiline
                rows={3}
                value={formData.members || ''}
                onChange={(e) => setFormData({ ...formData, members: e.target.value })}
                placeholder="Enter team members separated by commas"
                helperText="Separate multiple members with commas"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            {editingTeam ? 'Update' : 'Create'}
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
  );
};

export default Teams;