"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Box, Button, TextField, Autocomplete, Typography } from "@mui/material";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { getRequest, postRequest } from "../../utils/http";
import { useNavigate, useParams } from "react-router";
import { Save as SaveIcon } from "@mui/icons-material";
import { fetchInstalledCapacitySourcesThunk, selectInstalledCapacitySources } from "../../features/installedSourcesSlice";
import AlertMessage from "../../components/AlertMessage";
import FormFieldLabel from "../../components/formFieldLabel";
import { ALERT_DEFULT } from "../../utils/constants";

// ✅ Yup Validation Schema
const validationSchema = Yup.object({
    year: Yup.string()
        .required("Year is required")
        .matches(
            /^(\d{4}|\d{4}-\d{2})$/,
            "Year must be 'YYYY' or 'YYYY-YY' format (e.g. 2020, 2012-13)"
        ),
    source: Yup.string().required("Source is required"),
    installCapacity_MW: Yup.number()
        .typeError("Value must be a number")
        // .positive("Value must be positive")
        .required("Value is required"),
});

const EditInstalledCapacity = () => {
    const [alertMessage, setAlertMessage] = useState({
        message: "",
        type: "",
    });
    const [installedCapacity, setInstalledCapacity] = useState([]);
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const sources = useSelector(selectInstalledCapacitySources);

    useEffect(() => {
        if (!sources) {
            dispatch(fetchInstalledCapacitySourcesThunk());
        }
    }, [sources, dispatch]);
    const fetchInstalledCapacityById = useCallback(async () => {
        try {
            const res = await getRequest(`install-capacity/${id}`);
            setInstalledCapacity(res.data.data);
        } catch (error) {
            setAlertMessage({
                message: typeof error?.error === "string" ? error?.error : "Error fetching installed capacity.",
                type: "error",
            });
            resetAlertMessage(null, 'error')
        }
    }, [id]);
    useEffect(() => {
        fetchInstalledCapacityById();
    }, [fetchInstalledCapacityById]);

    const handleSubmit = async (values, { setSubmitting }) => {
        try {
            const payload = {
                ...values,
                installCapacity_MW: Number(values.installCapacity_MW),
            };

            const res = await postRequest(
                `install-capacity/${id}`,
                payload
            );

            setAlertMessage({
                message: res.data.message || "Instlled Capacity added successfully!",
                type: "success",
            });
            resetAlertMessage("/installed-capacity");
        } catch (error) {
            setAlertMessage({
                message: typeof error?.error === "string" ? error?.error : "Error adding installed capacity.",
                type: "error",
            });
            resetAlertMessage(null, 'error')
        } finally {
            setSubmitting(false);
        }
    };


    const resetAlertMessage = useCallback((redirect = null, type = 'success') => {
        setTimeout(() => {
            setAlertMessage({ ...ALERT_DEFULT, type: type });
            redirect && navigate(redirect);
        }, 3000);
    }, [navigate]);

    return (
        <Formik
            enableReinitialize
            initialValues={{
                year: installedCapacity?.year || "",
                source: installedCapacity?.source || "",
                installCapacity_MW: installedCapacity?.installCapacity_MW || "",
            }}
            validateOnBlur
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
        >
            {({
                values,
                errors,
                touched,
                handleChange,
                handleBlur,
                setFieldValue,
                isSubmitting,
            }) => (
                <Form
                    id="installed-capacity-form"
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
                            e.preventDefault();
                        }
                    }}
                >
                    {/* ✅ Top Header Section */}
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
                            Update Installed Capacity
                        </Typography>

                        <AlertMessage message={alertMessage.message} type={alertMessage.type} />

                        <Button
                            variant="contained"
                            startIcon={<SaveIcon />}
                            type="submit"
                            form="installed-capacity-form"
                            disabled={isSubmitting}
                            sx={{
                                background: "#16698A",
                                color: "#fff",
                                fontWeight: 700,
                                borderRadius: 2,
                                textTransform: "none",
                                px: 3,
                                py: 1,
                                "&:hover": { background: "#145a77" },
                            }}
                        >
                            {isSubmitting ? "Saving..." : "Save"}
                        </Button>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" },
                                gap: 3,
                                mt: 3,
                            }}
                        >
                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: {
                                        xs: "1fr",
                                        md: "2fr 10fr",
                                    },
                                    gap: 3,
                                    mt: 3,
                                }}
                            >
                                {/* Year */}
                                <FormFieldLabel label="Year" isMandatory />

                                <Field name="year">
                                    {({ field }) => (
                                        <TextField
                                            {...field}
                                            placeholder="eg: 2025 or 2024-25"
                                            fullWidth
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.year && Boolean(errors.year)}
                                            helperText={touched.year && errors.year}
                                            required
                                        />
                                    )}
                                </Field>
                            </Box>

                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: {
                                        xs: "1fr",
                                        md: "2fr 10fr",
                                    },
                                    gap: 3,
                                    mt: 3,
                                }}
                            >
                                {/* Year */}
                                <FormFieldLabel label="Source" isMandatory />


                                {/* Source */}
                                <Autocomplete
                                    options={sources?.map((src) => src?.sourceName || src?.name)}
                                    value={values.source}
                                    onChange={(e, val) => setFieldValue("source", val || "")}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            onBlur={handleBlur}
                                            error={touched.source && Boolean(errors.source)}
                                            helperText={touched.source && errors.source}
                                            required
                                        />
                                    )}
                                />
                            </Box>

                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: {
                                        xs: "1fr",
                                        md: "2fr 10fr",
                                    },
                                    gap: 3,
                                    mt: 3,
                                }}
                            >
                                {/* Year */}
                                <FormFieldLabel label="Installed Capacity Value (MW)" isMandatory />
                                {/* ✅ Value */}
                                <Field name="installCapacity_MW">
                                    {({ field }) => (
                                        <TextField
                                            {...field}
                                            type="number"
                                            fullWidth
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.value && Boolean(errors.value)}
                                            helperText={touched.value && errors.value}
                                            required
                                        />
                                    )}
                                </Field>
                            </Box>
                        </Box>
                    </Box>
                </Form>
            )}
        </Formik>
    );
};

export default EditInstalledCapacity;
