import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  Alert,
} from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { getRequest, postRequest } from "../../utils/http";
import { ALERT_DEFULT } from "../../utils/constants";
import AlertMessage from "../../components/AlertMessage";
import FormFieldLabel from "../../components/formFieldLabel";
import AttachmentSection from "./AttachmentSection";
import { useDispatch, useSelector } from "react-redux";
import { fetchSectorsThunk } from "../../features/sectorsSlice";
import { fetchPackageThunk } from "../../features/packageSlice";
import { fetchSources, fetchStates } from "../../utils/commonData";
import AutocompleteField from "../../components/AutocompleteField";
import { isAction } from "@reduxjs/toolkit";
import AddSourceModal from "../../components/shared/AddSourceModal";
import { fetchSourcesThunk } from "../../features/sourcesSlice";

const MAX_ATTACHMENTS = 5;
const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

// Memoized form fields components
const StateField = React.memo(({ values, errors, touched, handleChange, handleBlur, statesList, stateLoading }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: {
        xs: "1fr",
        md: "2fr 10fr",
      },
      alignItems: "center",
      gap: 2
    }}
  >
    <FormFieldLabel label="Region" isMandatory />
    <AutocompleteField
      name="state"
      options={statesList?.map(state => ({ key: state?.value, value: state?.value?.charAt(0)?.toUpperCase() + state.value.slice(1) })) || []}
      value={values.state}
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
      alignItems: "center",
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
      options={sourcesList?.map(source => ({
        key: source?.sourceName?.trim()?.toUpperCase(),
        value: source?.sourceName?.trim()?.toUpperCase()
      })) || []}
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

// Validation schema for repository
const validationSchema = Yup.object({
  state: Yup.string().required("Region is required"),
  year: Yup.number().required("Year is required"),
  source: Yup.string().required("Source is required"),
  attachments: Yup.array()
    .of(
      Yup.object({
        documentName: Yup.string().trim().required("Document Name is required"),
        tags: Yup.string().trim().required("Tags are required"),
        subscriptionPlan_ID: Yup.string().trim().required("Subscription plan is required"),
        abstract: Yup.string().trim().required("Abstract is required"),
        referenceUrl: Yup.string().required("Reference is required"),
        file: Yup.mixed().test(
          "file-or-path",
          "File or attachment link is required",
          function (value) {
            const { documentPath } = this.parent;
            if (documentPath && documentPath != null) {
              return !!value || !!documentPath;
            }
            return !!value;
          }
        ),
        sector_IDs: Yup.array().of(Yup.string().trim())
          .min(1, "At least one sector is required")
          .required("At least one sector is required")
      })
    )
    .min(1, "Atlest one attachment is required")
    .max(5, "Maximum 5 attachments allowed"),
});


const EditRepository = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();
  const [repository, setRepository] = useState({});
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });
  const [fileErrors, setFileErrors] = useState("");

  const [statesList, setStatesList] = useState([])
  const [stateLoading, setStateLoading] = useState(false);
  // const [sourcesLoading, setSourcesLoading] = useState(false);
  // const [sourcesList, setSourcesList] = useState([])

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
          setStatesList(response?.map(i => ({ ...i, value: i.value?.toLowerCase() })) || []);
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


  const { sources, loading: sourcesLoading, error: sourcesError } = useSelector((state) => state.sourcesList);

  useEffect(() => {
    if (!sources || sources.length <= 0) {
      dispatch(fetchSourcesThunk());
    }
  }, [dispatch]);


  const { sectors, loading: sectorsLoading, error: sectorsError } = useSelector((state) => state.sectorsList);

  useEffect(() => {
    if (!sectors) {
      dispatch(fetchSectorsThunk());
    }
  }, [sectors, dispatch]);

  const { packages, loading: packagesLoading, error: packagesError } = useSelector((state) => state.packagesList);

  useEffect(() => {
    if (!packages) {
      dispatch(fetchPackageThunk());
    }
  }, [packages, dispatch]);

  // Memoize sectorsData and packagesData to prevent unnecessary re-renders
  const sectorsData = useMemo(() => ({
    sectors: sectors?.data,
    sectorsLoading,
    sectorsError,
  }), [sectors?.data, sectorsLoading, sectorsError]);

  // console.log('sector ids', packages.data.map(d => d.id))
  // console.log('get api sector ids', repository?.attachments[0].sector_IDs)

  const packagesData = useMemo(() => ({
    packages: packages?.data,
    packagesLoading,
    packagesError,
  }), [packages?.data, packagesLoading, packagesError]);

  // Fetch repository by id
  const fetchRepository = React.useCallback(async () => {
    try {
      const response = await getRequest(`get-repository-by-id/${id}`);
      const data = response?.data?.data || {};
      // Map documents to attachments, include documentPath for download link
      setRepository({
        ...data,
        state: data.state?.trim()?.toLowerCase() || "",
        source: data.source?.trim()?.toUpperCase() || "",
        attachments: Array.isArray(data?.documents)
          ? data.documents.map((doc) => ({
            documentName: doc.documentName || "",
            tags: doc.tags || "",
            abstract: doc.abstract || "",
            referenceUrl: doc.referenceUrl || "",
            subscriptionPlan_ID: doc.subscriptionPlan_ID?.$oid || null,
            documentPath: doc.documentPath || "",
            sector_IDs: doc.sector_ID?.map(i => i?.$oid) || null,
            peakDocument_ID: doc.peakDocument_ID || (doc.PeakDocument_ID || null),
          }))
          : [],
      });
    } catch {
      setAlertMessage({
        message: "Error fetching repository.",
        type: "error",
      });
    }
  }, [id]);

  // Update repository
  const updateRepository = async (values) => {
    try {
      const formData = new FormData();
      formData.append("id", id);
      formData.append("state", values.state.trim());
      formData.append("year", values.year);
      formData.append("source", values.source?.trim());
      // formData.append("abstract", values.abstract);
      values.attachments.forEach((att, idx) => {
        formData.append(`attachments[${idx}][documentName]`, att.documentName);
        formData.append(`attachments[${idx}][tags]`, att.tags);
        formData.append(`attachments[${idx}][subscriptionPlan_ID]`, att.subscriptionPlan_ID);
        formData.append(`attachments[${idx}][abstract]`, att.abstract);
        formData.append(`attachments[${idx}][referenceUrl]`, att.referenceUrl);
        att.sector_IDs.forEach((sectorId, sectorIdx) => {
          formData.append(`attachments[${idx}][sector_IDs][${sectorIdx}]`, sectorId);
        });
        let peakDocumentId = att.peakDocument_ID;
        if (peakDocumentId && typeof peakDocumentId === 'object' && peakDocumentId.$oid) {
          peakDocumentId = peakDocumentId.$oid;
        }
        formData.append(`attachments[${idx}][PeakDocument_ID]`, peakDocumentId || "");
        // Only send file if it's a new upload (no documentPath, but file present)
        if (att.file) {
          formData.append(`attachments[${idx}][file]`, att.file);
        }
        else {
          formData.append(`attachments[${idx}][documentPath]`, att.documentPath);
        }
        // Do NOT send documentPath for existing attachments
      });
      const response = await postRequest(`update-repository/${id}`, formData, true);
      if (response.status === 200) {
        setAlertMessage({
          message: "Repository updated successfully!",
          type: "success",
        });
        resetAlertMessage("/repositories");
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to update repository",
          type: "error",
        });
        resetAlertMessage();
      }
    } catch {
      setAlertMessage({
        message: "Error updating repository.",
        type: "error",
      });
    }
  };

  const resetAlertMessage = (redirect = null) => {
    setTimeout(() => {
      setAlertMessage({ ...ALERT_DEFULT });
      redirect && navigate(redirect);
    }, 3000);
  };

  // Handle file selection
  const handleFileChange = (event, arrayHelpers, attachments) => {
    setFileErrors("");
    const files = Array.from(event.target.files);
    if (attachments.length + files.length > MAX_ATTACHMENTS) {
      setFileErrors(`You can only upload up to ${MAX_ATTACHMENTS} files.`);
      return;
    }
    for (let file of files) {
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        setFileErrors("Only PDF, Excel, and Word files are allowed.");
        return;
      }
    }
    files.forEach((file) => {
      arrayHelpers.push({ documentName: file.name, tags: "", file });
    });
    event.target.value = null;
  };

  // Handle file selection for a specific row
  const handleSingleFileChange = (event, setFieldValue, idx) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setFileErrors("Only PDF, Excel, and Word files are allowed.");
      return;
    }
    setFieldValue(`attachments[${idx}].file`, file);
    setFieldValue(`attachments[${idx}].documentName`, file.name)
    setFileErrors("");
    event.target.value = null;
  };

  useEffect(() => {
    fetchRepository();
  }, [fetchRepository]);

  return (
    <Box sx={{ p: 3 }}>
      <Formik
        enableReinitialize
        initialValues={{
          state: repository?.state || "",
          year: repository?.year || "",
          source: repository?.source || "",
          attachments: Array.isArray(repository?.attachments) ? repository.attachments : [],
        }}
        validationSchema={validationSchema}
        validateOnBlur={false}
        onSubmit={updateRepository}
      >
        {({ errors, touched, handleChange, handleBlur, values, submitCount }) => {
          return (
            <Form id="edit-repository-form">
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
                  Edit Repository
                </Typography>
                <AlertMessage
                  message={alertMessage.message}
                  type={alertMessage.type}
                />
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  type="submit"
                  form="edit-repository-form"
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
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" },
                  gap: 3,
                  mt: 3,
                }}
              >
                <StateField
                  values={values}
                  errors={errors}
                  touched={touched}
                  handleChange={handleChange}
                  handleBlur={handleBlur}
                  statesList={statesList}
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
              {/* Attachments Section */}
              <AttachmentSection
                values={values}
                errors={errors}
                touched={touched}
                fileErrors={fileErrors}
                handleFileChange={handleFileChange}
                handleSingleFileChange={handleSingleFileChange}
                maxAttachments={MAX_ATTACHMENTS}
                showExistingLinks={true}
                sectors={sectorsData}
                packages={packagesData}
                submitCount={submitCount}
              />
            </Form>
          );
        }}
      </Formik>
    </Box>
  );
};

export default EditRepository;
