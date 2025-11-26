/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState } from "react";
import { useDispatch } from "react-redux";

import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Link,
  CircularProgress,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";

import { useFormik } from "formik";
import * as Yup from "yup";

import logo from "../../assets/climakosh_logo_login.png";

import { postRequest } from "../../utils/http";
import { setToken } from "../../features/auth/authSlice";
import { ALERT_DEFULT } from "../../utils/constants";

import axios from "axios";

const validationSchema = Yup.object({
  emailID: Yup.string()
    .email("Enter a valid email")
    .required("Email is required")
});

const ForgotPassword = () => {
  const dispatch = useDispatch();
  const theme = useTheme(); // Access the theme

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      emailID: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      setError(null);

      try {
        // Sending the request using Axios
        // const response = await axios({
        //   method: "POST",
        //   url: "https://peak-backend.estonetech.in/api/forgot-password",
        //   headers: {
        //     "Content-Type": "application/json",
        //   },
        //   data: values, // Send the form data (emailID) in the body
        // });

        const response = await postRequest('forgot-password-admin', values)

        // Handle response
        if (response.status !== 200 || !response.data) {
          console.error("failed");
          setError(response?.data?.message || "Failed. Please try again.");
          return;
        }

        // Check if the response indicates success
        if (response.data.error === false && response.data.code === 200) {
          setSuccess(true);
          setSuccessMessage(response.data.message);
          setError(null);
        } else {
          setError("Failed to send reset link. Please try again.");
        }

        if (response.data.token) {
          dispatch(setToken({ token: response.data.token }));
        }
      } catch (error) {
        console.error("Error: ", error);
        if (error.response && error.response.data && error.response.data.message) {
          setError(error.response.data.message);
        } else {
          setError(error.error || "Failed. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <Box
      sx={{
        background: `linear-gradient(180deg, ${theme.palette.primary.main} 10%, ${theme.palette.secondary.main} 100%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        p: 2, // Add padding for mobile
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: { xs: 3, sm: 5 }, // Responsive padding
          width: { xs: "100%", sm: 350 }, // Full width on mobile, fixed on desktop
          borderRadius: 3,
          textAlign: "center",
        }}
      >
        <Box mb={2}>
          <img
            src={logo}
            alt="Climakosh"
            style={{
              height: "auto", // Make image responsive
              maxHeight: 65,
              width: "auto",
              maxWidth: "100%",
              marginBottom: 4,
            }}
          />
        </Box>

        {success ? (
          // Success state
          <>
            <Typography
              variant="h5"
              fontWeight={700}
              mb={3}
              sx={{
                fontSize: { xs: "1.25rem", sm: "1.5rem" },
                color: "success.main",
              }}
            >
              Check Your Email
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontSize: { xs: "0.9rem", sm: "1rem" },
                color: "text.secondary",
                lineHeight: 1.5,
              }}
            >
              {successMessage}
            </Typography>
          </>
        ) : (
          // Form state
          <>
            <Typography
              variant="h5"
              fontWeight={700}
              mb={1}
              sx={{
                fontSize: { xs: "1.25rem", sm: "1.5rem" }, // Smaller font on mobile
              }}
            >
              Forgot Password
            </Typography>

            {(error || formik.errors.emailID) && (
              <Box mt={2}>
                <Typography color="error" fontWeight={600} mb={2}>
                  {formik.errors.emailID || error}
                </Typography>
              </Box>
            )}

            <form onSubmit={formik.handleSubmit} autoComplete="off">
              <TextField
                label="Email ID"
                variant="outlined"
                fullWidth
                name="emailID"
                margin="dense"
                disabled={loading}
                sx={{
                  mb: 2,
                  "& .MuiInputBase-input": {
                    fontSize: { xs: "0.875rem", sm: "1rem" }, // Smaller input text on mobile
                  },
                }}
                id="email"
                value={formik.values.emailID}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.emailID && Boolean(formik.errors.emailID)}
                helperText={formik.touched.emailID && formik.errors.emailID}
              />

              <Box textAlign="center" mb={2}>
                <Link
                  href="/login"
                  underline="hover"
                  sx={{
                    fontSize: { xs: 12, sm: 14 }, // Smaller link text on mobile
                    fontWeight: 700,
                    pointerEvents: loading ? 'none' : 'auto',
                    opacity: loading ? 0.5 : 1,
                  }}
                >
                  Back to Login
                </Link>
              </Box>
              <Button
                variant="contained"
                fullWidth
                size="large"
                disabled={loading}
                sx={{
                  bgcolor: "#153fae",
                  color: "#fff",
                  fontWeight: 600,
                  borderRadius: 1,
                  py: { xs: 0.75, sm: 1 }, // Smaller padding on mobile
                  fontSize: { xs: 16, sm: 18 }, // Smaller font on mobile
                  "&:hover": { bgcolor: "#102c6d" },
                  "&:disabled": {
                    bgcolor: "#153fae",
                    opacity: 0.7,
                  },
                }}
                type="submit"
              >
                {loading ? (
                  <Box display="flex" alignItems="center" gap={1}>
                    <CircularProgress size={20} color="inherit" />
                    <Typography variant="inherit">Processing...</Typography>
                  </Box>
                ) : (
                  "Forgot Password"
                )}
              </Button>
            </form>
          </>
        )}
      </Paper>
    </Box>
  );
};

export default ForgotPassword;
