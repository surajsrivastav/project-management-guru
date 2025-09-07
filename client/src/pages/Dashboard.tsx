import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Chip,
  Paper,
} from '@mui/material';
import {
  Apps as AppsIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Group as GroupIcon,
} from '@mui/icons-material';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useSocket } from '../contexts/SocketContext';
import api from '../services/api';

interface DashboardMetrics {
  applicationsByStatus: Array<{ status: string; count: number }>;
  teamWorkload: Array<{ assigned_team: string; count: number; total_effort: number }>;
  progress: {
    total: number;
    completed: number;
    in_progress: number;
    total_estimated_effort: number;
    total_actual_effort: number;
  };
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();

  useEffect(() => {
    fetchMetrics();

    if (socket) {
      socket.emit('join-room', 'dashboard');
      socket.on('dashboard-updated', fetchMetrics);

      return () => {
        socket.emit('leave-room', 'dashboard');
        socket.off('dashboard-updated');
      };
    }
  }, [socket]);

  const fetchMetrics = async () => {
    try {
      const response = await api.get('/dashboard/metrics');
      setMetrics(response.data);
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LinearProgress />;
  }

  if (!metrics) {
    return <Typography>No data available</Typography>;
  }

  const completionPercentage = metrics.progress.total > 0 
    ? (metrics.progress.completed / metrics.progress.total) * 100 
    : 0;

  const effortVariance = metrics.progress.total_actual_effort > 0 && metrics.progress.total_estimated_effort > 0
    ? ((metrics.progress.total_actual_effort - metrics.progress.total_estimated_effort) / metrics.progress.total_estimated_effort) * 100
    : 0;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Migration Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" gutterBottom>
        Pega to React/Node.js Migration Progress
      </Typography>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* Key Metrics Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <AppsIcon color="primary" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Total Applications
                  </Typography>
                  <Typography variant="h4">
                    {metrics.progress.total}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <CheckCircleIcon color="success" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Completed
                  </Typography>
                  <Typography variant="h4">
                    {metrics.progress.completed}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <ScheduleIcon color="warning" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    In Progress
                  </Typography>
                  <Typography variant="h4">
                    {metrics.progress.in_progress}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <GroupIcon color="info" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Teams Active
                  </Typography>
                  <Typography variant="h4">
                    {metrics.teamWorkload.length}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Progress Overview */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Overall Progress
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2">
                    {completionPercentage.toFixed(1)}% Complete
                  </Typography>
                  <Typography variant="body2">
                    {metrics.progress.completed} / {metrics.progress.total}
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={completionPercentage} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
              <Box display="flex" gap={2} flexWrap="wrap">
                <Chip 
                  label={`${metrics.progress.total_estimated_effort} days estimated`} 
                  color="primary" 
                  variant="outlined" 
                />
                <Chip 
                  label={`${metrics.progress.total_actual_effort} days actual`} 
                  color={effortVariance > 0 ? "error" : "success"} 
                  variant="outlined" 
                />
                {effortVariance !== 0 && (
                  <Chip 
                    label={`${effortVariance > 0 ? '+' : ''}${effortVariance.toFixed(1)}% variance`} 
                    color={effortVariance > 0 ? "error" : "success"} 
                    variant="filled" 
                  />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Applications by Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Applications by Status
              </Typography>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={metrics.applicationsByStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ status, count }) => `${status}: ${count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {metrics.applicationsByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Team Workload */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Team Workload Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={metrics.teamWorkload}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="assigned_team" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#1976d2" name="Applications" />
                  <Bar dataKey="total_effort" fill="#dc004e" name="Total Effort (days)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;