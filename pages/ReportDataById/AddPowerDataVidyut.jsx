import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
    Box,
    Typography,
    Button,
    TextField,
    MenuItem
} from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form, useFormik } from "formik";
import * as Yup from "yup";
import Switch from '@mui/material/Switch';

import { ALERT_DEFULT } from "../../utils/constants";
import AlertMessage from "../../components/AlertMessage";
import { postRequest } from "../../utils/http";
import FormFieldLabel from "../../components/formFieldLabel";
import { MAX_IMAGE_SIZE_BYTES } from '../../utils/imageConstants';
import { getFormDisabledStyle } from "../../utils/common";
import { useDispatch, useSelector } from "react-redux";
import { fetchStatesWithDiscomThunk } from "../../features/stateSlice"
import { StateField } from "../Repositories/addRepository";
import { generateTimeBlocks } from "../../utils/commonData";
import AutocompleteField from "../../components/AutocompleteField";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import dayjs from 'dayjs';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

const sourceKeyName = [{ key: 'vidyutpravah', value: 'Vidyutpravah' }, { key: 'delhi', value: 'Delhi' }, { key: 'karnataka', value: 'Karnataka' }]

// Validation schema
const validationSchema = Yup.object().shape({
    key_name: Yup.string().required('Key is required'),
    id: Yup.string().optional(),
    state: Yup.string()
        .required("State is required"),
    sourceurl: Yup.string()
        .url("Please enter a valid URL (e.g. https://example.com)")
        .required("Source URL is required"),
    time_block: Yup.string()
        .required("Time block is required"),
    date: Yup.string()
        .typeError("Invalid date format")
        .required("Date is required"),
    current_demand_met: Yup.string()
        .required("Current demand is required"),
    yesterday_demand_met: Yup.string().optional()
    // .required("Yesterday demand is required"),
});

const AddPowerDataVidyut = () => {
    const params = useParams()
    const navigate = useNavigate();

    const dispatch = useDispatch()
    const [alertMessage, setAlertMessage] = useState({
        ...ALERT_DEFULT,
    });


    const { statesList, loading: stateLoading, error: stateError } = useSelector((state) => state.stateList)

    useEffect(() => {
        if (!statesList) {
            dispatch(fetchStatesWithDiscomThunk('101')).unwrap()
        }
    }, [])

    const handleFormSubmit = async (values, actions) => {
        try {
            const formData = new FormData();

            const stateValue = values.state?.toLowerCase()?.trim();
            let formattedState = stateValue;

            // Check if the value starts with one of the discom states
            if (/^(delhi|maharashtra|karnataka)\s*-\s*/i?.test(values.state)) {
                // Extract only the discom name part (after '-')
                formattedState = stateValue.split("-")[1]?.trim()?.split(" ")?.filter((word) => word !== "mysore")?.join("")?.toUpperCase();
            } else {
                // Apply your original transformations (lowercase, remove spaces)
                formattedState = stateValue?.split(" ")?.join("");
            }

            formData.append("key_name", values.key_name || 'vidyutpravah');
            formData.append("state", formattedState || "");
            formData.append("sourceurl", values.sourceurl);
            formData.append("time_block", values.time_block);
            formData.append("date", values.date);
            formData.append("current_demand_met", values.current_demand_met);
            formData.append("yesterday_demand_met", values.yesterday_demand_met);

            const response = await postRequest("create-power-data", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            if (response.status === 200 || response.status === 201) {
                actions.resetForm()

                setAlertMessage({
                    message: "Power Data created successfully!",
                    type: "success",
                });

                resetAlertMessage(`/crawlrptr/power-sector-vidyut`);
            } else {
                setAlertMessage({
                    message: response?.data?.data?.message || "Failed to create banner",
                    type: "error",
                });

                resetAlertMessage();
            }
        } catch (error) {
            setAlertMessage({
                message: error?.error || 'Error in creating power data',
                type: 'error'
            })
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

    const timeBlocks = generateTimeBlocks()

    const formik = useFormik({
        initialValues: {
            key_name: "vidyutpravah",
            state: "",
            sourceurl: "",
            time_block: null,
            date: dayjs()?.format("DD-MM-YYYY"),
            current_demand_met: "",
            yesterday_demand_met: "",
        },
        validationSchema: validationSchema,
        onSubmit: handleFormSubmit
    })
    const { errors, touched, handleChange, handleBlur, values, isSubmitting, handleSubmit } = formik

    const isNotDiscom = values?.key_name != "vidyutpravah"

    const isDelhiDiscom = (value) => {
        return value &&
            /(delhi\s*-\s*)/i.test(value)
    };

    const isKarnatakaDiscom = (value) => {
        return value &&
            /(karnataka\s*-\s*)/i.test(value)
    };

    const statesListFiltered = (statesList || [])?.filter(s => {
        const val = s.value || '';

        if (values?.key_name === "karnataka") return isKarnatakaDiscom(val);
        if (values?.key_name === "delhi") return isDelhiDiscom(val);
        return !(isKarnatakaDiscom(val) || isDelhiDiscom(val));
    });


    return (
        <Box sx={{ p: 3 }}>
            {/* <Form  > */}
            <form autoComplete="off"
                onSubmit={handleSubmit}
                style={getFormDisabledStyle(isSubmitting)}
            >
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
                        Add Power Data
                    </Typography>
                    <AlertMessage
                        message={alertMessage.message}
                        type={alertMessage.type}
                    />
                    <Button
                        variant="contained"
                        // disableElevation
                        disabled={isSubmitting}
                        startIcon={<SaveIcon />}
                        type="submit"
                        // form="add-banner-form"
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
                        {isSubmitting ? "Saving" : "Save"}
                    </Button>
                </Box>
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                        gap: 4,
                        mt: 3,
                    }}
                >

                    {/* Source URL */}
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
                        <FormFieldLabel label='Source of URL' isMandatory />
                        <AutocompleteField
                            name="key_name"
                            placeholder="Source of URL"
                            options={sourceKeyName}
                            value={values.key_name || []}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={touched.key_name && Boolean(errors.key_name)}
                            helperText={touched.key_name && errors.key_name}
                        />
                    </Box>

                    {/* State DropDown */}
                    <StateField
                        values={values}
                        placeholder="Select State"
                        errors={errors}
                        touched={touched}
                        handleChange={handleChange}
                        handleBlur={handleBlur}
                        statesList={statesListFiltered}
                        stateLoading={stateLoading}
                    />

                    {/* Source URL */}
                    <Box sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            md: "2fr 10fr",
                        },
                        alignItems: "center",
                        gap: 2
                    }}>
                        <FormFieldLabel label="Source Url" isMandatory />
                        <TextField
                            name="sourceurl"
                            placeholder="URL"
                            value={values.sourceurl}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={touched.sourceurl && Boolean(errors.sourceurl)}
                            helperText={touched.sourceurl && errors.sourceurl}
                            fullWidth
                            size="small"
                        />
                    </Box>

                    {/* Time Block */}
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
                        <FormFieldLabel label="Time Block" isMandatory />
                        <AutocompleteField
                            name="time_block"
                            placeholder="Select time block"
                            options={timeBlocks || []}
                            value={values.time_block}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            getOptionLabel={(option) => option.value || ""}
                            error={touched.time_block && Boolean(errors.time_block)}
                            helperText={touched.time_block && errors.time_block}
                        />
                    </Box>

                    {/* Date */}
                    <Box sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            md: "2fr 10fr",
                        },
                        alignItems: "center",
                        gap: 2
                    }}>
                        <FormFieldLabel label="Date" isMandatory />
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                format="DD/MM/YYYY"
                                value={values.date ? dayjs(values.date, "DD-MM-YYYY") : dayjs()}
                                onChange={(newValue) => {
                                    const formatted = newValue ? dayjs(newValue).format("DD-MM-YYYY") : "";
                                    handleChange({
                                        target: { name: "date", value: formatted },
                                    });
                                }}
                                slotProps={{
                                    textField: {
                                        fullWidth: true,
                                        error:
                                            touched.date &&
                                            Boolean(errors.date),
                                        helperText:
                                            touched.date &&
                                            errors.date,
                                    },
                                }}
                            />
                        </LocalizationProvider>
                    </Box>

                    {/* Current Demand Met */}
                    <Box sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            md: "2fr 10fr",
                        },
                        alignItems: "center",
                        gap: 2
                    }}>
                        <FormFieldLabel label="Current Demand Met" isMandatory />
                        <TextField
                            name="current_demand_met"
                            placeholder="Enter current demand met"
                            value={values.current_demand_met}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={touched.current_demand_met && Boolean(errors.current_demand_met)}
                            helperText={touched.current_demand_met && errors.current_demand_met}
                            fullWidth
                            size="small"
                        />
                    </Box>
                    {!isNotDiscom && <Box sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            md: "2fr 10fr",
                        },
                        alignItems: "center",
                        gap: 2
                    }}>
                        <FormFieldLabel label="Yesterday Demand Met" />
                        <TextField
                            name="yesterday_demand_met"
                            placeholder="Enter yesterday demand met"
                            value={values.yesterday_demand_met}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={touched.yesterday_demand_met && Boolean(errors.yesterday_demand_met)}
                            helperText={touched.yesterday_demand_met && errors.yesterday_demand_met}
                            fullWidth
                            size="small"
                        />
                    </Box>
                    }
                </Box>
            </form>
            {/* </Form> */}
        </Box >
    );
};

export default AddPowerDataVidyut;
