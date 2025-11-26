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
import { Formik, Form } from "formik";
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

const sourceKeyName = [
    { key: 'day_ahead', value: 'Day Ahead' },
    { key: 'green_day_ahead', value: 'Green Day Ahead' },
    { key: 'real_time_market', value: 'Real Time Market' }
]

// Validation schema
const validationSchema = Yup.object().shape({
    id: Yup.string().optional(),
    key_name: Yup.string()
        .oneOf(["day_ahead", "green_day_ahead", "real_time_market"], "Invalid key")
        .required("Key is required"),
    purchase_bid_mw: Yup.number()
        .transform((value, originalValue) => (originalValue === "" ? undefined : Number(originalValue)))
        .typeError("Only numbers are allowed")
        .required("Purchase BID value is required"),
    sell_bid_mw: Yup.number()
        .transform((value, originalValue) => (originalValue === "" ? undefined : Number(originalValue)))
        .typeError("Only numbers are allowed")
        .required("Sell BID value is required"),
    mcp_rsmwh: Yup.number()
        .transform((value, originalValue) => (originalValue === "" ? undefined : Number(originalValue)))
        .typeError("Only numbers are allowed")
        .required("MCP value is required"),
    time_block: Yup.string()
        .required("Time block is required"),
    date: Yup.string()
        .typeError("Invalid date format")
        .required("Date is required"),
});

const AddPowerDataIEX = () => {
    const params = useParams()
    const navigate = useNavigate();

    const dispatch = useDispatch()
    const [alertMessage, setAlertMessage] = useState({
        ...ALERT_DEFULT,
    });

    const handleSubmit = async (values, actions) => {
        try {
            const formData = new FormData();
            formData.append("key_name", values.key_name || 'vidyutpravah');
            formData.append("time_block", values.time_block);
            formData.append("date", values.date);
            formData.append("purchase_bid_mw", values.purchase_bid_mw);
            formData.append("sell_bid_mw", values.sell_bid_mw);
            formData.append("mcp_rsmwh", values.mcp_rsmwh);

            const response = await postRequest("create-ias-power-data", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            if (response.status === 200 || response.status === 201) {
                actions.resetForm()

                setAlertMessage({
                    message: "Power Data created successfully!",
                    type: "success",
                });

                resetAlertMessage(`/crawlrptr/power-sector-iex`);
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

    return (
        <Box sx={{ p: 3 }}>
            <Formik
                initialValues={{
                    key_name: "",
                    time_block: null,
                    date: null,
                    purchase_bid_mw: "",
                    sell_bid_mw: "",
                    mcp_rsmwh: ""
                }}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
            >
                {({ errors, touched, handleChange, handleBlur, values, field, onBlur, isSubmitting }) => {
                    return (
                        <Form id="add-banner-form" style={getFormDisabledStyle(isSubmitting)}>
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
                                    Add IEX Power Data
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
                                    form="add-banner-form"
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
                                    <FormFieldLabel label='Market Type' isMandatory />
                                    <AutocompleteField
                                        name="key_name"
                                        placeholder="Market Type"
                                        options={sourceKeyName}
                                        value={values.key_name || []}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        error={touched.key_name && Boolean(errors.key_name)}
                                        helperText={touched.key_name && errors.key_name}
                                    />
                                </Box>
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
                                            value={values.date ? dayjs(values.date, "DD-MM-YYYY") : null}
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
                                <Box sx={{
                                    display: "grid",
                                    gridTemplateColumns: {
                                        xs: "1fr",
                                        md: "2fr 10fr",
                                    },
                                    alignItems: "center",
                                    gap: 2
                                }}>
                                    <FormFieldLabel label="Purchase Bid MW" isMandatory />
                                    <TextField
                                        name="purchase_bid_mw"
                                        value={values.purchase_bid_mw}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        error={touched.purchase_bid_mw && Boolean(errors.purchase_bid_mw)}
                                        helperText={touched.purchase_bid_mw && errors.purchase_bid_mw}
                                        fullWidth
                                        size="small"
                                    />
                                </Box>
                                <Box sx={{
                                    display: "grid",
                                    gridTemplateColumns: {
                                        xs: "1fr",
                                        md: "2fr 10fr",
                                    },
                                    alignItems: "center",
                                    gap: 2
                                }}>
                                    <FormFieldLabel label="Sell Bid MW" isMandatory />
                                    <TextField
                                        name="sell_bid_mw"
                                        value={values.sell_bid_mw}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        error={touched.sell_bid_mw && Boolean(errors.sell_bid_mw)}
                                        helperText={touched.sell_bid_mw && errors.sell_bid_mw}
                                        fullWidth
                                        size="small"
                                    />
                                </Box>
                                <Box sx={{
                                    display: "grid",
                                    gridTemplateColumns: {
                                        xs: "1fr",
                                        md: "2fr 10fr",
                                    },
                                    alignItems: "center",
                                    gap: 2
                                }}>
                                    <FormFieldLabel label="MCP (RSMWH)" />
                                    <TextField
                                        name="mcp_rsmwh"
                                        value={values.mcp_rsmwh}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        error={touched.mcp_rsmwh && Boolean(errors.mcp_rsmwh)}
                                        helperText={touched.mcp_rsmwh && errors.mcp_rsmwh}
                                        fullWidth
                                        size="small"
                                    />
                                </Box>
                            </Box>
                        </Form>
                    )
                }
                }
            </Formik>
        </Box >
    );
};

export default AddPowerDataIEX;
