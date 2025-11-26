import React, { useState } from "react";
import { useNavigate } from "react-router";
import {
  Box,
  Typography,
  Button,
  TextField,
  MenuItem
} from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import Switch from '@mui/material/Switch';

import { ALERT_DEFULT } from "../../utils/constants";
import AlertMessage from "../../components/AlertMessage";
import { postRequest } from "../../utils/http";
import ImageUploadField from "../../components/ImageUploadField";
import FormFieldLabel from "../../components/formFieldLabel";
import { MAX_IMAGE_SIZE_BYTES } from '../../utils/imageConstants';
import { getFormDisabledStyle } from "../../utils/common";

  // Validation schema
  const validationSchema = Yup.object({
    heading: Yup.string(),
    subheading: Yup.string(),
    imageUrl: Yup.mixed()
  .required("Image file is required")
  .test("fileType", "Only image files are allowed (jpeg, png, jpg, gif, svg, webp)", (value) => {
    if (!value) return false;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "image/gif",
      "image/svg+xml",
      "image/webp"
    ];

    return allowedTypes.includes(value.type);
  })
  .test(
    "fileSize",
    `File size must be less than or equal to ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)}MB`,
    (value) => {
      if (!value) return false;
      return value.size <= MAX_IMAGE_SIZE_BYTES;
    }
  ),

    textColor: Yup.string()
      .oneOf(["black", "white"], "Text color must be black or white."),
  });

const AddBanner = () => {
  const navigate = useNavigate();

  const [alertMessage, setAlertMessage] = useState({
    ...ALERT_DEFULT,
  });

  const saveBanner = async (values, actions) => {
    try {
      const formData = new FormData();
      formData.append("heading", values.heading);
      formData.append("subheading", values.subheading);
      formData.append("imageUrl", values.imageUrl);
      formData.append("textColor", values.textColor);
      formData.append("status", values.isActive ? 1 : 0);

      const response = await postRequest("banners", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 200 || response.status === 201) {
        setAlertMessage({
          message: "Banner created successfully!",
          type: "success",
        });

        resetAlertMessage("/banners");
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to create banner",
          type: "error",
        });

        resetAlertMessage();
      }
    } catch (error) {
      // console.error("Error saving banner:", error);
      setAlertMessage({
        message: error?.error || 'Error in updating banner',
        type: 'error'
      })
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


  return (
    <Box sx={{ p: 3 }}>
      <Formik
        initialValues={{
          heading: "",
          subheading: "",
          imageUrl: null,
          textColor: "black",
          isActive: true,
        }}

        validationSchema={validationSchema}
        onSubmit={saveBanner}
      >
        {({ errors, touched, handleChange, handleBlur, values, setFieldValue, isSubmitting }) => (
          <Form id="add-banner-form" style={getFormDisabledStyle(isSubmitting)}>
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
                Add Banner
              </Typography>
              <AlertMessage
                message={alertMessage.message}
                type={alertMessage.type}
              />
              <Button
                variant="contained"
                disableElevation
                disabled={isSubmitting}
                startIcon={<SaveIcon />}
                type="submit"
                form="add-banner-form"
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
                {isSubmitting ? "Saving" : "Save"}
              </Button>
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 2fr" },
                gap: 4,
                mt: 3,
              }}
            >
              <ImageUploadField
                name="imageUrl"
                value={values.imageUrl}
                error={errors.imageUrl}
                isMandatory={true}
                touched={touched.imageUrl}
                onChange={(file) => setFieldValue("imageUrl", file)}
              />

              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {/* Heading Field */}
                <Box sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 10fr",
                  },
                  alignItems: "center",
                  gap: 2
                }}>
                  <FormFieldLabel label="Heading" />
                  <TextField
                    name="heading"
                    placeholder="Enter heading"
                    value={values.heading}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.heading && Boolean(errors.heading)}
                    helperText={touched.heading && errors.heading}
                    fullWidth
                    size="small"
                    sx={{ minWidth: { xs: "100%", md: "300px" } }}
                  />
                </Box>
                {/* Subheading Field */}
                <Box sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 10fr",
                  },
                  alignItems: "center",
                  gap: 2
                }}>
                  <FormFieldLabel label="Sub Heading" />
                  <TextField
                    name="subheading"
                    placeholder="Enter sub heading"
                    value={values.subheading}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.subheading && Boolean(errors.subheading)}
                    helperText={touched.subheading && errors.subheading}
                    fullWidth
                    size="small"
                  />
                </Box>
                {/* Text Color Field */}
                <Box sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 10fr",
                  },
                  alignItems: "center",
                  gap: 2
                }}>
                  <FormFieldLabel label="Text Color" />
                  <TextField
                    name="textColor"
                    select
                    value={values.textColor}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.textColor && Boolean(errors.textColor)}
                    helperText={touched.textColor && errors.textColor}
                    fullWidth
                    size="small"
                  >
                    <MenuItem value="black">Black</MenuItem>
                    <MenuItem value="white">White</MenuItem>
                  </TextField>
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

export default AddBanner;
