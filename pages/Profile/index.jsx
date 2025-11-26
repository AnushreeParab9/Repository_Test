/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
} from "@mui/material";
import {
  CancelOutlined,
  Save as SaveIcon,
} from "@mui/icons-material";
// import { updateUser } from "../../features/auth/authSlice";

import { getRequest, postRequest } from "../../utils/http";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { Formik, Form } from "formik";
import * as Yup from "yup";

import { useNavigate } from "react-router";
import AlertMessage from "../../components/AlertMessage";
import { ALERT_DEFULT } from "../../utils/constants";
import { useDispatch } from "react-redux";
import { updateUser } from "../../features/auth/authSlice";

const Profile = () => {
  const navigate = useNavigate();
  const MySwal = withReactContent(Swal);
  const dispatch = useDispatch();
  const [profile, setProfile] = useState([]);
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });

  // Validation schema
  const validationSchema = Yup.object({
    name: Yup.string().required("Name is required"),
    email: Yup.string().email("Invalid email format").required("Email is required"),
    // designation: Yup.string(),
    // organization: Yup.string(),
  });

  const fetchProfileData = async () => {
    try {
      const response = await getRequest("getLoggedInUser");
      setProfile(response?.data || []);
    } catch (error) {
      console.error("Error fetching users: ", error);
    }
  };

  const resetAlertMessage = (redirect = null) => {
    setTimeout(() => {
      setAlertMessage({ ...ALERT_DEFULT });
      redirect && navigate(redirect);
    }, 3000);
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const updateProfile = async (values) => {
    try {
      const response = await postRequest("update-profile", values);
      if (response.status === 200) {
        const updatedUserData = response?.data || values;
        setAlertMessage({
          message: "Profile updated successfully",
          type: "success",
        });

        dispatch(updateUser(updatedUserData));
        resetAlertMessage();
      } else {
        setAlertMessage({
          message: "Failed to update profile",
          type: "error",
        });
      }
    } catch (error) {
      setAlertMessage({
        message: error?.error || "Failed to update profile",
        type: "error",
      });
    }
  };

  const onCancel = (resetForm) => {
    resetForm();
  };


  return (

    <Box sx={{ p: 0 }}>
      <Formik
        enableReinitialize
        initialValues={{
          name: profile.name || "",
          email: profile.email || "",
          reason_to_view: profile.reason_to_view || "",
          know_about_us: profile.know_about_us || "",
          designation: profile.designation || "",
          organization: profile.organization || "",
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          updateProfile(values);
        }}
      >
        {({ errors, touched, handleChange, handleBlur, values, setFieldValue, resetForm }) => (
          <Form id="profile-form">
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
                flexWrap: "wrap",
                gap: 2,
              }}
            >
              <Typography
                variant="h5"
                sx={{ fontWeight: 600, textDecoration: "underline" }}
              >
                My Profile / Create User
              </Typography>
              <AlertMessage message={alertMessage.message} type={alertMessage.type} />
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                disableElevation
                type="submit"
                form="profile-form"
                sx={{
                  background: "#00772E",
                  color: "#fff",
                  fontWeight: 700,
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  textTransform: "none",
                  "&:hover": { background: "#005a22" },
                }}
              >
                Save Changes
              </Button>
              <Button
                variant="contained"
                disableElevation
                startIcon={<CancelOutlined />}
                onClick={() => onCancel(resetForm)}
                sx={{
                  background: "#C20000",
                  color: "#fff",
                  fontWeight: 700,
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  textTransform: "none",
                  "&:hover": { background: "#a00000" },
                }}
              >
                Cancel
              </Button>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 3,
                maxWidth: "100%",
                mt: 3,
              }}
            >
              {/* Name Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 600,
                    minWidth: "170px",
                    maxWidth: "200px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Name: <span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField
                  name="name"
                  placeholder="Enter name"
                  value={values.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.name && Boolean(errors.name)}
                  helperText={touched.name && errors.name}
                  fullWidth
                  size="small"
                  sx={{ minWidth: { xs: "100%", md: "300px" } }}
                />
              </Box>

              {/* Email Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 600,
                    minWidth: "170px",
                    maxWidth: "200px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Email: <span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField
                  name="email"
                  disabled
                  placeholder="Enter email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.email && Boolean(errors.email)}
                  helperText={touched.email && errors.email}
                  fullWidth
                  size="small"
                />
              </Box>

              {/* know_about_us Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 600,
                    minWidth: "170px",
                    maxWidth: "200px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Know About Us
                </Typography>
                <TextField
                  name="know_about_us"
                  value={values.know_about_us}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.know_about_us && Boolean(errors.know_about_us)}
                  helperText={touched.know_about_us && errors.know_about_us}
                  fullWidth
                  size="small"
                />
              </Box>

              {/* reason_to_view Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 600,
                    minWidth: "170px",
                    maxWidth: "200px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Reason To View:
                </Typography>
                <TextField
                  name="reason_to_view"
                  value={values.reason_to_view}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.reason_to_view && Boolean(errors.reason_to_view)}
                  helperText={touched.reason_to_view && errors.reason_to_view}
                  fullWidth
                  size="small"
                />
              </Box>

              {/* Designation Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 600,
                    minWidth: "170px",
                    maxWidth: "200px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Designation:<span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField
                  name="designation"
                  placeholder="Enter designation"
                  value={values.designation}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.designation && Boolean(errors.designation)}
                  helperText={touched.designation && errors.designation}
                  fullWidth
                  size="small"
                />
              </Box>

              {/* organization Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 600,
                    minWidth: "170px",
                    maxWidth: "200px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Organization:
                </Typography>
                <TextField
                  name="organization"
                  placeholder="Enter organization"
                  value={values.organization}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.organization && Boolean(errors.organization)}
                  helperText={touched.organization && errors.organization}
                  fullWidth
                  size="small"
                />
              </Box>
            </Box>
          </Form>
        )}
      </Formik>

    </Box>
  );
};

export default Profile;
