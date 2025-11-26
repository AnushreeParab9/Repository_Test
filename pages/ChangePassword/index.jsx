/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
} from "@mui/material";
import {
  CancelOutlined,
  Save as SaveIcon,
} from "@mui/icons-material";
import FormFieldLabel from "../../components/formFieldLabel";
import PasswordField from "./PasswordField";

import { postRequest } from "../../utils/http";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { Formik, Form } from "formik";
import * as Yup from "yup";

import { useNavigate } from "react-router";
import AlertMessage from "../../components/AlertMessage";
import { ALERT_DEFULT } from "../../utils/constants";

const ChangePassword = () => {
  const navigate = useNavigate();
  const MySwal = withReactContent(Swal);

  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });

  // Validation schema
  const validationSchema = Yup.object({
    currentPassword: Yup.string()
      .required("Current Password is required"),

    newPassword: Yup.string()
      .required("New Password is required")
      .matches(
        /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/,
        "Must be at least 8 characters and include one letter, one number, and one special character"
      ),

    confirmPassword: Yup.string()
      .required("Confirm Password is required")
      .oneOf([Yup.ref("newPassword"), null], "Passwords must match"),
  });

  const resetAlertMessage = (redirect = null) => {
    setTimeout(() => {
      setAlertMessage({ ...ALERT_DEFULT });
      redirect && navigate(redirect);
    }, 3000);
  };

  const updatePassword = async (values) => {
    try {
      const response = await postRequest("change-password", values);
      if (response.status === 200) {
        setAlertMessage({
          message: "Password updated successfully",
          type: "success",
        });
        resetAlertMessage();
      } else {
        setAlertMessage({
          message: response.data.message,
          type: "error",
        });
      }
    } catch (error) {
      setAlertMessage({
        message: error?.error || "Failed to update Password",
        type: "error",
      });
    }
  };

  const onCancel = () => {
    navigate(-1); // navigates to previous page in history
  };


  return (

    <Box sx={{ p: 0 }}>
      <Formik
        enableReinitialize
        initialValues={{
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          updatePassword(values);
        }}
      >
        {({ errors, touched, handleChange, handleBlur, values, setFieldValue }) => (
          <Form id="change-Password-form">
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
                Change Password
              </Typography>
              <AlertMessage message={alertMessage.message} type={alertMessage.type} />
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                disableElevation
                type="submit"
                form="change-Password-form"
                sx={{
                  background: "#00772E",
                  color: "#fff",
                  fontWeight: 700,
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  tfextTransform: "none",
                  "&:hover": { background: "#005a22" },
                }}
              >
                Save Changes
              </Button>
              {/* <Button
                variant="contained"
                disableElevation
                startIcon={<CancelOutlined />}
                onClick={onCancel}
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
              </Button> */}
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr" },
                gap: 3,
                maxWidth: "100%",
                mt: 3,
              }}
            >
              {/* currentPassword Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 10fr",
                  },
                  alignItems: "center",
                  gap: 2
                }}
              >
                <FormFieldLabel label="Current Password" isMandatory />

                <PasswordField
                  name="currentPassword"
                  label="Current Password"
                  value={values.currentPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.currentPassword && Boolean(errors.currentPassword)}
                  helperText={touched.currentPassword && errors.currentPassword}
                  style={{ width: "50%" }}
                />

              </Box>

              {/* newPassword Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 10fr",
                  },
                  alignItems: "center",
                  gap: 2
                }}
              >
                <FormFieldLabel label="New Password" isMandatory />
                <PasswordField
                  name="newPassword"
                  label="New Password"
                  value={values.newPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.newPassword && Boolean(errors.newPassword)}
                  helperText={touched.newPassword && errors.newPassword}
                  style={{ width: "50%" }}
                />
              </Box>

              {/* confirmPassword Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 10fr",
                  },
                  alignItems: "center",
                  gap: 2
                }}
              >

                <FormFieldLabel label="Confirm Password" isMandatory />
                <PasswordField
                  name="confirmPassword"
                  label="Confirm Password"
                  value={values.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.confirmPassword && Boolean(errors.confirmPassword)}
                  helperText={touched.confirmPassword && errors.confirmPassword}
                  style={{ width: "50%" }}
                />
              </Box>


            </Box>
          </Form>
        )}
      </Formik>

    </Box>
  );
};

export default ChangePassword;
