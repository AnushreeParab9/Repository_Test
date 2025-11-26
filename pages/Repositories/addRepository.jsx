
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
  Box,
  Grid,
  Typography,
  Button,
  TextField,
  Paper,
  IconButton,
  Stack,
  Autocomplete
} from "@mui/material";
import { Save as SaveIcon, Delete as DeleteIcon, } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { postRequest } from "../../utils/http";
import { ALERT_DEFULT, API_BASE_URL } from "../../utils/constants";
import AlertMessage from "../../components/AlertMessage";
import FormFieldLabel from "../../components/formFieldLabel";
import AttachmentSection from "./AttachmentSection";
import AutocompleteField from "../../components/AutocompleteField";
import { fetchStates, fetchSources } from "../../utils/commonData";
import { useDispatch, useSelector } from "react-redux";
import { fetchSectorsThunk } from "../../features/sectorsSlice";
import { fetchPackageThunk } from "../../features/packageSlice";
import { fetchSourcesThunk, selectSources } from "../../features/sourcesSlice";
import AddSourceModal from "../../components/shared/AddSourceModal";

// Validation schema for repository
const validationSchema = Yup.object({
  state: Yup.string().trim().required("Region is required"),
  year: Yup.number().required("Year is required"),
  source: Yup.string().trim().required("Source is required"),
  attachments: Yup.array()
    .of(
      Yup.object({
        documentName: Yup.string().trim().required("Document Name is required"),
        tags: Yup.string().trim().required("Tags are required"),
        subscriptionPlan_ID: Yup.string().trim().required("Subscription plan is required"),
        abstract: Yup.string().trim().required("Abstract is required"),
        file: Yup.mixed().required("File is required"),
        referenceUrl: Yup.string().required("Reference is required"),
        sector_IDs: Yup.array().of(Yup.string().trim()).min(1, "At least one sector is required").required("At least one sector is required")
      })
    )
    .min(1, "At least one attachment is required")
    .max(5, "Maximum 5 attachments allowed"),
});

// Memoized form fields components
export const StateField = React.memo(({ valueKey, placeholder, label, values, errors, touched, handleChange, handleBlur, statesList, stateLoading }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: {
        xs: "1fr",
        md: "2fr 10fr",
      },
      alignItems: "flex-start",
      gap: 2
    }}
  >
    <FormFieldLabel label={label || 'State'} isMandatory />
    <AutocompleteField
      name="state"
      placeholder={placeholder}
      options={statesList?.map(state => ({ key: state?.value, value: state?.value })) || []}
      value={valueKey ?? values.state}
      onChange={handleChange}
      loading={stateLoading}
      onBlur={handleBlur}
      error={touched.state && Boolean(errors.state)}
      helperText={touched.state && errors.state}
    />
  </Box>
));

const YearField = React.memo(({ values, errors, touched, handleChange, handleBlur }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: {
        xs: "1fr",
        md: "2fr 10fr",
      },
      alignItems: "flex-start",
      gap: 2
    }}
  >
    <FormFieldLabel label="Year" isMandatory />
    <TextField
      name="year"
      type="number"
      value={values.year}
      onChange={handleChange}
      onBlur={handleBlur}
      error={touched.year && Boolean(errors.year)}
      helperText={touched.year && errors.year}
      fullWidth
      size="small"
    />
  </Box>
));

const SourceField = React.memo(({ values, errors, touched, handleChange, handleBlur, sourcesList, sourcesLoading }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: {
        xs: "1fr",
        md: "2fr 9fr 1fr",
      },
      alignItems: "flex-start",
      gap: 2
    }}
  >
    <FormFieldLabel label="Source" isMandatory />
    <AutocompleteField
      name="source"
      options={sourcesList?.map(source => ({ key: source?.sourceName?.trim()?.toUpperCase(), value: source?.sourceName?.trim()?.toUpperCase() })) || []}
      value={values.source}
      onChange={handleChange}
      onBlur={handleBlur}
      loading={sourcesLoading}
      error={touched.source && Boolean(errors.source)}
      helperText={touched.source && errors.source}
    />
    <AddSourceModal />
  </Box>
));

const AddRepository = () => {
  const navigate = useNavigate();
  const [alertMessage, setAlertMessage] = React.useState({ ...ALERT_DEFULT });
  const [fileErrors, setFileErrors] = React.useState("");
  const [statesList, setStatesList] = useState([])
  const [stateLoading, setStateLoading] = useState(false);

  // Fetch States
  useEffect(() => {
    let isMounted = true;

    const fetchStatesData = async () => {
      setStateLoading(true);
      try {
        const response = await fetchStates('101');
        if (!response) {
          throw new Error("Failed to fetch states");
        }
        if (isMounted) {
          setStatesList(response || []);
        }
      } catch (error) {
        console.error("Error fetching states:", error);
        if (isMounted) {
          setAlertMessage({
            message: "Failed to fetch states. Please try again later.",
            type: "error",
          });
        }
      }
      finally {
        setStateLoading(false);
      }
    };

    fetchStatesData();
    return () => { isMounted = false; };
  }, []);

  const dispatch = useDispatch();

  const { sectors, loading: sectorsLoading, error: sectorsError } = useSelector((state) => state.sectorsList);

  useEffect(() => {
    if (!sectors) {
      dispatch(fetchSectorsThunk());
    }
  }, [sectors, dispatch]);

  const { sources, loading: sourcesLoading, error: sourcesError } = useSelector((state) => state.sourcesList);

  useEffect(() => {
    if (!sources || sources.length <= 0) {
      dispatch(fetchSourcesThunk());
    }
  }, [dispatch]);

  const { packages, loading: packagesLoading, error: packagesError } = useSelector((state) => state.packagesList);

  useEffect(() => {
    if (!packages) {
      dispatch(fetchPackageThunk());
    }
  }, [packages, dispatch]);

  const resetAlertMessage = useCallback((redirect = null) => {
    setTimeout(() => {
      setAlertMessage({ ...ALERT_DEFULT });
      redirect && navigate(redirect);
    }, 3000);
  }, [navigate]);

  // Add repository
  const addRepository = useCallback(async (values, { setSubmitting }) => {
    try {
      const formData = new FormData();
      formData.append("state", values.state);
      formData.append("year", values.year);
      formData.append("source", values.source);

      values.attachments.forEach((att, idx) => {
        formData.append(`attachments[${idx}][documentName]`, att.documentName);
        formData.append(`attachments[${idx}][tags]`, att.tags);
        formData.append(`attachments[${idx}][file]`, att.file);
        formData.append(`attachments[${idx}][abstract]`, att.abstract);
        formData.append(`attachments[${idx}][referenceUrl]`, att.referenceUrl);
        formData.append(`attachments[${idx}][subscriptionPlan_ID]`, att.subscriptionPlan_ID);
        att.sector_IDs.forEach((sectorId, sectorIdx) => {
          formData.append(`attachments[${idx}][sector_IDs][${sectorIdx}]`, sectorId);
        });
      });

      const response = await postRequest("create-repository", formData, true);
      if (response.status === 200 || response.status === 201) {
        setAlertMessage({
          message: "Repository added successfully!",
          type: "success",
        });
        resetAlertMessage("/repositories");
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to add repository",
          type: "error",
        });
        resetAlertMessage();
      }
    } catch (error) {
      setAlertMessage({
        message: "Error adding repository.",
        type: "error",
      });
      resetAlertMessage();
    } finally {
      setSubmitting(false);
    }
  }, [resetAlertMessage]);

  // Handle file selection
  const handleFileChange = useCallback((event, arrayHelpers, attachments) => {
    setFileErrors("");
    const files = Array.from(event.target.files);
    if (attachments.length + files.length > 5) {
      setFileErrors("You can only upload up to 5 files.");
      return;
    }
    files.forEach((file) => {
      arrayHelpers.push({
        documentName: file.name,
        tags: "",
        file,
        abstract: "",
        referenceUrl: "",
        subscriptionPlan_ID: "",
        sector_IDs: null
      });
    });
    event.target.value = null;
  }, []);

  const handleSingleFileChange = useCallback((event, setFieldValue, idx) => {
    const file = event.target.files[0];
    if (!file) return;
    setFieldValue(`attachments[${idx}].file`, file);
    setFieldValue(`attachments[${idx}].documentName`, file.name);
    setFileErrors("");
    event.target.value = null;
  }, []);

  const initialValues = useMemo(() => ({
    state: "",
    year: "",
    source: "",
    abstract: "",
    referenceUrl: "",
    attachments: [],
  }), []);

  // Memoize sectorsData and packagesData to prevent unnecessary re-renders
  const sectorsData = useMemo(() => ({
    sectors: sectors?.data || [],
    sectorsLoading,
    sectorsError,
  }), [sectors?.data, sectorsLoading, sectorsError]);

  const packagesData = useMemo(() => ({
    packages: packages?.data || [],
    packagesLoading,
    packagesError,
  }), [packages?.data, packagesLoading, packagesError]);
  return (
    <Box sx={{ p: 3 }}>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={addRepository}
      >
        {({ errors, touched, handleChange, handleBlur, values, isSubmitting, submitCount }) => {

          return (
            <Form id="add-repository-form" onKeyDown={(e) => {
              if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
                e.preventDefault();
              }
            }}>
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
                  Add Repository
                </Typography>
                <AlertMessage
                  message={alertMessage.message}
                  type={alertMessage.type}
                />
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  type="submit"
                  form="add-repository-form"
                  disabled={isSubmitting}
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
                  {isSubmitting ? "Saving..." : "Save"}
                </Button>
              </Box>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" },
                  gap: 3,
                  mt: 3,
                }}
              >
                <StateField
                  label={'Region'}
                  values={values}
                  errors={errors}
                  touched={touched}
                  handleChange={handleChange}
                  handleBlur={handleBlur}
                  statesList={statesList || []}
                  stateLoading={stateLoading}
                />
                <YearField
                  values={values}
                  errors={errors}
                  touched={touched}
                  handleChange={handleChange}
                  handleBlur={handleBlur}
                />
                <SourceField
                  values={values}
                  errors={errors}
                  touched={touched}
                  handleChange={handleChange}
                  handleBlur={handleBlur}
                  sourcesList={sources?.filter(src => src?.isActive == "Active" || src?.isActive == 1)?.filter((src, index, self) =>
                    index === self.findIndex(s => s.sourceName?.toUpperCase() === src.sourceName?.toUpperCase()) // unique by sourceName
                  ) || []}
                  sourcesLoading={sourcesLoading}
                />
              </Box>

              <AttachmentSection
                values={values}
                errors={errors}
                touched={touched}
                fileErrors={fileErrors}
                handleFileChange={handleFileChange}
                handleSingleFileChange={handleSingleFileChange}
                maxAttachments={5}
                sectors={sectorsData}
                packages={packagesData}
                submitCount={submitCount}
              />
            </Form>
          )
        }}
      </Formik>
    </Box>
  );
};

export default AddRepository;