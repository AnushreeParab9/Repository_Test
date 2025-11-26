import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  Box,
  Typography,
  Button,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
} from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";

import { getRequest, postRequest } from "../../../utils/http";
import AlertMessage from "../../../components/AlertMessage";
import { ALERT_DEFULT } from "../../../utils/constants";

const EditSubscriber = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [subscriber, setSubscriber] = useState({});
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });
  const [isSubmitting, setIsSubmitting] = useState(false); // State to track submission status

  // Validation schema
  const validationSchema = Yup.object({
    name: Yup.string().required("Name is required"),
    email: Yup.string()
      .email("Enter a valid email")
      .required("Email is required"),
    organization: Yup.string().required("Organization is required"),
    designation: Yup.string().required("Designation is required"),
    knowAboutUs: Yup.string().required("This field is required"),
    reasonToView: Yup.string().required("This field is required"),
    subscribeNewsletter: Yup.boolean().required("Please select an option"),
  });

  const fetchSubscriber = async () => {
    try {
      const response = await getRequest(`get-user-by-id/${id}`);
      setSubscriber(response?.data?.data || {});
    } catch (error) {
      console.error("Error fetching subscriber:", error);
    }
  };

  const updateSubscriber = async (values) => {
    setIsSubmitting(true); // Disable the submit button
    try {
      const payload = {
        name: values.name,
        email: values.email,
        mobile: values.mobile,
        organization: values.organization,
        designation: values.designation,
        know_about_us: values.knowAboutUs,
        reason_to_view: values.reasonToView,
        newsletter_updates: values.subscribeNewsletter,
      };

      const response = await postRequest(`update-user-by-id/${id}`, payload);

      if (response.status === 200) {
        setAlertMessage({
          message: "Subscriber updated successfully!",
          type: "success",
        });
        resetAlertMessage("/subscribers");
      } else {
        setAlertMessage({
          message: response?.data?.message || "Failed to update subscriber",
          type: "error",
        });
      }
    } catch (error) {
      console.error("Error updating subscriber:", error);
      setAlertMessage({
        message: "An error occurred while updating the subscriber",
        type: "error",
      });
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

  useEffect(() => {
    fetchSubscriber();
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Formik
        enableReinitialize
        initialValues={{
          name: subscriber.name || "",
          email: subscriber.email || "",
          organization: subscriber.organization || "",
          designation: subscriber.designation || "",
          knowAboutUs: subscriber.know_about_us || "",
          reasonToView: subscriber.reason_to_view || "",
          subscribeNewsletter: subscriber.newsletter_updates || "1",
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          updateSubscriber(values);
        }}
      >
        {({ errors, touched, handleChange, handleBlur, values }) => (
          <Form id="edit-subscriber-form">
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
                Edit Subscriber
              </Typography>
              <AlertMessage
                message={alertMessage.message}
                type={alertMessage.type}
              />
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                loading={isSubmitting}
                type="submit"
                form="edit-subscriber-form"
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
              {/* Name Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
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
                />
              </Box>

              {/* Email Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  Email:
                </Typography>
                <TextField
                  name="email"
                  placeholder="Enter email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.email && Boolean(errors.email)}
                  helperText={touched.email && errors.email}
                  fullWidth
                  size="small"
                />
              </Box>

              {/* Organization Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  Organization:
                </Typography>
                <TextField
                  name="organization"
                  placeholder="Enter organization"
                  value={values.organization}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.organization && Boolean(errors.organization)}
                  helperText={touched.organization && errors.organization}
                  fullWidth
                  size="small"
                />
              </Box>

              {/* Designation Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  Designation:
                </Typography>
                <TextField
                  name="designation"
                  placeholder="Enter designation"
                  value={values.designation}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.designation && Boolean(errors.designation)}
                  helperText={touched.designation && errors.designation}
                  fullWidth
                  size="small"
                />
              </Box>

              {/* Know About Us Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  How did you know about us?:
                </Typography>
                <TextField
                  name="knowAboutUs"
                  placeholder="Enter details"
                  value={values.knowAboutUs}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.knowAboutUs && Boolean(errors.knowAboutUs)}
                  helperText={touched.knowAboutUs && errors.knowAboutUs}
                  fullWidth
                  size="small"
                  multiline
                  rows={3}
                />
              </Box>

              {/* Reason to View Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  Reason to View:
                </Typography>
                <TextField
                  name="reasonToView"
                  placeholder="Enter reason"
                  value={values.reasonToView}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.reasonToView && Boolean(errors.reasonToView)}
                  helperText={touched.reasonToView && errors.reasonToView}
                  fullWidth
                  size="small"
                  multiline
                  rows={3}
                />
              </Box>

              {/* Subscribe to Newsletter Field */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 5fr" },
                  gap: { md: 3 },
                }}
              >
                <Typography
                  sx={{
                    display: "flex",
                    alignSelf: "center",
                    mb: { xs: 1 },
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  Subscribe to Newsletter:
                </Typography>
                <RadioGroup
                  name="subscribeNewsletter"
                  value={values.subscribeNewsletter}
                  onChange={handleChange}
                  row
                >
                  <FormControlLabel
                    value={"1"}
                    control={<Radio />}
                    label="Yes"
                  />
                  <FormControlLabel
                    value={"0"}
                    control={<Radio />}
                    label="No"
                  />
                </RadioGroup>
                {touched.subscribeNewsletter && errors.subscribeNewsletter && (
                  <Typography color="error" variant="caption">
                    {errors.subscribeNewsletter}
                  </Typography>
                )}
              </Box>
            </Box>
          </Form>
        )}
      </Formik>
    </Box>
  );
};

export default EditSubscriber;
