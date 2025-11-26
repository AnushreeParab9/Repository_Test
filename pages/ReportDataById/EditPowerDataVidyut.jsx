import React, { useState } from "react";
import {
    Modal,
    Box,
    Typography,
    IconButton,
    TextField,
    Button,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Edit, Save as SaveIcon } from "@mui/icons-material";

// Validation
const validationSchema = Yup.object().shape({
    current_demand_met: Yup.string().required("Current demand is required"),
    yesterday_demand_met: Yup.string().optional(),
});

const EditPowerData = ({ defaultData, onSubmit }) => {
    const [open, setOpen] = useState(false);
    const isDelhiOrKarnatakaDiscom =
        defaultData?.state &&
        /(delhi\s*-\s*|karnataka\s*-\s*)/i.test(defaultData.state);
        
    return (
        <>
            <IconButton
                onClick={() => setOpen(true)}
                sx={{
                    bgcolor: "#16698A",
                    color: "#fff",
                    width: 30,
                    height: 30,
                    borderRadius: 2,
                    "&:hover": { bgcolor: "#145a77" },
                }}
            >
                <Edit />
            </IconButton>
            <Modal open={open} onClose={() => setOpen(false)}>
                <Box
                    sx={{
                        bgcolor: "#fff",
                        p: 3,
                        borderRadius: 2,
                        maxWidth: 500,
                        mx: "auto",
                        mt: "10%",
                        boxShadow: 24,
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 2,
                        }}
                    >
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Edit Power Data
                        </Typography>
                        <IconButton onClick={() => setOpen(false)}>
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    <Formik
                        initialValues={{
                            id: defaultData?.id,
                            key_name: defaultData?.key_name,
                            current_demand_met: defaultData?.current_demand_met ? `${defaultData?.current_demand_met}` : "",
                            yesterday_demand_met: defaultData?.yesterday_demand_met ? `${defaultData?.yesterday_demand_met}` : "",
                        }}
                        enableReinitialize
                        validationSchema={validationSchema}
                        onSubmit={async (values, actions) => {
                            await onSubmit(values, actions, setOpen); // pass to parent
                        }}
                    >
                        {({ errors, touched, handleChange, handleBlur, values, isSubmitting }) => (
                            <Form>
                                <Box sx={{ display: "grid", gap: 3 }}>
                                    <TextField
                                        name="current_demand_met"
                                        label="Current Demand Met"
                                        placeholder="Enter current demand"
                                        value={values.current_demand_met}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        error={touched.current_demand_met && Boolean(errors.current_demand_met)}
                                        helperText={touched.current_demand_met && errors.current_demand_met}
                                        fullWidth
                                        size="small"
                                    />

                                    {!isDelhiOrKarnatakaDiscom && (<TextField
                                        name="yesterday_demand_met"
                                        label="Yesterday Demand Met"
                                        placeholder="Enter yesterday demand"
                                        value={values.yesterday_demand_met}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        error={touched.yesterday_demand_met && Boolean(errors.yesterday_demand_met)}
                                        helperText={touched.yesterday_demand_met && errors.yesterday_demand_met}
                                        fullWidth
                                        size="small"
                                    />
                                    )}
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        startIcon={<SaveIcon />}
                                        disabled={isSubmitting}
                                        sx={{
                                            background: "#16698A",
                                            color: "#fff",
                                            fontWeight: 600,
                                            borderRadius: 2,
                                            textTransform: "none",
                                            "&:hover": { background: "#145a77" },
                                        }}
                                    >
                                        {isSubmitting ? "Saving..." : "Save"}
                                    </Button>
                                </Box>
                            </Form>
                        )}
                    </Formik>
                </Box>
            </Modal >
        </>
    );
};

export default EditPowerData;
