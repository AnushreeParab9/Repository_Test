import React from "react";
import { Box, Typography, IconButton } from "@mui/material";
import {
  CheckCircleOutline as CheckCircleOutlineIcon,
  ErrorOutline as ErrorOutlineIcon,
  InfoOutline as InfoOutlineIcon,
  WarningAmber as WarningAmberIcon,
} from "@mui/icons-material";

const AlertMessage = ({ message, type = "success" }) => {
  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircleOutlineIcon sx={{ color: getFontColor() }} />;
      case "error":
        return <ErrorOutlineIcon sx={{ color: getFontColor() }} />;
      case "warning":
        return <WarningAmberIcon sx={{ color: getFontColor() }} />;
      case "info":
        return <InfoOutlineIcon sx={{ color: getFontColor() }} />;
      default:
        return <CheckCircleOutlineIcon sx={{ color: getFontColor() }} />;
    }
  };

  const getBackgroundColor = () => {
    switch (type) {
      case "success":
        return "#c8e6c9"; // Green
      case "error":
        return "#ffcdd2"; // Red
      case "warning":
        return "#ffe0b2"; // Orange
      case "info":
        return "#bbdefb"; // Blue
      default:
        return "#c8e6c9"; // Default to success
    }
  };

  const getBorderColor = () => {
    switch (type) {
      case "success":
        return "#81c784"; // Green
      case "error":
        return "#e57373"; // Red
      case "warning":
        return "#FF9800"; // Orange
      case "info":
        return "#64b5f6"; // Blue
      default:
        return "#e57373"; // Default to success
    }
  };

  const getFontColor = () => {
    switch (type) {
      case "success":
        return "#4caf50"; // Dark Green
      case "error":
        return "#f44336"; // Dark Red
      case "warning":
        return "#ff9800"; // Dark Orange
      case "info":
        return "#2196f3"; // Dark Blue
      default:
        return "#4caf50"; // Default to success
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1,
        backgroundColor: getBackgroundColor(),
        border: `1px solid ${getBorderColor()}`,
        color: "#000",
        borderRadius: 2,
        px: 2,
        py: 1,
        boxShadow: 2,
        maxWidth: "400px",
        margin: "0 auto",
        visibility: message ? "visible" : "hidden",
        transition: "visibility 0.3s ease-in-out",
      }}
    >
      {getIcon()}
      <Typography
        sx={{
          fontWeight: 600,
          fontSize: "14px",
          flex: 1,
          overflow: "hidden",
          textOverflow: "ellipsis",
          color: getFontColor(),
        }}
      >
        {message}
      </Typography>
    </Box>
  );
};

export default AlertMessage;
