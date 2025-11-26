import React, { useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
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

import { getRequest, postRequest } from "../../utils/http";
import { ALERT_DEFULT } from "../../utils/constants";
import { MAX_IMAGE_SIZE_BYTES } from '../../utils/imageConstants';

import AlertMessage from "../../components/AlertMessage";
import ImageUploadField from "../../components/ImageUploadField";
import FormFieldLabel from "../../components/formFieldLabel";
import { getFormDisabledStyle } from "../../utils/common";

// Validation schema
const validationSchema = Yup.object({
  heading: Yup.string().trim().when('imageUrl', {
    is: (val) => !val,
    then: (schema) => schema.required('Heading is required'),
    otherwise: (schema) => schema,
  }),
  subheading: Yup.string().trim(),
  imageUrl: Yup.mixed()
    .test(
      "required-or-existing",
      "Image file is required",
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
        ];
        return allowedTypes.includes(value.type);
      }
    )
    .test(
      "fileSize",
      `File size must be less than or equal to ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)}MB`,
      function (value) {
        if (!value || typeof value === "string") return true;
        return value.size <= MAX_IMAGE_SIZE_BYTES;
      }
    ),
  textColor: Yup.string().oneOf(["black", "white"], "Text color must be black or white."),
});

const EditBanner = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [banner, setBanner] = React.useState({});
  const [alertMessage, setAlertMessage] = React.useState({
    ...ALERT_DEFULT,
  });

  const fetchBanner = useCallback(async () => {
    try {
      const response = await getRequest(`banners/${id}`);
      setBanner(response?.data?.data || {});
    } catch (error) {
      console.error("Error fetching banner: ", error);
    }
  }, [id]);

  const updateBanner = async (values, actions) => {
    try {
      const formData = new FormData();
      formData.append("heading", values.heading);
      formData.append("subheading", values.subheading);
      if (values.imageUrl instanceof File) {
        formData.append("imageUrl", values.imageUrl);
      }
      formData.append("textColor", values.textColor);
      formData.append("isActive", values.isActive ? 1 : 0);
      formData.append("_method", "PUT");
      const response = await postRequest(`banners/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 200) {
        setAlertMessage({
          message: "Banner updated successfully!",
          type: "success",
        });
        resetAlertMessage("/banners");
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to update banner",
          type: "error",
        });
        resetAlertMessage();
      }

    } catch (error) {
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

  useEffect(() => {
    fetchBanner();
  }, [fetchBanner]);

  return (
    <Box sx={{ p: 3 }}>
      <Formik
        enableReinitialize
        initialValues={{
          heading: banner.heading || "",
          subheading: banner.subheading || "",
          imageUrl: banner.imageUrl || "",
          textColor: banner.textColor || "",
          isActive: typeof banner.isActive === 'boolean' ? banner.isActive : banner.isActive === 1 ? true : false,
        }}
        validationSchema={validationSchema}
        onSubmit={updateBanner}
      >
        {({ errors, touched, handleChange, handleBlur, values, setFieldValue, isSubmitting }) => (
          <Form id="edit-banner-form" style={getFormDisabledStyle(isSubmitting)}>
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
                Edit Banner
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
                form="edit-banner-form"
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
                existingImageUrl={
                  typeof values.imageUrl === "string" ? values.imageUrl : null
                }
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
                  <FormFieldLabel label="Heading" isMandatory={!values.imageUrl} />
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
                    placeholder="Enter subheading"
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
                    value={values.textColor || "black"}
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

export default EditBanner;
