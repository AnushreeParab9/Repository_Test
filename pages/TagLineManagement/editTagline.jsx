import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Box, Typography, Button, TextField, Switch } from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";

import { getRequest, postRequest } from "../../utils/http";
import { ALERT_DEFULT } from "../../utils/constants";
import { IMAGE_MAX_SIZE_BYTES, IMAGE_SIZE_ERROR_MSG } from '../../utils/constants';

import AlertMessage from "../../components/AlertMessage";
import ImageUploadField from "../../components/ImageUploadField";
import FormFieldLabel from "../../components/formFieldLabel";
import { getFormDisabledStyle } from "../../utils/common"

const EditTagline = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [tagline, setTagline] = React.useState({});
  const [alertMessage, setAlertMessage] = React.useState({
    ...ALERT_DEFULT,
  });

  // Validation schema
  const validationSchema = Yup.object({
    percentage: Yup.string().trim().min(0, "Percentage must be greater than or equal to 0").required("Percentage is required"),
    unit: Yup.string().trim(),
    description: Yup.string().trim().required("Description is required").max(100, "Description cannot exceed 100 characters"),
    icon: Yup.mixed()
      .test(
        "required-or-existing",
        "Icon file is required",
        function (value) {
          if (typeof value === "string" && value) return true;
          return value instanceof File;
        }
      )
      .test(
        "fileType",
        "Only jpeg, png, jpg, gif, svg files are allowed",
        function (value) {
          if (!value || typeof value === "string") return true;
          const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/jpg",
            "image/gif",
            "image/svg+xml",
            "image/webp"
          ];
          return allowedTypes.includes(value.type);
        }
      )
      .test(
        "fileSize",
        IMAGE_SIZE_ERROR_MSG,
        function (value) {
          if (!value || typeof value === "string") return true;
          return value.size <= IMAGE_MAX_SIZE_BYTES;
        }
      ),
  });

  const fetchTagline = useCallback(async () => {
    try {
      const response = await getRequest(`taglines/${id}`);
      setTagline(response?.data?.data || {});
    } catch (error) {
      console.error("Error fetching tagline: ", error);
    }
  }, [id]);

  const updateTagline = async (values, actions) => {
    try {
      const formData = new FormData();
      formData.append("percentage", values.percentage);
      formData.append("unit", values.unit);
      formData.append("description", values.description);
      if (values.icon instanceof File) {
        formData.append("icon", values.icon);
      }
      formData.append("isActive", values.isActive ? 1 : 0);
      formData.append("_method", "PUT");

      const response = await postRequest(`taglines/${id}`, formData);

      if (response.status === 200) {
        setAlertMessage({
          message: "Tagline updated successfully!",
          type: "success",
        });

        resetAlertMessage("/taglines");
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to update tagline",
          type: "error",
        });

        resetAlertMessage();
      }
    } catch (error) {
      if (error?.status !== 500) {
        setAlertMessage({
          message: error?.error || 'Error in saving data.',
          type: 'error'
        })
      } else {
        setAlertMessage({
          message: 'Something went wrong while saving data.',
          type: 'error'
        })
      }
      console.error("Error updating tagline:", error);
    }
    finally {
      actions.setSubmitting(false)
    }
  };

  const resetAlertMessage = (redirect = null) => {
    setTimeout(() => {
      setAlertMessage({ ...ALERT_DEFULT });
      redirect && navigate(redirect);
    }, 3000);
  };

  useEffect(() => {
    fetchTagline();
  }, [fetchTagline]);



  return (
    <Box sx={{ p: 3 }}>
      <Formik
        enableReinitialize
        initialValues={{
          percentage: tagline.percentage || "",
          unit: tagline.unit || "",
          icon: tagline.icon || "",
          description: tagline.description || "",
          isActive: typeof tagline.isActive === 'boolean' ? tagline.isActive : tagline.isActive === 1 ? true : false,
        }}
        validationSchema={validationSchema}
        onSubmit={updateTagline}
      >
        {({ errors, touched, handleChange, handleBlur, values, setFieldValue, isSubmitting }) => (
          <Form id="edit-tagline-form" style={getFormDisabledStyle(isSubmitting)}>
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
                Edit Tagline
              </Typography>
              <AlertMessage
                message={alertMessage.message}
                type={alertMessage.type}
              />
              <Button
                variant="contained"
                disableElevation
                startIcon={<SaveIcon />}
                type="submit"
                form="edit-tagline-form"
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
                {isSubmitting ? "Saving.." : "Save"}
              </Button>
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 2fr" },
                gap: 3,
                maxWidth: "100%",
                mt: 3,
              }}
            >
              <ImageUploadField
                name="icon"
                isMandatory
                value={values.icon}
                error={errors.icon}
                touched={touched.icon}
                onChange={(file) => setFieldValue("icon", file)}
              />
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>

                {/* Percentage and unit */}
                <Box sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 5fr 1fr 4fr"
                  },
                  alignItems: "center",
                  gap: 2
                }}>
                  <FormFieldLabel label="Percentage" isMandatory />
                  <TextField
                    name="percentage"
                    value={values.percentage}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    type="text"
                    error={touched.percentage && Boolean(errors.percentage)}
                    helperText={touched.percentage && errors.percentage}
                    fullWidth
                    size="small"
                  />
                  <FormFieldLabel label="Unit" />
                  <TextField
                    name="unit"
                    value={values.unit}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    type="text"
                    error={touched.unit && Boolean(errors.unit)}
                    helperText={touched.unit && errors.unit}
                    fullWidth
                    size="small"
                  />
                </Box>
                {/* Description Field */}
                <Box sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 10fr",
                  },
                  alignItems: "center",
                  gap: 2
                }}>
                  <FormFieldLabel label="Description" isMandatory />
                  <TextField
                    name="description"
                    type="text"
                    value={values.description}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.description && Boolean(errors.description)}
                    helperText={touched.description && errors.description}
                    fullWidth
                    size="small"
                  />
                </Box>
                {/* isActive Switch */}
                <Box sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 10fr",
                  },
                  alignItems: "center",
                  gap: 2
                }}>
                  <FormFieldLabel label="Active" />
                  <Switch
                    checked={values.isActive}
                    onChange={(e) => setFieldValue('isActive', e.target.checked)}
                    name="isActive"
                    color="primary"
                  />
                </Box>
              </Box>
            </Box>
          </Form>
        )}
      </Formik>
    </Box>
  );
};

export default EditTagline;
