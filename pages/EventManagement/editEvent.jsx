import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import {
  Box,
  Typography,
  Button,
  TextField,
  MenuItem,
  FormControl,
  Select,
  InputLabel,
  Switch,
  Checkbox,
} from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";

import { getRequest, postRequest } from "../../utils/http";
import { ALERT_DEFULT } from "../../utils/constants";
import AlertMessage from "../../components/AlertMessage";
import ImageUploadField from "../../components/ImageUploadField";
import FormFieldLabel from "../../components/formFieldLabel";
import { MAX_IMAGE_SIZE_BYTES } from '../../utils/imageConstants';


const validationSchema = Yup.object({
  headingOne: Yup.string().required("Heading One is required"),
  headingTwo: Yup.string(),
  headingThree: Yup.string(),
  description: Yup.string().required("Description is required"),
  eventType: Yup.string().required("Event Type is required"),
  zoomLink: Yup.string().when(['eventType', 'isPastEvent'], {
    is: (eventType, isPastEvent) => eventType == "online" && !isPastEvent,
    then: (schema) => schema.required("Zoom Link is required for online events"),
    otherwise: (schema) => schema.notRequired(),
  }),
  googleFormLink: Yup.string().when(['eventType', 'isPastEvent'], {
    is: (eventType, isPastEvent) => eventType == "offline" && !isPastEvent,
    then: (schema) => schema.required("Google Form Link is required for offline events"),
    otherwise: (schema) => schema.notRequired(),
  }),
  isPastEvent: Yup.boolean(),
  venue: Yup.string().when(['eventType', 'isPastEvent'], {
    is: (eventType, isPastEvent) => eventType == "offline" && !isPastEvent,
    then: (schema) => schema.required("Venue is required for offline events"),
    otherwise: (schema) => schema.notRequired(),
  }),
  eventYoutubeUrl: Yup.string().url("Please enter a valid URL").nullable().notRequired(),
  eventImagePath: Yup.mixed()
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
  eventStartDate: Yup.date().required("Event Start Date is required"),
  eventEndDate: Yup.date().required("Event End Date is required").min(
    Yup.ref("eventStartDate"),
    "End date cannot be before start date"
  ),
  eventStartTime: Yup.string().required("Event Start Time is required"),
  eventEndTime: Yup.string().required("Event End Time is required"),
});


const EditEvent = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [event, setEvent] = useState({});
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });

  const fetchEvent = useCallback(async () => {
    try {
      const response = await getRequest(`events/${id}`);
      setEvent(response?.data?.data || {});
    } catch (error) {
      console.error("Error fetching event: ", error);
    }
  }, [id]);

  const updateEvent = async (values, actions) => {
    // console.log(values)
    // return

    const formData = new FormData();
    formData.append("_method", "PUT"); // For Laravel PUT override
    formData.append("headingOne", values.headingOne);
    formData.append("headingTwo", values.headingTwo);
    formData.append("headingThree", values.headingThree);
    formData.append("description", values.description);
    formData.append("eventType", values.eventType);
    formData.append("isPastEvent", values.isPastEvent ? 1 : 0);
    if (values.eventType === 'online') {
      formData.append("zoomLink", values.zoomLink);
      formData.append("googleFormLink", "");
      formData.append("venue", "");
    } else if (values.eventType === 'offline') {
      formData.append("zoomLink", "");
      formData.append("googleFormLink", values.googleFormLink);
      formData.append("venue", values.venue);
    }
    formData.append("isActive", values.isActive ? 1 : 0);
    formData.append("eventYoutubeUrl", values.eventYoutubeUrl || "");
    if (values.eventImagePath instanceof File) {
      formData.append("eventImagePath", values.eventImagePath);
    }
    if (values.eventYoutubeImagePath instanceof File) {
      formData.append("eventYoutubeImagePath", values.eventYoutubeImagePath);
    }
    formData.append("eventStartDate", values.eventStartDate);
    formData.append("eventEndDate", values.eventEndDate);
    formData.append("eventStartTime", values.eventStartTime);
    formData.append("eventEndTime", values.eventEndTime);

    try {
      const response = await postRequest(`events/${id}`, formData);

      if (response.status === 200 || response.status === 201) {
        setAlertMessage({ message: "Event updated successfully!", type: "success" });
        resetAlertMessage("/events");
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to update event",
          type: "error",
        });
        resetAlertMessage();
      }
    } catch (error) {
      console.error("Error updating event:", error);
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
    fetchEvent();
  }, [fetchEvent]);


  return (
    <Box sx={{ p: 3 }}>
      <Formik
        enableReinitialize
        initialValues={{
          headingOne: event?.headingOne || "",
          headingTwo: event?.headingTwo || "",
          headingThree: event?.headingThree || "",
          description: event?.description || "",
          eventType: event?.eventType || "",
          isPastEvent: event?.isPastEvent == 1 ? true : false,
          venue: event?.venue || "",
          googleFormLink: event?.googleFormLink || "",
          zoomLink: event?.zoomLink || "",
          eventYoutubeUrl: event?.eventYoutubeUrl || "",
          eventImagePath: event?.eventImagePath || null,
          eventYoutubeImagePath: event?.eventYoutubeImagePath || null,
          eventStartDate: event?.eventStartDate || "",
          eventEndDate: event?.eventEndDate || "",
          eventStartTime: event?.eventStartTime || "",
          eventEndTime: event?.eventEndTime || "",
          isActive: typeof event?.isActive === 'boolean' ? event.isActive : event.isActive === 1 ? true : false,
        }}
        validationSchema={validationSchema}
        onSubmit={updateEvent}
      >
        {({ errors, touched, handleChange, handleBlur, values, setFieldValue, isSubmitting }) => {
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
            <Form id="edit-event-form">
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
                <Typography variant="h5" sx={{ fontWeight: 600, textDecoration: "underline" }}>
                  Edit Event
                </Typography>
                <AlertMessage message={alertMessage.message} type={alertMessage.type} />
                <Button
                  variant="contained"
                  disabled={isSubmitting}
                  startIcon={<SaveIcon />}
                  type="submit"
                  form="edit-event-form"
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

                  {/* Image Upload */}
                  <ImageUploadField
                    name="eventImagePath"
                    value={values.eventImagePath}
                    error={errors.eventImagePath}
                    existingImageUrl={
                      typeof values.imageUrl === "string" ? values.imageUrl : null
                    }
                    touched={touched.eventImagePath}
                    isMandatory={true}
                    onChange={(file) => setFieldValue("eventImagePath", file)}
                  />
                  <ImageUploadField
                    name="eventYoutubeImagePath"
                    value={values.eventYoutubeImagePath}
                    touched={touched.eventYoutubeImagePath}
                    label="Event Youtube Image"
                    isMandatory={false}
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
                      fullWidth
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
                      fullWidth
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
                      fullWidth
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
                      checked={values.isPastEvent}
                      error={touched.isPastEvent && Boolean(errors.isPastEvent)}
                      fullWidth
                      size="small"
                    />
                  </Box>

                  {/* Conditional Fields Based on Event Type */}
                  {(values.eventType === 'online') && (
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
                        fullWidth
                        size="small"
                        placeholder="Enter Zoom meeting link"
                      />
                    </Box>
                  )}

                  {(values.eventType === 'offline') && (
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
                          fullWidth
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
                          fullWidth
                          size="small"
                          placeholder="Enter venue address"
                        />
                      </Box>
                    </>
                  )}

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
                    <FormFieldLabel label="Youtube Url" />
                    <TextField
                      name="eventYoutubeUrl"
                      value={values.eventYoutubeUrl}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.eventYoutubeUrl && Boolean(errors.eventYoutubeUrl)}
                      helperText={touched.eventYoutubeUrl && errors.eventYoutubeUrl}
                      fullWidth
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
                        disabled={values.eventType == 'past'}
                        type="date"
                        value={values.eventStartDate}
                        onChange={handleStartDateChange}
                        onBlur={handleBlur}
                        error={touched.eventStartDate && Boolean(errors.eventStartDate)}
                        helperText={touched.eventStartDate && errors.eventStartDate}
                        fullWidth
                        size="small"
                        InputLabelProps={{ shrink: true }}
                      />
                      <TextField
                        name="eventStartTime"
                        disabled={values.eventType == 'past'}
                        type="time"
                        value={values.eventStartTime}
                        onChange={handleStartTimeChange}
                        onBlur={handleBlur}
                        error={touched.eventStartTime && Boolean(errors.eventStartTime)}
                        helperText={touched.eventStartTime && errors.eventStartTime}
                        fullWidth
                        size="small"
                        inputProps={{ step: 60 }}
                      />
                    </Box>
                  </Box>
                  {/* Event End Date & Time */}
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
                        disabled={values.eventType == 'past'}
                        type="date"
                        value={values.eventEndDate}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.eventEndDate && Boolean(errors.eventEndDate)}
                        helperText={touched.eventEndDate && errors.eventEndDate}
                        fullWidth
                        size="small"
                        InputLabelProps={{ shrink: true }}
                      />
                      <TextField
                        name="eventEndTime"
                        disabled={values.eventType == 'past'}
                        type="time"
                        value={values.eventEndTime}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.eventEndTime && Boolean(errors.eventEndTime)}
                        helperText={touched.eventEndTime && errors.eventEndTime}
                        fullWidth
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

export default EditEvent;
