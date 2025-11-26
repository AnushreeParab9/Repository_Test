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
import { Password, Save as SaveIcon } from "@mui/icons-material";
import { Formik, Form } from "formik";
import * as Yup from "yup";

import { getRequest, postRequest } from "../../../utils/http";
import AlertMessage from "../../../components/AlertMessage";
import { ALERT_DEFULT } from "../../../utils/constants";

const AddClientUser = () => {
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
        //mobile: Yup.string()
        //    .email("Enter a valid mobile no.")
        //    .required("Mobile no. is required"),
        password: Yup.string()
            .min(6, "Password must be at least 6 characters")
            .required("Password is required"),
        confirmPassword: Yup.string()
            .oneOf([Yup.ref("password"), null], "Passwords must match")
            .required("Confirm Password is required"),
        organization: Yup.string().required("Organization is required"),
        designation: Yup.string().required("Designation is required")
    });

    const addClientUser = async (values) => {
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
                role: values.role,
                password: values.password,
                password_confirmation: values.confirmPassword
            };

            //const response = await postRequest(`create-client-user/${id}`, payload);
            const response = await postRequest(`create-client-user`, payload);

            if (response.status === 200 || 201) {
                setAlertMessage({
                    message: "New User added successfully!",
                    type: "success",
                });
                resetAlertMessage("/subscribers");
            } else {
                setAlertMessage({
                    message: response?.data?.message || "Failed to add user",
                    type: "error",
                });
            }
        } catch (error) {
            console.error("Error adding user:", error);
            setAlertMessage({
                message: "An error occurred while adding the user",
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

    return (
        <Box sx={{ p: 3 }}>
            <Formik
                enableReinitialize
                initialValues={{
                    name: "",
                    email: "",
                    mobile: "",
                    password: "",
                    confirmPassword: "",
                    organization: "",
                    designation: "",
                    knowAboutUs: "Mutual Friend",
                    reasonToView: "",
                    subscribeNewsletter: false,
                    role: "clientuser"
                }}
                validationSchema={validationSchema}
                onSubmit={(values) => {
                    addClientUser(values);
                }}
            >
                {({ errors, touched, handleChange, handleBlur, values }) => (
                    <Form id="add-client-user-form">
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
                                Add User to my List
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
                                form="add-client-user-form"
                                disabled={isSubmitting} // Disable the button when submitting
                                sx={{
                                    background: isSubmitting ? "#ccc" : "#16698A",
                                    color: "#fff",
                                    ffontWeight: 600,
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
                                        ffontWeight: 600,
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
                                        ffontWeight: 600,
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

                            {/* Password Field */}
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
                                        ffontWeight: 600,
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Password:
                                </Typography>
                                <TextField
                                    name="password"
                                    placeholder="Enter password"
                                    type='text'
                                    value={values.password}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={touched.password && Boolean(errors.password)}
                                    helperText={touched.password && errors.password}
                                    fullWidth
                                    size="small"
                                    sx={{ backgroundColor: '#fff !important' }}
                                />
                            </Box>

                            {/* Confirm Password Field */}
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
                                        ffontWeight: 600,
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Confirm Password:
                                </Typography>
                                <TextField
                                    name="confirmPassword"
                                    type="password"
                                    placeholder="Confirm password"
                                    value={values.confirmPassword}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={
                                        touched.confirmPassword && Boolean(errors.confirmPassword)
                                    }
                                    helperText={touched.confirmPassword && errors.confirmPassword}
                                    fullWidth
                                    size="small"
                                    autoComplete="new-password"
                                />
                            </Box>

                            {/* mobile no Field */}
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
                                        ffontWeight: 600,
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Mobile No.:
                                </Typography>
                                <TextField
                                    name="mobile"
                                    placeholder="Enter mobile number"
                                    value={values.mobile}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={touched.mobile && Boolean(errors.mobile)}
                                    helperText={touched.mobile && errors.mobile}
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
                                        ffontWeight: 600,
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
                                        ffontWeight: 600,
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

                            {/* Role Field */}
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
                                        ffontWeight: 600,
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Role:
                                </Typography>
                                <TextField
                                    name="role"
                                    placeholder="Enter Role"
                                    value={values.role}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={touched.role && Boolean(errors.role)}
                                    helperText={touched.role && errors.role}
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
                                        ffontWeight: 600,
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
                                        ffontWeight: 600,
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
                                        ffontWeight: 600,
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

export default AddClientUser;