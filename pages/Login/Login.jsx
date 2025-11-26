/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";

import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  InputAdornment,
  IconButton,
  Link,
} from "@mui/material";
import {
  Login as LoginIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";

import { useFormik } from "formik";
import * as Yup from "yup";

import Logo from "../../assets/climakosh_logo_login.png";

import { postRequest, getRequest } from "./../../utils/http";
import { login, setToken } from "../../features/auth/authSlice";
import { fetchContentAccessThunk } from "../../features/contentAccessSlice";

const validationSchema = Yup.object({
  email: Yup.string().trim()
    .email("Enter a valid email")
    .required("Email is required"),
  password: Yup.string().trim().required("Password is required"),
  isWebsite: Yup.number(),
});

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme(); // Access the theme

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);

  const fetchUserData = async (token) => {
    try {
      const userResponse = await getRequest("getLoggedInUser");
      if (userResponse.status === 200) {
        dispatch(login({ user: userResponse.data, token }));
      } else {
        setError("Failed to fetch user data.");
      }
    } catch (error) {
      console.error("Error fetching user data: ", error);
      setError("Failed to fetch user data.");
    }
  };

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
      isWebsite: 0
    },
    validationSchema,
    onSubmit: async (values) => {
      const trimmedValues = Object.fromEntries(
        Object.entries(values)?.map(([key, value]) =>
          typeof value === "string" ? [key, value.trim()] : [key, value]
        )
      );

      try {
        const apiRes = await fetch(`${import.meta.env.VITE_API_URL}/api/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(trimmedValues)
        });

        const loginResponse = await apiRes.json()

        // Handle login response
        if ((apiRes.status === 200 || apiRes.status === 201) && loginResponse?.token) {
          setError("")
          dispatch(setToken({ token: loginResponse.token }));
          await fetchUserData(loginResponse.token);
          const { functionalityAccess } = await dispatch(fetchContentAccessThunk()).unwrap()
          const functionalityAccessList = functionalityAccess?.filter(i => i?.permissions?.none === 0)?.map(i => i?.key)
          navigate(functionalityAccessList?.some(i => i?.toLowerCase()?.includes("func_user_management")) ? "/subscribers" : "/dashboard");
        }
        else {
          throw loginResponse
        }

      } catch (error) {
        console.log('error', error)
        setError(error?.error || "Login failed. Please try sdadagain.");
      }
    },
  });


  const handleClickShowPassword = () => setShowPassword((show) => !show);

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
        <Typography
          variant="h5"
          fontWeight={700}
          mb={1}
          sx={{
            fontSize: { xs: "1.25rem", sm: "1.5rem" }, // Smaller font on mobile
          }}
        >
          Welcome to
        </Typography>
        <Box mb={2}>
          <img
            src={Logo}
            alt="Climakosh"
            style={{
              height: "auto", // Make image responsive
              maxHeight: 65,
              width: "auto",
              maxWidth: "100%",
              marginBottom: 4,
              // p:2
            }}
          />
        </Box>
        {(error !== null || formik.errors.email || formik.errors.password) && (
          <Typography color="error" fontWeight={600} mb={2}>
            {formik.errors.email || formik.errors.password || error}
          </Typography>
        )}
        <form onSubmit={formik.handleSubmit} autoComplete="off">
          <TextField
            label="Email ID"
            variant="outlined"
            fullWidth
            margin="dense"
            sx={{
              mb: 2,
              "& .MuiInputBase-input": {
                fontSize: { xs: "0.875rem", sm: "1rem" }, // Smaller input text on mobile
              },
            }}
            id="email"
            name="email"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.email && Boolean(formik.errors.email)}
            helperText={formik.touched.email && formik.errors.email}
          />
          <TextField
            label="Password"
            variant="outlined"
            fullWidth
            margin="dense"
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            sx={{
              mb: 1,
              "& .MuiInputBase-input": {
                fontSize: { xs: "0.875rem", sm: "1rem" },
              },
            }}
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.password && Boolean(formik.errors.password)}
            helperText={formik.touched.password && formik.errors.password}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={handleClickShowPassword} edge="end">
                    {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Box textAlign="center" mb={2}>
            <Link
              href='/forgot-password'
              underline="hover"
              sx={{
                fontSize: { xs: 12, sm: 14 }, // Smaller link text on mobile
                fontWeight: 700,
              }}
            >
              Forgot Password?
            </Link>
          </Box>
          <Button
            variant="contained"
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
            endIcon={<LoginIcon />}
            type="submit"
          >
            Login
          </Button>
        </form>
      </Paper>
    </Box>
  );
};

export default Login;
