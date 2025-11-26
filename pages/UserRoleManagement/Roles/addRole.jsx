import React, { useState } from "react";
import { useNavigate } from "react-router";
import { Box, Typography, Button, TextField } from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";

import { postRequest } from "../../../utils/http"; // Adjust the import path as necessary
import { ALERT_DEFULT } from "../../../utils/constants";
import AlertMessage from "../../../components/AlertMessage";

const AddRole = () => {
  const navigate = useNavigate();

  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });
  const [isSubmitting, setIsSubmitting] = useState(false); // State to track submission status

  // Validation schema
  const validationSchema = Yup.object({
    name: Yup.string().required("Name is required"),
  });

  const saveRole = async (values) => {
    setIsSubmitting(true); // Disable the submit button
    try {
      const payload = {
        roleName: values.name,
      };
      const response = await postRequest("create-role", payload);
      if (response.status === 201) {
        setAlertMessage({
          message: "Role created successfully!",
          type: "success",
        });

        resetAlertMessage("/roles");
      } else {
        setAlertMessage({
          message: response?.data?.message || "Failed to create role",
          type: "error",
        });

        resetAlertMessage();
      }
    } catch (error) {
      console.error("Error saving role:", error);
    } finally {
      setIsSubmitting(false); // Re-enable the submit button
    }
  };

  const resetAlertMessage = (redirect = null) => {
    setTimeout(() => {
      setAlertMessage({ ...ALERT_DEFULT });
      redirect && navigate(redirect);
    }, 3000);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Formik
        initialValues={{ name: "" }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          saveRole(values);
        }}
      >
        {({ errors, touched, handleChange, handleBlur, values }) => (
          <Form id="add-role-form">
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
                Create Role
              </Typography>
              <AlertMessage
                message={alertMessage.message}
                type={alertMessage.type}
              />
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                type="submit"
                loading={isSubmitting} // Show loading state
                form="add-role-form"
                disabled={isSubmitting} // Disable the button when submitting
                sx={{
                  background: isSubmitting ? "#ccc" : "#16698A",
                  color: "#fff",
                  fontWeight: 700,
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  textTransform: "none",
                  "&:hover": { background: isSubmitting ? "#ccc" : "#145a77" },
                }}
              >
                {isSubmitting ? "Saving..." : "Save"}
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
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", md: "row" },
                  alignItems: { md: "center" },
                  textAlign: "left",
                  gap: { xs: 1, md: 2 },
                }}
              >
                <Typography sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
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
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: "#fff",
                    },
                  }}
                />
              </Box>
            </Box>
          </Form>
        )}
      </Formik>
    </Box>
  );
};

export default AddRole;
