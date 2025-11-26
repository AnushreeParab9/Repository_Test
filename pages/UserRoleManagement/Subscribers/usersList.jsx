import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
    Box,
    Typography,
    Button,
    Menu,
    MenuItem,
    TextField,
    InputAdornment,
    IconButton,
    Tooltip,
    FormControl,
    InputLabel,
    Select,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from "@mui/material";
import {
    Delete as DeleteIcon,
    Edit as EditIcon
} from "@mui/icons-material";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import { Save as SaveIcon, PersonAdd as AddUserIcon } from "@mui/icons-material";
import * as Yup from "yup";

import { MaterialReactTable } from "material-react-table";

import { getRequest, postRequest } from "../../../utils/http";
import AlertMessage from "../../../components/AlertMessage";
import { ALERT_DEFULT } from "../../../utils/constants";

import MySwal from "sweetalert2";
import { useSelector } from "react-redux";
import { selectAccessByKey } from "../../../features/contentAccessSlice";

const UsersList = () => {

    const userManagementAccess = useSelector((state) =>
        selectAccessByKey(state, "func_user_management")
    );

    const navigate = useNavigate();
    const { id } = useParams();
    const [subscribers, setSubscribers] = React.useState([]);
    const [search, setSearch] = React.useState("");
    const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });

    const fetchSubscriber = async () => {

        try {
            const searchString = { user_id: id };
            const response = await postRequest('get-client-user', searchString);
            const currData = response?.data?.data?.map((res) => ({ ...res, isActive: res.isActive === 1 ? 'Yes' : 'No' })) || [];
            setSubscribers(currData);
        } catch (error) {
            console.error('Error posting client users :', error);
        }
    };

    const resetAlertMessage = (redirect = null) => {
        setTimeout(() => {
            setAlertMessage({ ...ALERT_DEFULT });
            redirect && navigate(redirect);
        }, 3000);
    };

    useEffect(() => {
        fetchSubscriber();
    }, []);

    // format date for table
    const formatDate = (isoString) => {
        const date = new Date(isoString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
        const year = String(date.getFullYear());

        const finalDate = `${day}-${month}-${year}`;

        return finalDate;
    };
    // format date for table

    const handleDeleteUser = async (id) => {
        MySwal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                await deleteUser(id);
                MySwal.close();
            }
        });
    };

    const deleteUser = async (id) => {
        //console.log("id", id);
        const payload = { user_id: id };

        try {
            //const response = await postRequest(`delete-client-user/user_id:+${id} `);
            const response = await postRequest('delete-client-user', payload);

            if (response.status === 200) {
                setAlertMessage({
                    message: "Subscriber deleted successfully!",
                    type: "success",
                });
                await fetchSubscriber(); // Refresh the list after deletion
            } else {
                setAlertMessage({
                    message: response?.data?.message || "Failed to delete subscriber",
                    type: "error",
                });
            }
            resetAlertMessage();
        } catch (error) {
            console.error("Error deleting subscriber:", error);
            setAlertMessage({
                message: "An error occurred while deleting the subscriber",
                type: "error",
            });
        }
    };

    const columns = [
        {
            header: "Sr. No.",
            accessorKey: "id",
            size: 60,
            Cell: ({ row }) => row.index + 1,
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
            },
        },
        {
            header: "Name",
            accessorKey: "name",
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
            },
        },
        {
            header: "Email",
            accessorKey: "email",
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
            },
        },
        {
            header: "Organization",
            accessorKey: "organization",
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
            },
        },
        {
            header: "Designation",
            accessorKey: "designation",
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
            },
        },
        {
            header: "Know About Us",
            accessorKey: "know_about_us",
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
            },
        },
        {
            header: "Reason To View",
            accessorKey: "reason_to_view",
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
            },
        },
        {
            header: "Newsletter Updates",
            accessorKey: "newsletter_updates",
            Cell: props => (props.newsletter_updates == "1" ? "No" : "Yes"),
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
            },
        },
        {
            header: "Is User Active",
            accessorKey: "isActive",
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
            },
        },
        {
            header: "Registered On",
            accessorKey: "created_at",
            Cell: ({ renderedCellValue }) => (
                formatDate(renderedCellValue)
            ),
            //Cell: props => formatDate(props.created_at),
            //Cell: props => {props.created_at},
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
            },
        },
        {
            header: "Actions",
            accessorKey: "actions",
            enableSorting: false,
            enableColumnFilter: false,
            size: 120,
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 600, textAlign: "center" },
            },
            Cell: ({ row }) => (
                <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
                    {userManagementAccess?.permissions?.add === 1 && <Tooltip title="Edit Subscriber" arrow placement="top">
                        <IconButton
                            sx={{
                                bgcolor: "#16698A",
                                color: "#fff",
                                width: 30,
                                height: 30,
                                borderRadius: 2,
                                "&:hover": { bgcolor: "#145a77" },
                            }}
                            onClick={() => window.open(`/editClientUser/${row.original.id}`, '_blank')}
                        >
                            <EditIcon />
                        </IconButton>
                    </Tooltip>}
                    {userManagementAccess?.permissions?.delete === 1 && <Tooltip title="Delete Subscriber" arrow placement="top">
                        <IconButton
                            sx={{
                                bgcolor: "#e53935",
                                color: "#fff",
                                width: 30,
                                height: 30,
                                borderRadius: 2,
                                "&:hover": { bgcolor: "#b71c1c" },
                            }}
                            onClick={() => handleDeleteUser(row.original.id)}
                        >
                            <DeleteIcon />
                        </IconButton>
                    </Tooltip>}
                </Box>
            ),
        },
    ];
    return (
        <Box>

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
                    Users List
                </Typography>
                <AlertMessage message={alertMessage.message} type={alertMessage.type} />
                {/* DO NOT DELETE. Currently unused - to be used in future */}
                {/* <Button
                    variant="contained"
                    disableElevation
                    startIcon={<AddUserIcon />}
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
                    onClick={() => window.open(`/addClientUser/${id}`, '_blank')}
                >
                    Add User
                </Button> */}
                {/* DO NOT DELETE. Currently unused - to be used in future */}
            </Box>
            <Box sx={{ mb: 2, maxWidth: 300, ml: "auto" }}>
                <TextField
                    size="small"
                    placeholder="Search"
                    //value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    fullWidth
                // InputProps={{
                //     startAdornment: (
                //         <InputAdornment position="start">
                //             <SearchIcon sx={{ color: "#16698A" }} />
                //         </InputAdornment>
                //     ),
                //     sx: { background: "#fff", borderRadius: 2 },
                // }}
                />
            </Box>

            <MaterialReactTable
                columns={(userManagementAccess?.permissions?.add === 1 || userManagementAccess?.permissions?.delete === 1) ? columns : columns?.filter(col => col.header != "Actions")}
                data={
                    search && search.length > 0
                        ? subscribers?.filter(
                            (subscriber) =>
                                subscriber?.name
                                    ?.toLowerCase()
                                    ?.includes(search.toLowerCase()) ||
                                subscriber?.email
                                    ?.toLowerCase()
                                    ?.includes(search.toLowerCase()) ||
                                subscriber?.organization
                                    ?.toLowerCase()
                                    ?.includes(search.toLowerCase()) ||
                                subscriber?.designation
                                    ?.toLowerCase()
                                    ?.includes(search.toLowerCase()) ||
                                subscriber?.roleName
                                    ?.toLowerCase()
                                    ?.includes(search.toLowerCase()) ||
                                subscriber?.know_about_us
                                    ?.toLowerCase()
                                    ?.includes(search.toLowerCase()) ||
                                subscriber?.reason_to_view
                                    ?.toLowerCase()
                                    ?.includes(search.toLowerCase()) ||
                                //subscriber?.newsletter_updates
                                //  ?.toLowerCase()
                                //  ?.includes(search.toLowerCase()) ||
                                subscriber?.isActive
                                    ?.toLowerCase()
                                    ?.includes(search.toLowerCase())
                        )
                        : subscribers
                }
                enableTopToolbar={false}
                enableBottomToolbar={true}
                muiTableBodyCellProps={{
                    sx: { fontSize: 15 },
                }}
                muiTablePaperProps={{
                    sx: { borderRadius: 2, boxShadow: "none" },
                }}
                muiTableContainerProps={{
                    sx: { borderRadius: 2, border: "1px solid #e0e0e0" },
                }}
                muiTableHeadCellProps={{
                    sx: { fontWeight: 600 },
                }}
                initialState={{
                    pagination: { pageSize: 5 },
                }}
                enableColumnActions={false}
                enableColumnFilters={false}
                enableSorting={false}
                enableFullScreenToggle={false}
                enableDensityToggle={false}
                enableHiding={false}
                enableGlobalFilter={false}
            />

        </Box>
    );
};

export default UsersList;
