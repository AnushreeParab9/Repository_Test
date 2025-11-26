"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Box, Button, TextField, Autocomplete, Typography } from "@mui/material";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { getRequest, postRequest } from "../../utils/http";
import { useNavigate, useParams } from "react-router";
import { Save as SaveIcon } from "@mui/icons-material";
import AlertMessage from "../../components/AlertMessage";
import FormFieldLabel from "../../components/formFieldLabel";
import { ALERT_DEFULT } from "../../utils/constants";
import { fetchEfficiencyUtilityThunk } from "../../features/efficiencyUtilitySlice";
import { fetchATCRegionThunk } from "../../features/atcRegionSlice";
import { fetchatcStateThunk } from "../../features/atcStateSlice";
import { fetchATCUtilityThunk } from "../../features/atcUtilitySlice";

// ✅ Yup Validation Schema
const validationSchema = Yup.object({
    year: Yup.string()
        .required("Year is required")
        .matches(
            /^(\d{4}-\d{2})$/,
            "Year must be in'YYYY-YY' format (e.g. 2020, 2012-13)"
        ),
    region: Yup.string().required("Region is required"),
    state: Yup.string().required("State is required"),
    utility: Yup.string().required("Utility is required"),
    atc_losses: Yup.number()
        .typeError("Value must be a number")
        .required("Value is required"),
});
const EditDataATC = () => {
    const [alertMessage, setAlertMessage] = useState({
        message: "",
        type: "",
    });
    const [dataAcs, setDataAcs] = useState([]);
    const { id } = useParams();

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { regionList, loading: regionLoading, error: regionError } = useSelector((state) => state.atcRegionList)

    useEffect(() => {
        if (!regionList) {
            dispatch(fetchATCRegionThunk());
        }
    }, [regionList, dispatch]);
    const { stateList, loading: stateLoading, error: stateError } = useSelector((state) => state.atcStateList)

    useEffect(() => {
        if (!stateList) {
            dispatch(fetchatcStateThunk());
        }
    }, [stateList, dispatch]);


    const { utilityList, loading: utilityLoading, error: utilityError } = useSelector((state) => state.atcUtilityList)
    useEffect(() => {
        if (!utilityList) {
            dispatch(fetchATCUtilityThunk());
        }
    }, [utilityList, dispatch]);

    const fetchDataACSById = useCallback(async () => {
        try {
            const res = await getRequest(`atc/${id}`);
            setDataAcs(res.data.data);
        } catch (error) {
            setAlertMessage({
                message: typeof error?.error === "string" ? error?.error : "Error fetching data acs.",
                type: "error",
            });
            resetAlertMessage(null, 'error')
        }
    }, [id]);
    useEffect(() => {
        fetchDataACSById();
    }, [fetchDataACSById]);

    const handleSubmit = async (values, { setSubmitting }) => {
        try {
            const payload = {
                ...values,
                atc_losses: Number(values.atc_losses),
            };

            const res = await postRequest(
                `atc/${id}`,
                payload
            );

            setAlertMessage({
                message: res.data.message || "Data ATC Losses updated successfully!",
                type: "success",
            });
            resetAlertMessage("/distribution-atc");
        } catch (error) {
            setAlertMessage({
                message: typeof error?.error === "string" ? error?.error : "Error updating data atc losses.",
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
            initialValues={{
                year: dataAcs?.year || "",
                region: dataAcs?.region || "",
                state: dataAcs?.state || "",
                utility: dataAcs?.utility || "",
                atc_losses: dataAcs?.atc_losses || "",
            }}
            enableReinitialize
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
            }) => {
                return (
                    <Form
                        id="data-atc-form"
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
                                Update Data AT&C Losses
                            </Typography>

                            <AlertMessage message={alertMessage.message} type={alertMessage.type} />

                            {/* Save Button */}
                            <Button
                                variant="contained"
                                startIcon={<SaveIcon />}
                                type="submit"
                                form="data-atc-form"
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
                        </Box>
                        {/* Form Fields */}
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                                gap: 3,
                                mt: 3,
                            }}
                        >

                            {/* Region Form Field */}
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
                                <FormFieldLabel label="Region" isMandatory />


                                {/* Region DropDown */}
                                <Autocomplete
                                    size='small'
                                    options={regionList?.map((src) => src || src)}
                                    value={values.region}
                                    onChange={(e, val) => {
                                        setFieldValue("region", val || "")
                                        setFieldValue("state", "")
                                        setFieldValue("utility", "")
                                    }}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            placeholder="Select Region"
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            error={touched.region && Boolean(errors.region)}
                                            helperText={touched.region && errors.region}
                                        />
                                    )}
                                />
                            </Box>

                            {/* State Form Field */}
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
                                <FormFieldLabel label="State" isMandatory />


                                {/* State DropDown */}
                                <Autocomplete
                                    size='small'
                                    options={stateList?.filter(state => state.region === values?.region)?.map((state) => state?.state)}
                                    disabled={!values?.region}
                                    value={values.state}
                                    onChange={(e, val) => setFieldValue("state", val || "")}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            placeholder={!values?.state ? "Select Region First" : "Select State"}
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            error={touched.state && Boolean(errors.state)}
                                            helperText={touched.state && errors.state}
                                        />
                                    )}
                                />
                            </Box>

                            {/* Utility Form Field */}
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
                                <FormFieldLabel label="Utility" isMandatory />


                                {/* Utility DropDown */}
                                <Autocomplete
                                    size='small'
                                    options={utilityList?.filter(utility => utility.state === values?.state)?.map((utility) => utility?.utility)}
                                    disabled={!values?.state}
                                    value={values.utility}
                                    onChange={(e, val) => setFieldValue("utility", val || "")}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            placeholder={!values?.state ? "Select Region First" : "Select Utility"}
                                            onBlur={handleBlur}
                                            onChange={handleChange}
                                            error={touched.utility && Boolean(errors.utility)}
                                            helperText={touched.utility && errors.utility}
                                        />
                                    )}
                                />
                            </Box>


                            {/* Year */}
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
                                <FormFieldLabel label="Year" isMandatory />

                                <Field name="year">
                                    {({ field }) => (
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'start', }}>
                                            <TextField
                                                size='small'
                                                {...field}
                                                placeholder="eg: 2024-25"
                                                fullWidth
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                error={touched.year && Boolean(errors.year)}
                                                helperText={touched.year && errors.year}
                                            />
                                            <Typography variant="caption">Format: YYYY-YY &#40;eg&#58; 2025-26&#41;</Typography>
                                        </Box>
                                    )}
                                </Field>

                            </Box>

                            {/* Value Field */}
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
                                <FormFieldLabel label="Value" isMandatory />
                                {/* ✅ Value */}
                                <Field name="atc_losses">
                                    {({ field }) => (
                                        <TextField
                                            size='small'
                                            {...field}
                                            type="number"
                                            fullWidth
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.atc_losses && Boolean(errors.atc_losses)}
                                            helperText={touched.atc_losses && errors.atc_losses}
                                        />
                                    )}
                                </Field>
                            </Box>
                        </Box>
                        {/* </Box> */}
                    </Form>
                )
            }}
        </Formik >
    );
};

export default EditDataATC;
