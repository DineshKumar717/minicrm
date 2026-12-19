import { useEffect, useState } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import VerifiedIcon from '@mui/icons-material/Verified';
import EventIcon from '@mui/icons-material/Event';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import api from '../api/axios';

const cards = [
  {
    key: 'totalLeads',
    label: 'Total Leads',
    description: 'All active leads in the system',
    icon: PeopleIcon,
    color: '#1565c0',
  },
  {
    key: 'qualifiedLeads',
    label: 'Qualified Leads',
    description: 'Leads marked as Qualified',
    icon: VerifiedIcon,
    color: '#2e7d32',
  },
  {
    key: 'tasksDueToday',
    label: 'Tasks Due Today',
    description: 'Tasks with a due date of today',
    icon: EventIcon,
    color: '#ed6c02',
  },
  {
    key: 'completedTasks',
    label: 'Completed Tasks',
    description: 'Tasks marked as Completed',
    icon: CheckCircleIcon,
    color: '#6a1b9a',
  },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/dashboard/stats').then(({ data }) => setStats(data));
  }, []);

  return (
    <>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Dashboard
      </Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Paper
              key={card.key}
              sx={{
                p: 3,
                flex: '1 1 240px',
                minWidth: 240,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: `${card.color}1a`,
                  color: card.color,
                  flexShrink: 0,
                }}
              >
                <Icon />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h4">{stats ? stats[card.key] : '-'}</Typography>
                <Typography variant="subtitle2">{card.label}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {card.description}
                </Typography>
              </Box>
            </Paper>
          );
        })}
      </Box>
    </>
  );
}
