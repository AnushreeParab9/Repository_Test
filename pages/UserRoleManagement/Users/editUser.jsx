import React, { useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import {
  Box,
  Typography,
  Button,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputAdornment,
  IconButton,
} from "@mui/material";
import {
  Save as SaveIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";

import { getRequest, postRequest } from "../../../utils/http";
import { ALERT_DEFULT } from "../../../utils/constants";

import AlertMessage from "../../../components/AlertMessage";

const EditUser = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [user, setUser] = React.useState({});
  const [roles, setRoles] = React.useState([]);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [alertMessage, setAlertMessage] = React.useState({
    ...ALERT_DEFULT,
  });

  // Validation schema
  const validationSchema = Yup.object({
    name: Yup.string().required("Name is required"),
    address: Yup.string(),
    email: Yup.string()
      .email("Enter a valid email")
      .required("Email is required"),
    roleId: Yup.string().required("Role is required"),
    // password: Yup.string()
    //   .min(6, "Password must be at least 6 characters")
    //   .required("Password is required"),
    // confirmPassword: Yup.string()
    //   .oneOf([Yup.ref("password"), null], "Passwords must match")
    //   .required("Confirm Password is required"),
  });

  const fetchRoles = async () => {
    try {
      const response = await getRequest("get-roles");
      setRoles(response?.data?.data?.filter(role => role.roleName != "user" && role.roleName != 'ClientUser') || []);
    } catch (error) {
      console.error("Error fetching roles: ", error);
    }
  };

  const fetchUser = useCallback(async () => {
    try {
      const response = await getRequest(`get-user-by-id/${id}`);
      setUser(response?.data?.data || {});
    } catch (error) {
      console.error("Error fetching user: ", error);
    }
  }, [id]);

  const updateUser = async (values) => {
    try {
      const payload = {
        name: values.name,
        email: values.email,
        role: roles.find((role) => role.id === values.roleId).roleName,
        address: values.address,
        roleId: values.roleId,
        // password: values.password,
        // password_confirmation: values.confirmPassword,
      };
      const response = await postRequest(`update-user-by-id/${id}`, payload);

      if (response.status === 200) {
        setAlertMessage({
          message: "User updated successfully!",
          type: "success",
        });

        resetAlertMessage("/users");
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to update user",
          type: "error",
        });

        resetAlertMessage();
      }
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  const resetAlertMessage = (redirect = null) => {
    setTimeout(() => {
      setAlertMessage({ ...ALERT_DEFULT });
      redirect && navigate(redirect);
    }, 3000);
  };

  useEffect(() => {
    fetchRoles();
    fetchUser();
  }, [fetchUser]);

  return (
    <Box sx={{ p: 3 }}>
      <Formik
        enableReinitialize
        initialValues={{
          name: user?.name || "",
          email: user?.email || "",
          roleId: user?.roleId || "",
          address: user?.address || "",
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          updateUser(values);
        }}
      >
        {({ errors, touched, handleChange, handleBlur, values }) => (
          <Form id="edit-user-form">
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
                Edit User
              </Typography>
              <AlertMessage
                message={alertMessage.message}
                type={alertMessage.type}
              />
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                type="submit"
                form="edit-user-form"
                sx={{
                  background: "#16698A",
                  color: "#fff",
                  fontWeight: 700,
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  textTransform: "none",
                  "&:hover": { background: "#145a77" },
                }}
              >
                Save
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
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  Name:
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
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  Email:
                </Typography>
                <TextField
                  name="email"
                  placeholder="Enter email"
                  disabled
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.email && Boolean(errors.email)}
                  helperText={touched.email && errors.email}
                  fullWidth
                  size="small"
                />
              </Box>


              {/* Role Dropdown */}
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
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  Role:
                </Typography>
                <FormControl fullWidth size="small">
                  <Select
                    name="roleId"
                    value={values.roleId}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.roleId && Boolean(errors.roleId)}
                  >
                    <MenuItem value="">
                      <em>None</em>
                    </MenuItem>
                    {roles.map((role) => (
                      <MenuItem key={role.id} value={role.id}>
                        {role.roleName}
                      </MenuItem>
                    ))}
                  </Select>
                  {touched.roleId && errors.roleId && (
                    <Typography color="error" variant="caption">
                      {errors.roleId}
                    </Typography>
                  )}
                </FormControl>
              </Box>

              {/* Address */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 11fr" },
                  gap: { md: 3 },
                  gridColumn: { md: "1 / -1" },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  Address:
                </Typography>
                <TextField
                  multiline
                  rows={3}
                  name="address"
                  placeholder="Enter address"
                  value={values.address}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.address && Boolean(errors.address)}
                  helperText={touched.address && errors.address}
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

export default EditUser;
