import React from "react";
import { useNavigate } from "react-router";
import {
  Box,
  Typography,
  Button,
  TextField,
  Switch
} from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { MAX_IMAGE_SIZE_BYTES } from '../../utils/imageConstants';

import {  postRequest } from "../../utils/http";
import { ALERT_DEFULT } from "../../utils/constants";

import AlertMessage from "../../components/AlertMessage";
import ImageUploadField from "../../components/ImageUploadField";
import FormikDatePicker from "../../components/datePicker";

const CreateNews = () => {
  const navigate = useNavigate();

  const [alertMessage, setAlertMessage] = React.useState({
    ...ALERT_DEFULT,
  });

  // Validation schema
  const validationSchema = Yup.object({
    title: Yup.string().required("Title is required"),
    description: Yup.string().required("Description is required"),
    image: Yup.mixed()
      .required("Image is required")
      .test(
        "fileType",
        "Only jpeg, png, jpg, gif, svg files are allowed",
        value => {
          if (!value) return false;
          const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/jpg",
            "image/gif",
            "image/svg+xml"
          ];
          return allowedTypes.includes(value.type);
        }
      )
      .test(
        "fileSize",
        `File size must be less than or equal to ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)}MB`,
        value => {
          if (!value) return false;
          return value.size <= MAX_IMAGE_SIZE_BYTES;
        }
      ),
    newsDate: Yup.date().required("News date is required"),
  });


  const saveNews = async (values) => {
    try {
      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("description", values.description);
      formData.append("image", values.image);
      formData.append("newsDate", values.newsDate);
      formData.append("status", values.isActive ? 1 : 0);
      const response = await postRequest("news", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 200 || response.status === 201) {
        setAlertMessage({
          message: "News created successfully!",
          type: "success",
        });

        resetAlertMessage("/news");
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to create news",
          type: "error",
        });

        resetAlertMessage();
      }
    } catch (error) {
      console.error("Error saving news:", error);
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
          title: "",
          description: "",
          image: null,
          newsDate: "",
          isActive: true,
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          saveNews(values);
        }}
      >
        {({ errors, touched, handleChange, handleBlur, values, setFieldValue }) => (
          <Form id="add-news-form">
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
                Add News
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
                form="add-news-form"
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
                gridTemplateColumns: { xs: "1fr", md: "1fr 2fr" },
                gap: 4,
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
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {/* title Field */}
                <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                  <Typography sx={{ fontWeight: 700, minWidth: 90 }}>Title<span style={{color: 'red'}}>*</span></Typography>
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
                    sx={{ minWidth: { xs: "100%", md: "300px" } }}
                  />
                </Box>
                {/* description Field */}
                <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                  <Typography sx={{ fontWeight: 700, minWidth: 90 }}>Description<span style={{color: 'red'}}>*</span></Typography>
                  <TextField
                    name="description"
                    placeholder="Enter description"
                    value={values.description}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.description && Boolean(errors.description)}
                    helperText={touched.description && errors.description}
                    fullWidth
                    size="small"
                  />
                </Box>
                {/* News Date Field */}
                <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                  <Typography sx={{ fontWeight: 700, minWidth: 90 }}>News Date<span style={{color: 'red'}}>*</span></Typography>
                  <FormikDatePicker
                    label="News Date"
                    value={values.newsDate}
                    onChange={(newValue) => setFieldValue("newsDate", newValue)}
                    onBlur={handleBlur}
                    textFieldProps={{
                      name: "newsDate",
                      error: touched.newsDate && Boolean(errors.newsDate),
                      helperText: touched.newsDate && errors.newsDate,
                    }}
                  />
                </Box>
                {/* isActive Switch */}
                <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                  <Typography sx={{ fontWeight: 700, minWidth: 90 }}>Active</Typography>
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

export default CreateNews;
