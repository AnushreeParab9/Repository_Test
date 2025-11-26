import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100vw",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#f3f5f2",
      }}
    >
      {/* Main Content */}
      <Box
        sx={{
          position: "relative",
          zIndex: 3,
          textAlign: "center",
          mt: { xs: 0, md: -10 },
        }}
      >
        <Typography
          variant="h1"
          sx={{
            fontSize: { xs: 96, md: 120 },
            fontWeight: 700,
            mb: 1,
            letterSpacing: 2,
            background: "linear-gradient(180deg, #0f6278 30%, #239141 80%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            textFillColor: "transparent",
            lineHeight: 1.1,
          }}
        >
          404
        </Typography>
        <Typography
          variant="h6"
          sx={{
            color: "#0f6278",
            mb: 2,
            fontWeight: 700,
            fontSize: { xs: 18, md: 24 },
          }}
        >
          Oops! page not found
        </Typography>
        <Typography
          variant="h6"
          sx={{
            color: "#0f6278",
            mb: 4,
            fontWeight: 400,
            fontSize: { xs: 12, md: 18 },
          }}
        >
          The page you are looking for does not exist. Go
          back to the main page or search.
        </Typography>
        <Button
          variant="contained"
          sx={{
            background: "#0f6278",
            color: "#fff",
            px: 4,
            py: 1.5,
            fontSize: 15,
            borderRadius: 2,
            boxShadow: "0 4px 24px 0 rgba(12,97,118,0.12)",
            textTransform: "none",
            "&:hover": {
              background: "#094a5a",
            },
          }}
          onClick={() => navigate("/dashboard")}
        >
          Return to Home
        </Button>
      </Box>
    </Box>
  );
};

export default NotFound;