/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import PasswordField from "../ChangePassword/PasswordField";

import {
  Box,
  Button,
  Typography,
  Paper,
  Link,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";

import { useFormik } from "formik";
import * as Yup from "yup";

import logo from "../../assets/climakosh_logo_login.png";

import { postRequest } from "../../utils/http";
import { setToken } from "../../features/auth/authSlice";
import { useParams, useNavigate } from "react-router";

const validationSchema = Yup.object({
  newPassword: Yup.string()
    .required("New password is required")
  .matches(
          /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/,
          "Must be at least 8 characters and include one letter, one number, and one special character"
        ),
  confirmPassword: Yup.string()
    .required("Please confirm your password")
    .oneOf([Yup.ref("newPassword"), null], "Passwords must match"),
});

const ResetPassword = () => {
  const dispatch = useDispatch();
  const theme = useTheme(); // Access the theme
  const navigate = useNavigate();

  const { id } = useParams();

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const formik = useFormik({
    initialValues: {
      newPassword: "",
      confirmPassword: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      try {

          const payload = {
          userId:id,
          newPassword: values.newPassword,
          confirmPassword: values.confirmPassword,
        };

        const response = await postRequest("reset-password", payload);

        // Handle response
        if (response.status !== 200 || !response.data) {
          console.error("failed");
          return;
        }

        // Check if the response indicates success
        if (response.data.error === false && response.data.code === 200) {
          setSuccess(true);
          setSuccessMessage(response.data.message);
          setError(null);
        } else {
          setError("Failed to reset password. Please try again.");
        }

        dispatch(setToken({ token: response.data.token }));
        // resetAlertMessage("/dashboard");
      } catch (error) {
        console.error("Error: ", error);
        setError("Failed. Please try again.");
      }
    },
  });

  const handleBackToLogin = () => {
    navigate("/login");
  };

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
              Success
            </Typography>
            <Typography
              variant="body1"
              mb={3}
              sx={{
                fontSize: { xs: "0.9rem", sm: "1rem" },
                color: "text.secondary",
              }}
            >
              {successMessage}
            </Typography>
            <Button
              variant="contained"
              disableElevation
              fullWidth
              size="large"
              sx={{
                bgcolor: "#153fae",
                color: "#fff",
                fontWeight: 600,
                borderRadius: 1,
                py: { xs: 0.75, sm: 1 },
                fontSize: { xs: 16, sm: 18 },
                "&:hover": { bgcolor: "#102c6d" },
              }}
              onClick={handleBackToLogin}
            >
              Back to Login
            </Button>
          </>
        ) : (
          // Form state
          <>
            <Typography
              variant="h5"
              fontWeight={700}
              mb={3}
              sx={{
                fontSize: { xs: "1.25rem", sm: "1.5rem" }, // Smaller font on mobile
              }}
            >
              Reset Password
            </Typography>
           
            {(error || formik.errors.newPassword || formik.errors.confirmPassword) && (
              <Typography color="error" fontWeight={600} mb={2}>
                {formik.errors.newPassword || formik.errors.confirmPassword || error}
              </Typography>
            )}
            <form onSubmit={formik.handleSubmit} style={{width: '100%', flexDirection: 'column', gap: '15px', display: 'flex'}} autoComplete="off">
               <PasswordField
                      name="newPassword"
                      label="New Password"
                      value={formik.values.newPassword}
                      onChange={formik.handleChange}
                    />
               <PasswordField
                      name="confirmPassword"
                      label="Confirm Password"
                      value={formik.values.confirmPassword}
                      onChange={formik.handleChange}
                    />
             
              <Button
                variant="contained"
                disableElevation
                fullWidth
                size="large"
                sx={{
                  bgcolor: "#153fae",
                  color: "#fff",
                  fontWeight: 600,
                  borderRadius: 1,
                  py: { xs: 0.75, sm: 1 }, // Smaller padding on mobile
                  fontSize: { xs: 16, sm: 18 }, // Smaller font on mobile
                  "&:hover": { bgcolor: "#102c6d" },
                }}
                type="submit"
              >
                Reset Password
              </Button>
            </form>
          </>
        )}
      </Paper>
    </Box>
  );
};

export default ResetPassword;
