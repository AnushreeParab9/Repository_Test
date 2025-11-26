import React from "react";
import { useNavigate, useParams } from "react-router";
import {
  Box,
  Typography,
  Button,
  TextField,

} from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { MAX_IMAGE_SIZE_BYTES } from '../../utils/imageConstants';

import { getRequest, postRequest } from "../../utils/http";
import { ALERT_DEFULT } from "../../utils/constants";
import AlertMessage from "../../components/AlertMessage";
import ImageUploadField from "../../components/ImageUploadField";
import FormikDatePicker from "../../components/datePicker";
import Switch from '@mui/material/Switch';

const EditNews = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [news, setNews] = React.useState({});
  const [alertMessage, setAlertMessage] = React.useState({
    ...ALERT_DEFULT,
  });

  // Validation schema
  const validationSchema = Yup.object({
    title: Yup.string().required("Title is required"),
    description: Yup.string().required("Description is required"),
    image: Yup.mixed()
      .test(
        "required-or-existing",
        "Image is required",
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
            "image/svg+xml"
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
    newsDate: Yup.date().required("News date is required"),
  });

  React.useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await getRequest(`news/${id}`);
        setNews(response?.data?.data || {});
      } catch (error) {
        console.error("Error fetching news: ", error);
      }
    };
    fetchNews();
  }, [id]);

  const updateNews = async (values) => {
    try {
      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("description", values.description);
      formData.append("newsDate", values.newsDate);
      if (values.image instanceof File) {
        formData.append("image", values.image);
      }
      formData.append("isActive", values.isActive ? 1 : 0);
      const response = await postRequest(`news/update/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 200 || response.status === 201) {
        setAlertMessage({
          message: "News updated successfully!",
          type: "success",
        });
        resetAlertMessage("/news");
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to update news",
          type: "error",
        });
        resetAlertMessage();
      }
    } catch (error) {
      console.error("Error updating news:", error);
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
        enableReinitialize
        initialValues={{
          title: news.title || "",
          description: news.description || "",
          image: news.image || null,
          newsDate: news.newsDate ? news.newsDate.slice(0, 10) : "",
          isActive: typeof news.isActive === 'boolean' ? news.isActive : news.isActive === 1 ? true : false,
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          updateNews(values);
        }}
      >
        {({ errors, touched, handleChange, handleBlur, values, setFieldValue }) => (
          <Form id="edit-news-form">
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
                Edit News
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
                form="edit-news-form"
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
                existingImageUrl={
                  typeof values.image === "string" ? values.image : news.image || null
                }
                isMandatory={true}
                touched={touched.image}
                onChange={(file) => setFieldValue("image", file)}
              />
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {/* Title Field */}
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
                {/* Description Field */}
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

export default EditNews;
