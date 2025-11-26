"use client";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Modal,
    Box,
    Typography,
    TextField,
    Button,
    IconButton,
    Switch,
} from "@mui/material";
import AddIcon from '@mui/icons-material/AddBoxTwoTone';
import { createInstalledCapacitySourceThunk, editInstalledCapacitySourceThunk, selectInstalledCapacitySourcesLoading } from "../../features/installedSourcesSlice";
import {
    Close, AddCircleOutline as AddCircleOutlineIcon,
    Edit,
} from "@mui/icons-material";
import toast from 'react-hot-toast';
import FormFieldLabel from "../formFieldLabel";

const style = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: 400,
    bgcolor: "background.paper",
    borderRadius: 2,
    boxShadow: 24,
    p: 4,
};

const AddInstalledCapacityModal = ({ isModal = true, edit = false, editData = null }) => {
    const dispatch = useDispatch();
    const loading = useSelector(selectInstalledCapacitySourcesLoading);
    const [open, setOpen] = useState(false);
    const [sourceName, setSourceName] = useState(editData?.sourceName || "");
    const [sourceNameError, setSourceNameError] = useState("");
    const [isActive, setIsActive] = useState(editData?.isActive == "Inactive" ? false : true)

    const handleSubmit = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!sourceName.trim()) {
            setSourceNameError("Source name is required"); // ✅ set error
            return;
        }
        setSourceNameError("");
        try {
            if (edit) {
                await dispatch(editInstalledCapacitySourceThunk({ id: editData.id, sourceName: sourceName, status: isActive ? 1 : 0 })).unwrap();

                toast.success("Source updated successfully !")
            }
            if (!edit) {
                await dispatch(createInstalledCapacitySourceThunk({ sourceName: sourceName, status: isActive ? 1 : 0 })).unwrap();
                // setOpen(false);
                // setSourceName("");
                toast.success("Source added successfully !")
            }
            setOpen(false);
            setSourceName("");
        } catch (error) {
            toast.error(typeof error === "string" ? error : error?.message || "Something went wrong");
        }
    };

    useEffect(() => {
        if (!open) {
            setSourceName(editData?.sourceName || "");
            setSourceNameError("");
            setIsActive(true);
        }
    }, [open]);

    return (
        <>
            <Box onClick={() => { setOpen(true) }} sx={{ p: 0, m: 0 }}>
                {edit ?
                    <IconButton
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
                    :
                    isModal ?
                        <>
                            <AddIcon sx={{ cursor: 'pointer', color: 'primary.main' }} fontSize="large" />
                        </>
                        :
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
                            <Button
                                variant="contained"
                                startIcon={<AddCircleOutlineIcon />}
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
                                disableElevation
                            >
                                Add Source
                            </Button>
                        </Box>
                }
            </Box>
            <Modal open={open} onClose={() => setOpen(false)}>
                <Box sx={style} component="form" noValidate onSubmit={handleSubmit}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Typography variant="h6" mb={2}>
                            {edit ? "Update" : "New"} Source
                        </Typography>
                        <Button onClick={() => setOpen(false)}>
                            <Close />
                        </Button>
                    </Box>
                    <TextField
                        label="Source Name"
                        fullWidth
                        value={sourceName}
                        onChange={(e) => {
                            setSourceName(e.target.value);
                            if (sourceNameError) setSourceNameError("");
                        }}
                        required
                        error={!!sourceNameError}
                        helperText={sourceNameError}
                        sx={{ mb: 2 }}
                    />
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
                            checked={isActive}
                            onChange={(e) => {
                                setIsActive(!isActive)
                            }}
                            color="primary"
                        />
                    </Box>
                    <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        disabled={loading}
                    >
                        {loading ? "Saving..." : edit ? "Update" : "Save"}
                    </Button>
                </Box>
            </Modal>
        </>
    );
};

export default AddInstalledCapacityModal;
