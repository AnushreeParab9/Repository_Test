import React, { useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { Box, Typography, Button, TextField, Switch } from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";

import { getRequest, postRequest } from "../../utils/http";
import { ALERT_DEFULT } from "../../utils/constants";
import { MAX_IMAGE_SIZE_BYTES } from '../../utils/imageConstants';

import AlertMessage from "../../components/AlertMessage";
import ImageUploadField from "../../components/ImageUploadField";
import FormFieldLabel from "../../components/formFieldLabel";

const EditSector = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [sector, setSector] = React.useState({});
  const [alertMessage, setAlertMessage] = React.useState({
    ...ALERT_DEFULT,
  });

  // Validation schema
  const validationSchema = Yup.object({
    name: Yup.string().required("Name is required"),
    image: Yup.mixed()
      .test("required", "Image is required", function (value) {
        return value instanceof File || typeof value === "string";
      })
      .test(
        "fileSize",
        `File size must be less than or equal to ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)}MB`,
        function (value) {
          if (!value || typeof value === "string") return true;
          return value.size <= MAX_IMAGE_SIZE_BYTES;
        }
      ),
  });

  const fetchSector = useCallback(async () => {
    try {
      const response = await getRequest(`sectors/${id}`);
      setSector(response?.data?.data || {});
    } catch (error) {
      console.error("Error fetching sector: ", error);
    } finally {
      // setAlertMessage({
      //   message: "Failed to update Sector",
      //   type: "error",
      // });
      //console.log("error updating page");
    }
  }, [id]);

  const updateSector = async (values) => {
    try {
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("title", values.title);
      formData.append("description", values.description);
      formData.append("tag", values.tag);
      // Only append image if it's a File (i.e., user uploaded a new one)
      if (values.image instanceof File) {
        formData.append("image", values.image);
      }
      if (values.sectorIconPath instanceof File) {
        formData.append("sectorIconPath", values.sectorIconPath);
      }
      formData.append("isActive", values.isActive ? 1 : 0);
      formData.append("_method", "PUT");
      const response = await postRequest(`sectors/${id}`, formData);

      if (response.status === 200) {
        setAlertMessage({
          message: "Sector updated successfully!",
          type: "success",
        });

        resetAlertMessage("/sectors");
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to update sector",
          type: "error",
        });

        resetAlertMessage();
      }
    } catch (error) {
      console.error("Error updating sector:", error);
    }
  };

  const resetAlertMessage = (redirect = null) => {
    setTimeout(() => {
      setAlertMessage({ ...ALERT_DEFULT });
      redirect && navigate(redirect);
    }, 3000);
  };

  //resetAlertMessage("");

  useEffect(() => {
    fetchSector();
  }, [fetchSector]);

  return (
    <Box sx={{ p: 3 }}>
      <Formik
        enableReinitialize
        initialValues={{
          name: sector.name || "",
          title: sector.title || "",
          image: sector.image || "",
          sectorIconPath: sector.sectorIconPath || "",
          description: sector.description || "",
          tag: sector.tag || "",
          isActive: typeof sector.isActive === 'boolean' ? sector.isActive : sector.isActive === 1 ? true : false,
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          updateSector(values);
        }}
      >
        {({ errors, touched, handleChange, handleBlur, values, setFieldValue }) => (
          <Form id="edit-sector-form">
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
                Edit Sector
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
                form="edit-sector-form"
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
                maxWidth: "100%",
                mt: 3,
              }}
            >
              <ImageUploadField
                name="image"
                isMandatory={true}
                value={values.image}
                error={errors.image}
                touched={touched.image}
                onChange={(file) => setFieldValue("image", file)}
              />
              <ImageUploadField
                name="sectorIconPath"
                isMandatory={true}
                label="Upload Sector Icon"
                value={values.sectorIconPath}
                error={errors.sectorIconPath}
                touched={touched.sectorIconPath}
                onChange={(file) => setFieldValue("sectorIconPath", file)}
              />
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <Box sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "2fr 10fr",
                  },
                  alignItems: "center",
                  gap: 2
                }}>
                  {/* Name Field */}
                  <FormFieldLabel label="Name" isMandatory />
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

                {/* Title Field */}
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
                    placeholder="Enter title"
                    value={values.title}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.title && Boolean(errors.title)}
                    helperText={touched.title && errors.title}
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
                  <FormFieldLabel label="Description" />
                  <TextField
                    name="description"
                    placeholder="Enter description"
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
                    placeholder="Enter tags"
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

export default EditSector;
