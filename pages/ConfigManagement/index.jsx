import React, { useEffect, useState, useRef } from "react";
import {
    Box,
    Typography,
    Button,
    TextField,
    Checkbox,
} from "@mui/material";
import { Save as SaveIcon } from "@mui/icons-material";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import ImageUploadField from "../../components/ImageUploadField";
import { MAX_IMAGE_SIZE_BYTES } from "../../utils/imageConstants";

import { useNavigate } from "react-router";
import { getRequest, postRequest } from "../../utils/http";
import { ALERT_DEFULT } from "../../utils/constants";
import AlertMessage from "../../components/AlertMessage";


import CompJoditEditor from "../../components/JoditEditor/CompJodit"

// social media links
import {
    Facebook as FacebookIcon,
    Instagram as InstagramIcon,
    LinkedIn as LinkedInicon,
    Twitter as TwitterIcon,
    YouTube as YouTubeIcon,
    WhatsApp as WhatsappIcon
} from "@mui/icons-material";
import { usePagePermission } from "../../hooks/usePermissions"

const validationSchema = Yup.object({
    email: Yup.string()
        .email("Invalid email format")
        .required("Email is required"),

    contactNo: Yup.string()
        .required("Contact number is required"),

    mobileNo: Yup.string()
        .nullable()
        .notRequired()
        .matches(/^[0-9]{10}$/, 'Mobile number must be exactly 10 digits. Only numbers are allowed.'),

    address: Yup.string().required("Address is required"),

    termandCondition: Yup.string().required("Terms and Conditions is required"),
    privacyPolicy: Yup.string().required("Privacy Policy is required"),

    // Links (optional but if present must be valid URLs)
    facebookLink: Yup.string().nullable().notRequired().url("Invalid URL for Facebook"),
    instaLink: Yup.string().nullable().notRequired().url("Invalid URL for Instagram"),
    linkedinLink: Yup.string().nullable().notRequired().url("Invalid URL for LinkedIn"),
    twitterLink: Yup.string().nullable().notRequired().url("Invalid URL for Twitter"),
    youtubeLink: Yup.string().nullable().notRequired().url("Invalid URL for YouTube"),

    // WhatsApp number (optional) - allow between 7 and 15 digits (international)
    whatsappNumber: Yup.string()
        .nullable()
        .notRequired()
        .matches(/^[0-9]{7,15}$/, "WhatsApp number must be 7 to 15 digits."),

    facebookShare: Yup.string(),
    // instaShare: Yup.string(),
    linkedinShare: Yup.string(),
    twitterShare: Yup.string(),
    whatsappShare: Yup.string(),

    // Image field (keeps your tests, allows string path or File)
    climakoshAnalyticsImage: Yup.mixed()
        .required("Image file is required")
        .test(
            "fileType",
            "Only jpeg, png, jpg, gif, svg files are allowed",
            (value) => {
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
            `File size must be less than or equal to ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)
            }MB`,
            (value) => {
                if (!value || typeof value === "string") return true;
                return value.size <= MAX_IMAGE_SIZE_BYTES;
            }
        ),

    // searchType - restrict to expected values (adjust the array if you have different types)
    searchType: Yup.string(),
});


const ConfigMgmt = () => {

    const editorRef = useRef(null);

    const navigate = useNavigate();
    const MySwal = withReactContent(Swal);

    const permissions = usePagePermission();

    const [formData, setFormData] = useState('');

    const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });
    const [isSubmitting, setIsSubmitting] = useState(false); // State to track submission status

    // Validation schema

    useEffect(() => {
        fetchConfigformData();
    }, []);

    const fetchConfigformData = async () => {
        try {
            const response = await getRequest('fetch-content-configuration');
            setFormData(response?.data?.data[0] || "");
        } catch (error) {
            console.error("Error fetching users: ", error);
        }
    };

    const handleSubmit = async (values, actions) => {
        setIsSubmitting(true);

        const formDataToSend = new FormData();
        formDataToSend.append(
            "climakoshAnalyticsImage_path",
            formData.climakoshAnalyticsImagePath
        );

        for (const key in values) {
            if (key === "climakoshAnalyticsImage") {
                // Only append if it's a File
                if (values[key] instanceof File) {
                    formDataToSend.append(key, values[key]);
                }

                continue; // skip non-file values
            }

            // Append all other fields
            formDataToSend.append(key, values[key]);
        }

        try {
            const response = await postRequest(
                'update-content-configuration',
                formDataToSend,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (response.status === 200) {
                setAlertMessage({
                    message: "Updated successfully!",
                    type: "success",
                });
            } else {
                setAlertMessage({
                    message: response?.data?.message || "Failed to update data",
                    type: "error",
                });
            }
            await fetchConfigformData()
            actions.resetForm();
        } catch (error) {
            // console.error("Error saving banner:", error);
            setAlertMessage({
                message: error?.error || 'Error in updating configuration',
                type: 'error'
            })
        }
        finally {
            setIsSubmitting(false)
            actions.setSubmitting(false)
        }
    };


    const resetAlertMessage = (redirect = null) => {
        setTimeout(() => {
            setAlertMessage({ ...ALERT_DEFULT });
            redirect && navigate(redirect);
        }, 3000);
    };

    const [values, setEditorContent] = useState('');
    const handleEditorChange = (newValue) => {
        console.log("hec newValue", newValue);
        setEditorContent(newValue); // Sync back from editor
    };

    return (
        <Box sx={{ p: 0 }}>
            <Formik
                enableReinitialize
                initialValues={{
                    email: formData.email || "",
                    contactNo: formData.contactNo || "",
                    mobileNo: formData.mobileNo || "",
                    address: formData.address || "",
                    termandCondition: formData.termandCondition || "",
                    privacyPolicy: formData.privacyPolicy || "",
                    facebookLink: formData.facebookLink || "",
                    instaLink: formData.instaLink || "",
                    linkedinLink: formData.linkedinLink || "",
                    twitterLink: formData.twitterLink || "",
                    youtubeLink: formData.youtubeLink || "",
                    whatsappNumber: formData.whatsappNumber || "",
                    facebookShare: formData.facebookShare == false ? '0' : '1',
                    // instaShare: formData.instaShare == false ? '0' : '1',
                    linkedinShare: formData.linkedinShare == false ? '0' : '1',
                    twitterShare: formData.twitterShare == false ? '0' : '1',
                    whatsappShare: formData.whatsappShare == false ? '0' : '1',
                    climakoshAnalyticsImage: formData.climakoshAnalyticsImagePath || null,
                    searchType: formData.searchType || "vector"
                }}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}>
                {({
                    errors,
                    touched,
                    handleChange,
                    handleBlur,
                    values,
                    setFieldValue,
                    isSubmitting
                }) => {
                    return (
                        <Form id="configForm">
                            <Box sx={{
                                // opacity: permissions?.add === 1 ? 1 : 0.6,
                                pointerEvents: permissions?.add === 1 ? 'auto' : 'none',
                                cursor: permissions?.add === 1 ? 'pointer' : 'not-allowed'
                            }}>
                                {/* heading & btn */}
                                <Box
                                    component='form'
                                    sx={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        mb: 5,
                                        flexWrap: "wrap",
                                        gap: 2,
                                    }}
                                >
                                    <Typography
                                        variant="h5"
                                        sx={{ fontWeight: 600, textDecoration: "underline" }}
                                    >
                                        Configuration Management
                                    </Typography>
                                    <AlertMessage
                                        message={alertMessage.message}
                                        type={alertMessage.type}
                                    />
                                    {permissions?.add === 1 &&
                                        < Button
                                            variant="contained"
                                            disableElevation
                                            disabled={isSubmitting}
                                            startIcon={<SaveIcon />}
                                            type="submit"
                                            form="configForm"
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
                                        </Button>}
                                </Box>
                                {/* heading & btn */}

                                {/* top form */}
                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: { xs: "1fr", md: "1fr 2fr" },
                                        gap: 4,
                                        mt: 3,
                                    }}
                                >

                                    {/* LHS image box */}
                                    <Box
                                        sx={{
                                            display: "grid",
                                            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                                            gap: 4,
                                            mt: 2,
                                            mb: 3,
                                        }}
                                    >
                                        {/* Image Upload with label */}
                                        <Box sx={{ display: "flex", flexDirection: "column", height: '100%' }}>
                                            <ImageUploadField
                                                name="climakoshAnalyticsImage"
                                                value={values.climakoshAnalyticsImage}
                                                error={errors.climakoshAnalyticsImage}
                                                touched={touched.climakoshAnalyticsImage}
                                                isMandatory={true}
                                                label="Climakosh Analytics Image"
                                                onChange={(file) => setFieldValue("climakoshAnalyticsImage", file)}
                                            />

                                            {/* Note at the bottom */}
                                            <Typography
                                                sx={{ mt: "auto", fontSize: 12, color: "gray" }}
                                            // sx={{ mt: "auto", fontSize: 12, color: "gray" }}
                                            >
                                                Note: Allow only jpeg, jpg, png.
                                            </Typography>
                                        </Box>
                                        {/* Image Upload with label */}
                                    </Box>

                                    <Box
                                        sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 3 }}
                                    >
                                        {/* E-mail */}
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
                                                    fontWeight: 600,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                E-mail: <span style={{ color: "red" }}>*</span>
                                            </Typography>
                                            <TextField
                                                name="email"
                                                placeholder="Enter e-mail"
                                                value={values.email}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                error={touched.email && Boolean(errors.email)}
                                                helperText={touched.email && errors.email}
                                                fullWidth
                                                size="small"
                                                sx={{ minWidth: { xs: "100%", md: "300px" } }}
                                            />
                                        </Box>
                                        {/* E-mail */}

                                        {/* Contact No */}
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
                                                    fontWeight: 600,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                Contact No.: <span style={{ color: "red" }}>*</span>
                                            </Typography>
                                            <TextField
                                                name="contactNo"
                                                placeholder="Enter Contact Number"
                                                type="tel"
                                                value={values.contactNo}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                error={touched.contactNo && Boolean(errors.contactNo)}
                                                helperText={touched.contactNo && errors.contactNo}
                                                fullWidth
                                                size="small"
                                                sx={{ minWidth: { xs: "100%", md: "300px" } }}
                                            />
                                        </Box>
                                        {/* Contact No */}

                                        {/* Mobile No */}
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
                                                    fontWeight: 600,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                Mobile No.:
                                            </Typography>
                                            <TextField
                                                name="mobileNo"
                                                placeholder="Enter Mobile Number"
                                                value={values.mobileNo}
                                                type="tel"
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                error={touched.mobileNo && Boolean(errors.mobileNo)}
                                                helperText={touched.mobileNo && errors.mobileNo}
                                                fullWidth
                                                size="small"
                                                sx={{ minWidth: { xs: "100%", md: "300px" } }}
                                            />
                                        </Box>
                                    </Box>

                                </Box>
                                <Box
                                    sx={{
                                        display: "block",
                                        mt: 3,
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            display: "flex",
                                            alignSelf: "center",
                                            mb: { xs: 1 },
                                            fontWeight: 600,
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        Address: <span style={{ color: "red" }}>*</span>
                                    </Typography>
                                    <CompJoditEditor
                                        ref={editorRef}
                                        placeholder=""
                                        value={values.address}
                                        onChange={(newValue) => setFieldValue('address', newValue)}
                                    />
                                </Box>
                                <Box
                                    sx={{
                                        display: "block",
                                        mt: 3,
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            mb: { xs: 1 },
                                            fontWeight: 600,
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        Terms and Conditions: <span style={{ color: "red" }}>*</span>
                                    </Typography>
                                    <CompJoditEditor
                                        ref={editorRef}
                                        placeholder=""
                                        value={values.termandCondition}
                                        onChange={(newValue) => setFieldValue('termandCondition', newValue)}
                                    />
                                </Box>
                                <Box
                                    sx={{
                                        display: "block",
                                        gap: { md: 3 },
                                        mt: 3,
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            mb: { xs: 1 },
                                            fontWeight: 600,
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        Privacy Policy: <span style={{ color: "red" }}>*</span>
                                    </Typography>
                                    <CompJoditEditor
                                        ref={editorRef}
                                        placeholder=""
                                        value={values.privacyPolicy}
                                        onChange={(newValue) => setFieldValue('privacyPolicy', newValue)}
                                    />
                                </Box>

                                <br />
                                <hr />

                                <Box
                                    sx={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        mb: 5,
                                        flexWrap: "wrap",
                                        gap: 2,
                                    }}
                                >
                                    <Typography
                                        variant="h5"
                                        sx={{ fontWeight: 600, textDecoration: "underline" }}
                                    >
                                        Social Links
                                    </Typography>
                                </Box>

                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: { xs: "1fr", md: "2fr 2fr" },
                                        gap: 2,
                                        mt: 3,
                                    }}
                                >
                                    {/* Facebook */}
                                    <Box
                                        sx={{
                                            display: "flex",
                                            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                                            gap: { md: 3 },
                                        }}
                                    >
                                        <Box>
                                            <FacebookIcon sx={{ fontSize: 30, color: "#1877F2" }} />
                                        </Box>
                                        <Typography
                                            sx={{
                                                display: "flex",
                                                alignSelf: "center",
                                                mb: { xs: 1, width: "99px" },
                                                fontWeight: 600,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            Facebook:
                                        </Typography>
                                        <TextField
                                            name="facebookLink"
                                            placeholder="Enter Facebook link"
                                            value={values.facebookLink}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.facebookLink && Boolean(errors.facebookLink)}
                                            helperText={touched.facebookLink && errors.facebookLink}
                                            fullWidth
                                            size="small"
                                            sx={{ minWidth: { md: "300px" } }}
                                        />
                                    </Box>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                                            gap: { md: 3 },
                                        }}
                                    >
                                        <Box>
                                            <InstagramIcon
                                                sx={{
                                                    fontSize: 30,
                                                    background:
                                                        "linear-gradient(115deg, #f9ce34, #ee2a7b, #6228d7);",
                                                    color: "#fff",
                                                    borderRadius: "8px",
                                                }}
                                            />
                                        </Box>
                                        <Typography
                                            sx={{
                                                display: "flex",
                                                alignSelf: "center",
                                                mb: { xs: 1, width: "99px" },
                                                fontWeight: 600,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            Instagram:
                                        </Typography>
                                        <TextField
                                            name="instaLink"
                                            placeholder="Enter Instagram link"
                                            value={values.instaLink}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.instaLink && Boolean(errors.instaLink)}
                                            helperText={touched.instaLink && errors.instaLink}
                                            fullWidth
                                            size="small"
                                            sx={{ minWidth: { md: "300px" } }}
                                        />
                                    </Box>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                                            gap: { md: 3 },
                                        }}
                                    >
                                        <Box>
                                            <LinkedInicon sx={{ fontSize: 30, color: "#0077B5" }} />
                                        </Box>
                                        <Typography
                                            sx={{
                                                display: "flex",
                                                alignSelf: "center",
                                                mb: { xs: 1, width: "99px" },
                                                fontWeight: 600,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            Linked In:
                                        </Typography>
                                        <TextField
                                            name="linkedinLink"
                                            placeholder="Enter LinkedIn link"
                                            value={values.linkedinLink}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.linkedinLink && Boolean(errors.linkedinLink)}
                                            helperText={touched.linkedinLink && errors.linkedinLink}
                                            fullWidth
                                            size="small"
                                            sx={{ minWidth: { md: "300px" } }}
                                        />
                                    </Box>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                                            gap: { md: 3 },
                                        }}
                                    >
                                        <Box>
                                            <TwitterIcon sx={{ fontSize: 30, color: "#1DA1F2" }} />
                                        </Box>
                                        <Typography
                                            sx={{
                                                display: "flex",
                                                alignSelf: "center",
                                                mb: { xs: 1, width: "99px" },
                                                fontWeight: 600,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            Twitter:
                                        </Typography>
                                        <TextField
                                            name="twitterLink"
                                            placeholder="Enter Twitter link"
                                            value={values.twitterLink}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.twitterLink && Boolean(errors.twitterLink)}
                                            helperText={touched.twitterLink && errors.twitterLink}
                                            fullWidth
                                            size="small"
                                            sx={{ minWidth: { md: "300px" } }}
                                        />
                                    </Box>

                                    {/* YouTube */}
                                    <Box
                                        sx={{
                                            display: "flex",
                                            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                                            gap: { md: 3 },
                                        }}
                                    >
                                        <Box>
                                            <YouTubeIcon sx={{ fontSize: 30, color: "#f00" }} />
                                        </Box>
                                        <Typography
                                            sx={{
                                                display: "flex",
                                                alignSelf: "center",
                                                mb: { xs: 1, width: "99px" },
                                                fontWeight: 600,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            YouTube:
                                        </Typography>
                                        <TextField
                                            name="youtubeLink"
                                            placeholder="Enter YouTube link"
                                            value={values.youtubeLink}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.youtubeLink && Boolean(errors.youtubeLink)}
                                            helperText={touched.youtubeLink && errors.youtubeLink}
                                            fullWidth
                                            size="small"
                                            sx={{ minWidth: { md: "300px" } }}
                                        />
                                    </Box>


                                    <Box
                                        sx={{
                                            display: "flex",
                                            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                                            gap: { md: 3 },
                                        }}
                                    >
                                        <Box>
                                            <WhatsappIcon sx={{ fontSize: 30, color: "green" }} />
                                        </Box>
                                        <Typography
                                            sx={{
                                                display: "flex",
                                                alignSelf: "center",
                                                mb: { xs: 1, width: "99px" },
                                                fontWeight: 600,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            Whatsapp:
                                        </Typography>
                                        <TextField
                                            name="whatsappNumber"
                                            placeholder="Enter Whatsapp number"
                                            value={values.whatsappNumber}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            error={touched.whatsappNumber && Boolean(errors.whatsappNumber)}
                                            helperText={touched.whatsappNumber && errors.whatsappNumber}
                                            fullWidth
                                            size="small"
                                            sx={{ minWidth: { md: "300px" } }}
                                        />
                                    </Box>
                                </Box>

                                <br />
                                <hr />

                                <Box sx={{
                                    display: "flex",
                                    flexDirection: 'column',
                                    justifyContent: "space-between",
                                    alignItems: "start",
                                    flexWrap: "wrap",
                                    gap: 2,
                                }}>
                                    <Typography
                                        variant="h5"
                                        sx={{ fontWeight: 600, textDecoration: "underline" }}
                                    >
                                        Share
                                    </Typography>

                                    <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap', mt: 2 }}>

                                        {/* Facebook Share */}
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <FacebookIcon sx={{ fontSize: 30, color: "#1877F2" }} />
                                            <Checkbox
                                                name="facebookShare"
                                                checked={values.facebookShare === '1'}
                                                onChange={(e) => {
                                                    console.log('e', e.target.value)
                                                    setFieldValue("facebookShare", e.target.checked ? "1" : "0")
                                                }}
                                            />
                                        </Box>

                                        {/* Instagram Share
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <InstagramIcon
                                                sx={{
                                                    fontSize: 30,
                                                    background: "linear-gradient(115deg, #f9ce34, #ee2a7b, #6228d7)",
                                                    color: "#fff",
                                                    borderRadius: "8px",
                                                }}
                                            />
                                            <Checkbox
                                                name="instaShare"
                                                checked={values.instaShare === '1'}
                                                onChange={(e) => {
                                                    console.log('e', e.target.value)
                                                    setFieldValue("instaShare", e.target.checked ? "1" : "0")
                                                }}
                                            />
                                        </Box> */}

                                        {/* LinkedIn Share */}
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <LinkedInicon sx={{ fontSize: 30, color: "#0077B5" }} />
                                            <Checkbox
                                                name="linkedinShare"
                                                checked={values.linkedinShare === '1'}
                                                onChange={(e) => {
                                                    console.log('e', e.target.value)
                                                    setFieldValue("linkedinShare", e.target.checked ? "1" : "0")
                                                }}
                                            />
                                        </Box>

                                        {/* Twitter Share */}
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <TwitterIcon sx={{ fontSize: 30, color: "#1DA1F2" }} />
                                            <Checkbox
                                                name="twitterShare"
                                                checked={values.twitterShare === '1'}
                                                onChange={(e) => {
                                                    console.log('e', e.target.value)
                                                    setFieldValue("twitterShare", e.target.checked ? "1" : "0")
                                                }}
                                            />
                                        </Box>

                                        {/* WhatsApp Share */}
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <WhatsappIcon sx={{ fontSize: 30, color: "green" }} />
                                            <Checkbox
                                                name="whatsappShare"
                                                checked={values.whatsappShare === '1'}
                                                onChange={(e) => {
                                                    console.log('e', e.target.value)
                                                    setFieldValue("whatsappShare", e.target.checked ? "1" : "0")
                                                }}
                                            />
                                        </Box>
                                    </Box>
                                </Box>

                                {/* form body */}
                                <br />
                                <hr />

                                <Box
                                    sx={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        mb: 5,
                                        flexWrap: "wrap",
                                        gap: 2,
                                    }}
                                >
                                    <Typography
                                        variant="h5"
                                        sx={{ fontWeight: 600, textDecoration: "underline" }}
                                    >
                                        Search Type
                                    </Typography>
                                </Box>
                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: { xs: "1fr", md: "2fr 2fr" },
                                        gap: 2,
                                        mt: 3,
                                    }}
                                >
                                    <Box>
                                        <Typography sx={{ fontWeight: 600, mb: 1 }}>Search Type</Typography>
                                        <Box sx={{ display: "flex", gap: 3 }}>
                                            <label>
                                                <Field type="radio" name="searchType" value="vector" />
                                                Vector
                                            </label>
                                            <label>
                                                <Field type="radio" name="searchType" value="tag" />
                                                Tag
                                            </label>
                                        </Box>
                                    </Box>
                                </Box>
                            </Box>
                        </Form>
                    )
                }}
            </Formik>
        </Box >
    );
};

export default ConfigMgmt;
