import React, { useEffect } from "react";
import { useNavigate } from "react-router";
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

import { getRequest, postRequest } from "../../../utils/http"; // Adjust the import path as necessary
import { ALERT_DEFULT } from "../../../utils/constants";

import AlertMessage from "../../../components/AlertMessage";

const AddUser = () => {
  const navigate = useNavigate();

  const [roles, setRoles] = React.useState([]);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const [alertMessage, setAlertMessage] = React.useState({
    ...ALERT_DEFULT,
  });

  // Validation schema
  const validationSchema = Yup.object({
    name: Yup.string().required("Name is required"),
    email: Yup.string()
      .email("Enter a valid email")
      .required("Email is required"),
    roleId: Yup.string().required("Role is required"),
    password: Yup.string()
      .min(6, "Password must be at least 6 characters")
      .required("Password is required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password"), null], "Passwords must match")
      .required("Confirm Password is required"),
  });

  const fetchRoles = async () => {
    try {
      const response = await getRequest("get-roles");
      setRoles(response?.data?.data?.filter(role => role.roleName != "user" && role.roleName != 'ClientUser') || []);
    } catch (error) {
      console.error("Error fetching roles: ", error);
    }
  };

  const saveUser = async (values) => {
    try {
      const payload = {
        name: values.name,
        email: values.email,
        role: roles.find((r) => r.id === values.roleId)?.roleName || "",
        roleId: values.roleId,
        password: values.password,
        password_confirmation: values.confirmPassword,
        address: values.address,
      };
      const response = await postRequest("create-admin-user", payload);

      if (response.status === 200 || 201) {
        setAlertMessage({
          message: "User created successfully!",
          type: "success",
        });

        resetAlertMessage("/users");
      } else {

        const respMsg = response?.data?.data?.message;

        setAlertMessage({
          message: respMsg || "Failed to create user",
          type: "error",
        });

        resetAlertMessage();
      }
    } catch (error) {

      setAlertMessage({
        message: error?.error || error.response?.data?.email[0] || "Failed to create user",
        type: "error",
      });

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
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Formik
        initialValues={{
          name: "",
          email: "",
          roleId: "",
          password: "",
          confirmPassword: "",
          address: "",
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          saveUser(values);
        }}
      >
        {({ errors, touched, handleChange, handleBlur, values }) => (
          <Form id="add-user-form">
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
                Add User
              </Typography>
              <AlertMessage
                message={alertMessage.message}
                type={alertMessage.type}
              />
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                type="submit"
                form="add-user-form"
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
                mb: 3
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
                  autoComplete="new-password"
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
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  Email: <span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField
                  name="email"
                  placeholder="Enter email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.email && Boolean(errors.email)}
                  helperText={touched.email && errors.email}
                  fullWidth
                  size="small"
                  autoComplete="new-password"
                />
              </Box>

              {/* Password Field */}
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
                  Password: <span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.password && Boolean(errors.password)}
                  helperText={touched.password && errors.password}
                  fullWidth
                  size="small"
                  autoComplete="new-password"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                        >
                          {showPassword ? (
                            <VisibilityOffIcon />
                          ) : (
                            <VisibilityIcon />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              {/* Confirm Password Field */}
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
                  Confirm Password: <span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm password"
                  value={values.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={
                    touched.confirmPassword && Boolean(errors.confirmPassword)
                  }
                  helperText={touched.confirmPassword && errors.confirmPassword}
                  fullWidth
                  size="small"
                  autoComplete="new-password"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            setShowConfirmPassword((prev) => !prev)
                          }
                          edge="end"
                        >
                          {showConfirmPassword ? (
                            <VisibilityOffIcon />
                          ) : (
                            <VisibilityIcon />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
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
                  Role: <span style={{ color: "red" }}>*</span>
                </Typography>
                <FormControl fullWidth size="small">
                  <Select
                    name="roleId"
                    value={values.roleId || ""}
                    displayEmpty
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.roleId && Boolean(errors.roleId)}
                  >
                    <MenuItem value="" selected>
                      Select role
                    </MenuItem>
                    {roles.map((role) => (
                      <MenuItem sx={{ textTransform: 'capitalize' }} key={role.id} value={role.id}>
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

            </Box>

            {/* Address */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 11fr" },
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
                Address:
              </Typography>
              <TextField
                name="address"
                placeholder="Enter address"
                value={values.address}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.address && Boolean(errors.address)}
                helperText={touched.address && errors.address}
                fullWidth
                size="small"
                sx={{ minWidth: { xs: "100%", md: "300px" } }}
              />
            </Box>
          </Form>
        )}
      </Formik>
    </Box>
  );
};

export default AddUser;
