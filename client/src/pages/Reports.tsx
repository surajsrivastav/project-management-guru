import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  Download as DownloadIcon,
  Assessment as AssessmentIcon,
  Timeline as TimelineIcon,
  Group as GroupIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api from '../services/api';

interface ReportData {
  applications: any[];
  teams: any[];
  milestones: any[];
  metrics: any;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const Reports: React.FC = () => {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('30');

  useEffect(() => {
    fetchReportData();
  }, [selectedPeriod]);

  const fetchReportData = async () => {
    try {
      const [applicationsRes, teamsRes, milestonesRes, metricsRes] = await Promise.all([
        api.get('/applications'),
        api.get('/teams'),
        api.get('/milestones'),
        api.get('/dashboard/metrics'),
      ]);

      setReportData({
        applications: applicationsRes.data,
        teams: teamsRes.data,
        milestones: milestonesRes.data,
        metrics: metricsRes.data,
      });
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateVelocityData = () => {
    // Mock velocity data - in real app, this would come from actual sprint data
    const weeks = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - (i * 7));
      weeks.push({
        week: `Week ${12 - i}`,
        date: date.toISOString().split('T')[0],
        velocity: Math.floor(Math.random() * 20) + 10,
        completed: Math.floor(Math.random() * 15) + 5,
      });
    }
    return weeks;
  };

  const generateBurnDownData = () => {
    const days = [];
    const totalWork = 100;
    for (let i = 0; i < 14; i++) {
      days.push({
        day: `Day ${i + 1}`,
        remaining: Math.max(0, totalWork - (i * 7) - Math.random() * 5),
        ideal: totalWork - (i * (totalWork / 14)),
      });
    }
    return days;
  };

  const exportToCSV = (data: any[], filename: string) => {
    if (!data.length) return;
    
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => row[header]).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return <LinearProgress />;
  }

  if (!reportData) {
    return <Typography>No data available</Typography>;
  }

  const velocityData = generateVelocityData();
  const burnDownData = generateBurnDownData();

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Reports & Analytics
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Comprehensive migration progress and performance reports
          </Typography>
        </Box>
        <Box display="flex" gap={2}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Period</InputLabel>
            <Select
              value={selectedPeriod}
              label="Period"
              onChange={(e) => setSelectedPeriod(e.target.value)}
            >
              <MenuItem value="7">Last 7 days</MenuItem>
              <MenuItem value="30">Last 30 days</MenuItem>
              <MenuItem value="90">Last 90 days</MenuItem>
              <MenuItem value="365">Last year</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={() => exportToCSV(reportData.applications, 'applications')}
          >
            Export CSV
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Team Velocity Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Team Velocity Trend
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={velocityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="velocity" 
                    stroke="#1976d2" 
                    strokeWidth={2}
                    name="Velocity (Story Points)"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="completed" 
                    stroke="#dc004e" 
                    strokeWidth={2}
                    name="Completed Stories"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Application Status Distribution */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Application Status
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={reportData.metrics.applicationsByStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ status, count }) => `${status}: ${count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {reportData.metrics.applicationsByStatus.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Burndown Chart */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Sprint Burndown
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={burnDownData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="remaining" 
                    stackId="1" 
                    stroke="#ff7300" 
                    fill="#ff7300"
                    name="Remaining Work"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="ideal" 
                    stroke="#1976d2" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Ideal Burndown"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Team Workload */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Team Workload Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={reportData.metrics.teamWorkload}>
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

        {/* Detailed Application Report */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Application Details Report
              </Typography>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Application</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Complexity</TableCell>
                      <TableCell>Priority</TableCell>
                      <TableCell>Team</TableCell>
                      <TableCell>Est. Days</TableCell>
                      <TableCell>Progress</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reportData.applications.map((app) => (
                      <TableRow key={app.id}>
                        <TableCell>{app.name}</TableCell>
                        <TableCell>
                          <Chip 
                            label={app.status} 
                            color={
                              app.status === 'Completed' ? 'success' :
                              app.status === 'In Progress' ? 'primary' :
                              app.status === 'On Hold' ? 'error' : 'default'
                            }
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={app.complexity_level} 
                            color={
                              app.complexity_level === 'Critical' ? 'error' :
                              app.complexity_level === 'High' ? 'warning' : 'default'
                            }
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={app.business_priority} 
                            color={
                              app.business_priority === 'Critical' ? 'error' :
                              app.business_priority === 'High' ? 'warning' : 'default'
                            }
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{app.assigned_team}</TableCell>
                        <TableCell>{app.estimated_effort_days}</TableCell>
                        <TableCell>
                          <Box sx={{ width: '100%' }}>
                            <LinearProgress 
                              variant="determinate" 
                              value={
                                app.status === 'Completed' ? 100 :
                                app.status === 'In Progress' ? 50 :
                                app.status === 'Code Review' ? 75 :
                                app.status === 'Testing' ? 90 : 0
                              }
                              sx={{ height: 6, borderRadius: 3 }}
                            />
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Key Metrics Summary */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Key Performance Indicators
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                  <Box textAlign="center">
                    <AssessmentIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4" color="primary">
                      {reportData.metrics.progress.completed}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Applications Completed
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box textAlign="center">
                    <TimelineIcon color="success" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4" color="success.main">
                      {reportData.milestones.filter((m: any) => m.status === 'Completed').length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Milestones Completed
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box textAlign="center">
                    <GroupIcon color="info" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4" color="info.main">
                      {reportData.teams.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Active Teams
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box textAlign="center">
                    <Typography variant="h4" color="warning.main">
                      {reportData.metrics.progress.total_estimated_effort}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Effort (Days)
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Reports;