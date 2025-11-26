import React from "react";
import { useNavigate } from "react-router";
import {
  Box,
  Typography,
  Button,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import Switch from "@mui/material/Switch";

import { postRequest } from "../../utils/http";
import { ALERT_DEFULT } from "../../utils/constants";
import { IMAGE_MAX_SIZE_BYTES, IMAGE_SIZE_ERROR_MSG } from "../../utils/constants";

import AlertMessage from "../../components/AlertMessage";
import ImageUploadField from "../../components/ImageUploadField";
import FormFieldLabel from "../../components/formFieldLabel";

const AddTagline = () => {
  const navigate = useNavigate();

  const [alertMessage, setAlertMessage] = React.useState({
    ...ALERT_DEFULT,
  });

  // Validation schema
  const validationSchema = Yup.object({
    percentage: Yup.string().trim().min(0, "Number must be greater than or equal to 0").required("Number is required"),
    unit: Yup.string().trim(),
    description: Yup.string().trim().required("Description is required").max(100, "Description cannot exceed 100 characters"),
    icon: Yup.mixed()
      .required("Icon is required")
      .test("fileType", "Only jpeg, png, jpg, gif, svg files are allowed", (value) => {
        if (!value) return false;
        return [
          "image/jpeg",
          "image/png",
          "image/jpg",
          "image/gif",
          "image/svg+xml",
          "image/webp"
        ].includes(value.type);
      })
      .test(
        "fileSize",
        IMAGE_SIZE_ERROR_MSG,
        (value) => {
          if (!value) return false;
          return value.size <= IMAGE_MAX_SIZE_BYTES;
        }
      ),
  });

  const saveTagline = async (values, actions) => {
    // console.log(values)
    // return
    try {
      const formData = new FormData();
      formData.append("percentage", values.percentage);
      formData.append("unit", values.unit);
      formData.append("description", values.description);
      if (values.icon) {
        formData.append("icon", values.icon);
      } else {
        formData.append("imageUrl", "https://placehold.co/400");
      }
      formData.append("status", values.isActive ? 1 : 0);

      const response = await postRequest("taglines", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        setAlertMessage({
          message: "Tagline created successfully!",
          type: "success",
        });

        resetAlertMessage("/taglines");
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to create Tagline",
          type: "error",
        });
        resetAlertMessage();
      }
    } catch (error) {

      setAlertMessage({
        message: response?.data?.data?.message || "Failed to create Tagline",
        type: "error",
      });
      resetAlertMessage();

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
          percentage: "",
          unit: '',
          icon: null,
          description: "",
          isActive: true,
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          saveTagline(values);
        }}
      >
        {({
          errors,
          touched,
          handleChange,
          handleBlur,
          values,
          setFieldValue,
          isSubmitting
        }) => (
          <Form id="add-tagline-form">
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
                Add Tagline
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
                form="add-tagline-form"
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
                gap: 4,
                mt: 3,
              }}
            >
              <ImageUploadField
                name="icon"
                value={values.icon}
                error={errors.icon}
                isMandatory={true}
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

                {/* Description */}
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
                    onChange={(e) => setFieldValue("isActive", e.target.checked)}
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

export default AddTagline;
