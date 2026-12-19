import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  IconButton,
  Chip,
  Table,
  TableContainer,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import api from '../api/axios';

const statusColors = {
  New: 'info',
  Contacted: 'warning',
  Qualified: 'success',
  Lost: 'default',
};

export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    api.get(`/companies/${id}`).then(({ data }) => {
      setCompany(data.company);
      setLeads(data.leads);
    });
  }, [id]);

  if (!company) return null;

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <IconButton onClick={() => navigate('/companies')} size="small">
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4">{company.name}</Typography>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography color="text.secondary">Industry</Typography>
        <Typography gutterBottom>{company.industry}</Typography>
        <Typography color="text.secondary">Location</Typography>
        <Typography>{company.location}</Typography>
      </Paper>

      <Typography variant="h6" gutterBottom>
        Associated Leads ({leads.length})
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: '25%' }}>Name</TableCell>
              <TableCell sx={{ width: '30%' }}>Email</TableCell>
              <TableCell sx={{ width: '20%' }}>Status</TableCell>
              <TableCell sx={{ width: '25%' }}>Assigned To</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leads.map((lead) => (
              <TableRow key={lead._id} hover>
                <TableCell>{lead.name}</TableCell>
                <TableCell>{lead.email}</TableCell>
                <TableCell>
                  <Chip
                    label={lead.status}
                    size="small"
                    color={statusColors[lead.status] || 'default'}
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>{lead.assignedTo?.name}</TableCell>
              </TableRow>
            ))}
            {leads.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ color: 'text.secondary', py: 4 }}>
                  No leads associated with this company
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
