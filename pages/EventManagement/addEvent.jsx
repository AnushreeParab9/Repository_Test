import React, { useState } from "react";
import { useNavigate } from "react-router";
import {
  Box,
  Typography,
  Button,
  TextField,
  MenuItem,
  FormControl,
  Select,
  InputLabel,
  Checkbox
} from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import Switch from '@mui/material/Switch';

import { postRequest } from "../../utils/http";
import { ALERT_DEFULT } from "../../utils/constants";
import AlertMessage from "../../components/AlertMessage";
import ImageUploadField from "../../components/ImageUploadField";
import FormFieldLabel from "../../components/formFieldLabel";
import { MAX_IMAGE_SIZE_BYTES } from "../../utils/imageConstants";

const AddEvent = () => {
  const navigate = useNavigate();
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });

  const validationSchema = Yup.object({
    headingOne: Yup.string().trim().required("Heading One is required"),
    headingTwo: Yup.string().trim(),
    headingThree: Yup.string().trim(),
    description: Yup.string().trim().required("Description is required"),
    eventType: Yup.string().trim().required("Event Type is required"),
    eventYoutubeUrl: Yup.string().trim().url("Please enter a valid URL").nullable().notRequired(),
    zoomLink: Yup.string().trim().when(['eventType', 'isPastEvent'], {
      is: (eventType, isPastEvent) => eventType == "online" && !isPastEvent,
      then: (schema) => schema.required("Zoom Link is required for online events"),
      otherwise: (schema) => schema.notRequired(),
    }),
    googleFormLink: Yup.string().trim().when(['eventType', 'isPastEvent'], {
      is: (eventType, isPastEvent) => eventType == "offline" && !isPastEvent,
      then: (schema) => schema.required("Google Form Link is required for offline events"),
      otherwise: (schema) => schema.notRequired(),
    }),
    isPastEvent: Yup.boolean(),
    venue: Yup.string().trim().when(['eventType', 'isPastEvent'], {
      is: (eventType, isPastEvent) => eventType == "offline" && !isPastEvent,
      then: (schema) => schema.required("Venue is required for offline events"),
      otherwise: (schema) => schema.notRequired(),
    }),
    eventImagePath: Yup.mixed()
      .required("Image file is required")
      .test(
        "fileType",
        "Only jpeg, png, jpg, gif, svg files are allowed",
        (value) => {
          if (!value) return true;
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
        `File size must be less than or equal to ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)
        }MB`,
        (value) => {
          if (!value) return true;
          return value.size <= MAX_IMAGE_SIZE_BYTES;
        }
      ),
    eventYoutubeImagePath: Yup.mixed()
      .nullable()
      .notRequired()
      .test(
        "fileType",
        "Only jpeg, png, jpg, gif, svg files are allowed",
        function (value) {
          if (!value) return true;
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
          if (!value) return true;
          return value.size <= MAX_IMAGE_SIZE_BYTES;
        }
      ),
    eventStartDate: Yup.date().required("Event Start Date is required"),
    eventEndDate: Yup.date().required("Event End Date is required").min(
      Yup.ref("eventStartDate"),
      "End date cannot be before start date"
    ),
    eventStartTime: Yup.string().trim().required("Event Start Time is required"),
    eventEndTime: Yup.string().trim().required("Event End Time is required"),
  });

  const saveEvent = async (values, actions) => {
    const trimmedValues = Object.keys(values).reduce((acc, key) => {
      const value = values[key];
      acc[key] = typeof value === "string" ? value.trim() : value;
      return acc;
    }, {});
    const formData = new FormData();
    formData.append("headingOne", trimmedValues.headingOne);
    formData.append("headingTwo", trimmedValues.headingTwo);
    formData.append("headingThree", trimmedValues.headingThree);
    formData.append("description", trimmedValues.description);
    formData.append("eventType", trimmedValues.eventType);
    formData.append("isPastEvent", trimmedValues.isPastEvent ? 1 : 0);
    if (trimmedValues.eventType === 'online') {
      formData.append("zoomLink", trimmedValues.zoomLink);
      formData.append("googleFormLink", "");
      formData.append("venue", "");
    } else if (trimmedValues.eventType === 'offline') {
      formData.append("zoomLink", "");
      formData.append("googleFormLink", trimmedValues.googleFormLink);
      formData.append("venue", trimmedValues.venue);
    }
    formData.append("status", trimmedValues.isActive ? 1 : 0);
    if (trimmedValues.eventYoutubeUrl) {
      formData.append("eventYoutubeUrl", trimmedValues.eventYoutubeUrl);
    }
    formData.append("eventImagePath", trimmedValues.eventImagePath);
    if (trimmedValues.eventYoutubeImagePath) {
      formData.append("eventYoutubeImagePath", trimmedValues.eventYoutubeImagePath);
    }
    formData.append("eventStartDate", trimmedValues.eventStartDate);
    formData.append("eventEndDate", trimmedValues.eventEndDate);
    formData.append("eventStartTime", trimmedValues.eventStartTime);
    formData.append("eventEndTime", trimmedValues.eventEndTime);
    formData.append("isActive", trimmedValues.isActive ? 1 : 0);

    try {
      const response = await postRequest("events", formData);
      if (response.status === 200 || response.status === 201) {
        setAlertMessage({
          message: "Event created successfully!",
          type: "success",
        });

        resetAlertMessage("/events");
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to create event",
          type: "error",
        });
        resetAlertMessage();
      }
    } catch (error) {
      console.error("Error saving event:", error);
    } finally {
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
          headingOne: "",
          headingTwo: "",
          headingThree: "",
          description: "",
          eventType: "",
          zoomLink: "",
          googleFormLink: "",
          venue: "",
          eventYoutubeUrl: "",
          eventImagePath: null,
          eventYoutubeImagePath: null,
          eventStartDate: "",
          eventEndDate: "",
          eventStartTime: "",
          eventEndTime: "",
          isActive: true,
          isPastEvent: false
        }}
        validationSchema={validationSchema}
        onSubmit={saveEvent}
      >
        {({
          errors,
          touched,
          handleChange,
          handleBlur,
          values,
          setFieldValue,
          isSubmitting
        }) => {
          // Set end date to start date if start date changes and end date is empty or before start date
          const handleStartDateChange = (e) => {
            handleChange(e);
            const newStartDate = e.target.value;
            if (!values.eventEndDate || new Date(values.eventEndDate) < new Date(newStartDate)) {
              setFieldValue('eventEndDate', newStartDate);
            }
          };

          // Set end time to 23:59 when start time is selected
          const handleStartTimeChange = (e) => {
            handleChange(e);
            if (!values.eventEndTime) {
              setFieldValue('eventEndTime', '23:59');
            }
          };

          return (
            <Form id="add-event-form">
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
                  Add Event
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
                  form="add-event-form"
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
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1fr 2fr" },
                    gap: 4,
                    mt: 3,
                  }}
                >
                  <ImageUploadField
                    name="eventImagePath"
                    value={values.eventImagePath}
                    error={errors.eventImagePath}
                    touched={touched.eventImagePath}
                    isMandatory={true}
                    onChange={(file) => setFieldValue("eventImagePath", file)}
                  />
                  <ImageUploadField
                    name="eventYoutubeImagePath"
                    value={values.eventYoutubeImagePath}
                    error={errors.eventYoutubeImagePath}
                    touched={touched.eventImagePath}
                    // isMandatory={true}
                    label="Event Youtube Image"
                    onChange={(file) => setFieldValue("eventYoutubeImagePath", file)}
                  />
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  {/* Heading One */}
                  <Box sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "2fr 10fr",
                    },
                    alignItems: "center",
                    gap: 2
                  }}>
                    <FormFieldLabel label="Heading One" isMandatory />
                    <TextField
                      name="headingOne"
                      value={values.headingOne}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.headingOne && Boolean(errors.headingOne)}
                      helperText={touched.headingOne && errors.headingOne}
                      size="small"
                    />
                  </Box>
                  {/* Heading Two */}
                  <Box sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "2fr 10fr",
                    },
                    alignItems: "center",
                    gap: 2
                  }}>
                    <FormFieldLabel label="Heading Two" />
                    <TextField
                      name="headingTwo"
                      value={values.headingTwo}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.headingTwo && Boolean(errors.headingTwo)}
                      helperText={touched.headingTwo && errors.headingTwo}
                      size="small"
                    />
                  </Box>
                  {/* Heading Three */}
                  <Box sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "2fr 10fr",
                    },
                    alignItems: "center",
                    gap: 2
                  }}>
                    <FormFieldLabel label="Heading Three" />
                    <TextField
                      name="headingThree"
                      value={values.headingThree}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.headingThree && Boolean(errors.headingThree)}
                      helperText={touched.headingThree && errors.headingThree}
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
                      size="small"
                      multiline
                      minRows={3}
                    />
                  </Box>



                  {/* Event Type */}
                  <Box sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "2fr 7fr 2fr 1fr",
                    },
                    // border:'1px solid red',
                    alignItems: "center",
                    gap: 2
                  }}>
                    <FormFieldLabel label="Event Type" isMandatory />
                    <FormControl
                      size="small"
                      error={touched.eventType && Boolean(errors.eventType)}
                    >
                      <Select
                        name="eventType"
                        value={values.eventType}
                        displayEmpty
                        onChange={handleChange}
                        onBlur={handleBlur}
                      >
                        <MenuItem value="" disabled>
                          Select Event Type
                        </MenuItem>
                        <MenuItem value="online">Online</MenuItem>
                        <MenuItem value="offline">Offline</MenuItem>
                      </Select>
                      {touched.eventType && errors.eventType && (
                        <Typography color="error" variant="caption">
                          {errors.eventType}
                        </Typography>
                      )}
                    </FormControl>
                    <FormFieldLabel label="Is past event?" />

                    <Checkbox
                      name="isPastEvent"
                      value={values.isPastEvent}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.isPastEvent && Boolean(errors.isPastEvent)}
                      size="small"
                    />
                  </Box>


                  {/* Conditional Fields Based on Event Type */}
                  {values.eventType === 'online' && (
                    <Box sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        md: "2fr 10fr",
                      },
                      alignItems: "top",
                      gap: 2
                    }}>
                      <FormFieldLabel label="Zoom Link" isMandatory={!values.isPastEvent} />
                      <TextField
                        name="zoomLink"
                        value={values.zoomLink}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.zoomLink && Boolean(errors.zoomLink)}
                        helperText={touched.zoomLink && errors.zoomLink}
                        size="small"
                        placeholder="Enter Zoom meeting link"
                      />
                    </Box>
                  )}

                  {values.eventType === 'offline' && (
                    <>
                      <Box sx={{
                        display: "grid",
                        gridTemplateColumns: {
                          xs: "1fr",
                          md: "2fr 10fr",
                        },
                        alignItems: "top",
                        gap: 2
                      }}>
                        <FormFieldLabel label="Google Form Link" isMandatory={!values.isPastEvent} />
                        <TextField
                          name="googleFormLink"
                          value={values.googleFormLink}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          error={touched.googleFormLink && Boolean(errors.googleFormLink)}
                          helperText={touched.googleFormLink && errors.googleFormLink}
                          size="small"
                          placeholder="Enter Google Form link"
                        />
                      </Box>
                      <Box sx={{
                        display: "grid",
                        gridTemplateColumns: {
                          xs: "1fr",
                          md: "2fr 10fr",
                        },
                        alignItems: "top",
                        gap: 2
                      }}>
                        <FormFieldLabel label="Venue" isMandatory={!values.isPastEvent} />
                        <TextField
                          name="venue"
                          value={values.venue}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          error={touched.venue && Boolean(errors.venue)}
                          helperText={touched.venue && errors.venue}
                          size="small"
                          placeholder="Enter venue address"
                        />
                      </Box>
                    </>
                  )}

                  {/* Event Youtube Url */}
                  <Box sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "2fr 10fr",
                    },
                    alignItems: "center",
                    gap: 2
                  }}>
                    <FormFieldLabel label="Youtube Url" />
                    <TextField
                      name="eventYoutubeUrl"
                      value={values.eventYoutubeUrl}
                      onChange={(e) => {
                        handleChange(e);
                        // validateUrl(e);
                      }}
                      onBlur={handleBlur}
                      error={touched.eventYoutubeUrl && Boolean(errors.eventYoutubeUrl)}
                      helperText={touched.eventYoutubeUrl && errors.eventYoutubeUrl}
                      size="small"
                    />
                  </Box>

                  {/* Event Start Date & Time */}
                  <Box sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "2fr 10fr",
                    },
                    alignItems: "center",
                    gap: 2
                  }}>
                    <FormFieldLabel label="Event Start Date & Time" isMandatory />
                    <Box sx={{ display: "flex", gap: 2, width: "100%" }}>
                      <TextField
                        name="eventStartDate"
                        type="date"
                        value={values.eventStartDate}
                        onChange={handleStartDateChange}
                        onBlur={handleBlur}
                        error={touched.eventStartDate && Boolean(errors.eventStartDate)}
                        helperText={touched.eventStartDate && errors.eventStartDate}
                        size="small"
                        InputLabelProps={{ shrink: true }}
                      />
                      <TextField
                        name="eventStartTime"
                        type="time"
                        value={values.eventStartTime}
                        onChange={handleStartTimeChange}
                        onBlur={handleBlur}
                        error={touched.eventStartTime && Boolean(errors.eventStartTime)}
                        helperText={touched.eventStartTime && errors.eventStartTime}
                        size="small"
                        inputProps={{ step: 60 }}
                      />
                    </Box>
                  </Box>


                  {/* Event Start Date & Time */}
                  <Box sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "2fr 10fr",
                    },
                    alignItems: "center",
                    gap: 2
                  }}>
                    <FormFieldLabel label="Event End Date & Time" isMandatory />
                    <Box sx={{ display: "flex", gap: 2, width: "100%" }}>
                      <TextField
                        name="eventEndDate"
                        type="date"
                        value={values.eventEndDate}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.eventEndDate && Boolean(errors.eventEndDate)}
                        helperText={touched.eventEndDate && errors.eventEndDate}
                        size="small"
                        InputLabelProps={{ shrink: true }}
                      />
                      <TextField
                        name="eventEndTime"
                        type="time"
                        value={values.eventEndTime}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.eventEndTime && Boolean(errors.eventEndTime)}
                        helperText={touched.eventEndTime && errors.eventEndTime}
                        size="small"
                        inputProps={{ step: 60 }}
                      />
                    </Box>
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
          );
        }}
      </Formik>
    </Box>
  );
};

export default AddEvent;
