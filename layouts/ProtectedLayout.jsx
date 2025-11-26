import React from 'react';
import { Outlet } from 'react-router';

import {
  Box,
  CssBaseline,
  Typography,
} from '@mui/material';

import Header from '../components/Header';

const ProtectedLayout = () => {

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <CssBaseline />
      <Header />
      {/* Main content below the AppBar */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 2,
          pt: 3,
          pb: 4.5, // Add bottom padding to avoid overlap with footer (footer height + margin)
          bgcolor: '#F2F2F2',
          minHeight: 0, // Important for flexbox scroll
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            bgcolor: '#FFFFFF',
            borderRadius: 2,
            flex: 1,
            minHeight: 0, // Important for flexbox scroll
            overflow: 'auto',
            mb: 2, // Margin bottom to keep space above footer
            p: 2,
            pt: 3,
          }}
        >
          <Outlet />
        </Box>
      </Box>
      {/* Fixed Footer */}
      <Box
        sx={{
          width: '100%',
          position: 'fixed',
          left: 0,
          bottom: 0,
          bgcolor: '#aaa',
          color: '#222',
          py: 1,
          zIndex: 9,
          textAlign: 'center',
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600, zIndex: 10 }}>
          &copy; Copyright (c) 2025, Climakosh powered by MP Ensystems Advisory Private Limited, All Rights Reserved
        </Typography>
      </Box>
    </Box>
  );
};

export default ProtectedLayout;