import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Table,
  TableContainer,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
  Pagination,
  TableSortLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';

const emptyForm = { name: '', industry: '', location: '' };
const PAGE_SIZE = 10;

export default function Companies() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [companies, setCompanies] = useState([]);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchCompanies = async () => {
    const { data } = await api.get('/companies');
    setCompanies(data);
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const openAddDialog = () => {
    setForm(emptyForm);
    setError('');
    setOpen(true);
  };

  const handleCreate = async () => {
    setError('');
    if (!form.name || !form.industry || !form.location) {
      setError('All fields are required');
      return;
    }

    try {
      await api.post('/companies', form);
      setOpen(false);
      fetchCompanies();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save company');
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const sortedCompanies = [...companies].sort((a, b) => {
    const result = a[sortBy].localeCompare(b[sortBy]);
    return sortOrder === 'asc' ? result : -result;
  });
  const totalPages = Math.max(Math.ceil(sortedCompanies.length / PAGE_SIZE), 1);
  const pagedCompanies = sortedCompanies.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4">Companies</Typography>
        {isAdmin && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={openAddDialog}>
            Add Company
          </Button>
        )}
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: '40%' }}>
                <TableSortLabel
                  active={sortBy === 'name'}
                  direction={sortBy === 'name' ? sortOrder : 'asc'}
                  onClick={() => handleSort('name')}
                >
                  Company Name
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ width: '30%' }}>
                <TableSortLabel
                  active={sortBy === 'industry'}
                  direction={sortBy === 'industry' ? sortOrder : 'asc'}
                  onClick={() => handleSort('industry')}
                >
                  Industry
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ width: '30%' }}>
                <TableSortLabel
                  active={sortBy === 'location'}
                  direction={sortBy === 'location' ? sortOrder : 'asc'}
                  onClick={() => handleSort('location')}
                >
                  Location
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pagedCompanies.map((c) => (
              <TableRow
                key={c._id}
                hover
                sx={{ cursor: 'pointer' }}
                onClick={() => navigate(`/companies/${c._id}`)}
              >
                <TableCell>{c.name}</TableCell>
                <TableCell>{c.industry}</TableCell>
                <TableCell>{c.location}</TableCell>
              </TableRow>
            ))}
            {companies.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} align="center" sx={{ color: 'text.secondary', py: 4 }}>
                  No companies found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
        <Pagination count={totalPages} page={page} onChange={(e, value) => setPage(value)} />
      </Box>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="xs"
        TransitionProps={{ timeout: 0 }}
      >
        <DialogTitle>Add Company</DialogTitle>
        <DialogContent
          sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important', pb: 1 }}
        >
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Company Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <TextField
            label="Industry"
            value={form.industry}
            onChange={(e) => setForm({ ...form, industry: e.target.value })}
          />
          <TextField
            label="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
