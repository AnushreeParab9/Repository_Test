import { Box, Typography, Button, Paper, Grid } from '@mui/material';

const Dashboard = () => {
    return (
        <Box
            sx={{
                // minHeight: '100vh',
                // backgroundColor: '#f4f6f8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                // p: 2,
                mt: 5
            }}
        >
            {/* <Box sx={{ p: 4, width: '100%', marginX: 'auto' }}> */}
            <Typography variant="h3" gutterBottom>
                Welcome to the Admin Dashboard
            </Typography>
            <Typography variant="h6" gutterBottom>
                Use the navigation bar to manage content, access tools, and configure system settings.
            </Typography>

            {/* </Box> */}
        </Box>
    )
}

export default Dashboard;