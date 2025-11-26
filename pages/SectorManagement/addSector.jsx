import React, { useState } from "react";
import { useNavigate } from "react-router";
import {
  Box,
  Typography,
  Button,
  TextField,
} from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import Switch from "@mui/material/Switch";

import { postRequest } from "../../utils/http";
import { ALERT_DEFULT } from "../../utils/constants";
import { MAX_IMAGE_SIZE_BYTES } from "../../utils/imageConstants";

import AlertMessage from "../../components/AlertMessage";
import ImageUploadField from "../../components/ImageUploadField";
import FormFieldLabel from "../../components/formFieldLabel";

// Validation schema
const validationSchema = Yup.object({
  name: Yup.string().required("Name is required"),
  image: Yup.mixed()
    .required("Image is required")
    .test("fileType", "Unsupported File Format", (value) => {
      if (!value) return false; // required
      return (
        value &&
        ["image/jpeg", "image/png", "image/jpg", "image/webp"].includes(
          value.type
        )
      );
    })
    .test(
      "fileSize",
      `File size must be less than or equal to ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)
      }MB`,
      (value) => {
        if (!value) return false;
        return value.size <= MAX_IMAGE_SIZE_BYTES;
      }
    ),
  sectorIconPath: Yup.mixed()
    .test("fileType", "Unsupported File Format", (value) => {
      if (!value) return true; // required
      return (
        value &&
        ["image/jpeg", "image/png", "image/jpg", "image/webp"].includes(
          value.type
        )
      );
    })
    .test(
      "fileSize",
      `File size must be less than or equal to ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)
      }MB`,
      (value) => {
        if (!value) return true;
        return value.size <= MAX_IMAGE_SIZE_BYTES;
      }
    ),
});

const AddSector = () => {
  const navigate = useNavigate();

  const [alertMessage, setAlertMessage] = useState({
    ...ALERT_DEFULT,
  });

  const saveSector = async (values) => {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("title", values.title);
    formData.append("description", values.description);
    formData.append("tag", values.tag);

    if (values.image) {
      formData.append("image", values.image);
    } else {
      formData.append("imageUrl", "https://placehold.co/400");
    }

    // upload sector icon
    if (values.sectorIconPath) {
      formData.append("sectorIconPath", values.sectorIconPath);
    } else {
      formData.append("imageUrl", "https://placehold.co/400");
    }
    // upload sector icon

    formData.append("status", values.isActive ? 1 : 0);

    const response = await postRequest("sectors", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (response.data.success) {
      setAlertMessage({
        message: "Sector created successfully!",
        type: "success",
      });

      resetAlertMessage("/sectors");
    } else {
      setAlertMessage({
        message: response?.data?.data?.message || "Failed to create Sector",
        type: "error",
      });

      resetAlertMessage();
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
          name: "",
          image: "",
          sectorIconPath: "",
          title: "",
          description: "",
          tag: "",
          isActive: true,
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          saveSector(values);
        }}
      >
        {({
          errors,
          touched,
          handleChange,
          handleBlur,
          values,
          setFieldValue,
        }) => (
          <Form id="add-sector-form">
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
                Add Sector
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
                form="add-sector-form"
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
                gridTemplateColumns: { xs: "1fr", md: "1fr 5fr 12fr" },
                gap: 3,
                mt: 3,
              }}
            >
              <ImageUploadField
                name="image"
                value={values.image}
                error={errors.image}
                isMandatory={true}
                touched={touched.image}
                onChange={(file) => setFieldValue("image", file)}
              />
              <ImageUploadField
                name="sectorIconPath"
                label="Upload Icon"
                value={values.sectorIconPath}
                error={errors.sectorIconPath}
                // isMandatory={true}
                touched={touched.sectorIconPath}
                onChange={(file) => setFieldValue("sectorIconPath", file)}
              />

              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {/* Name */}
                <Box sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 10fr",
                  },
                  alignItems: "center",
                  gap: 2
                }}>
                  <FormFieldLabel label="Name" isMandatory />
                  <TextField
                    name="name"
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.name && Boolean(errors.name)}
                    helperText={touched.name && errors.name}
                    fullWidth
                    size="small"
                  />
                </Box>

                {/* Title */}
                <Box sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 10fr",
                  },
                  alignItems: "center",
                  gap: 2
                }}>
                  <FormFieldLabel label="Title" />
                  <TextField
                    name="title"
                    value={values.title}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.title && Boolean(errors.title)}
                    helperText={touched.title && errors.title}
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
                  <FormFieldLabel label="Description" />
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

                {/* Tags Field */}
                <Box sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 10fr",
                  },
                  alignItems: "center",
                  gap: 2
                }}>
                  <FormFieldLabel label="Tags" />
                  <TextField
                    name="tag"
                    type="text"
                    value={values.tag}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.tag && Boolean(errors.tag)}
                    helperText={touched.tag && errors.tag}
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

export default AddSector;
