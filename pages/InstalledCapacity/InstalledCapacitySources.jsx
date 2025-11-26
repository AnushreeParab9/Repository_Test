import { useEffect, useState } from "react";
import {
    Box,
    Typography,
    Button,
    TextField,
    InputAdornment,
    IconButton,
    Tooltip,
} from "@mui/material";
import {
    Delete as DeleteIcon,
    Search as SearchIcon,
} from "@mui/icons-material";
import { MaterialReactTable } from "material-react-table";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

import { useNavigate } from "react-router";
import { deleteRequest } from "../../utils/http";
import AlertMessage from "../../components/AlertMessage";
import { ALERT_DEFULT } from "../../utils/constants";
import { useDispatch, useSelector } from "react-redux";
import AddInstalledCapacityModal from "../../components/shared/AddInstalledCapacityModal";
import { fetchInstalledCapacitySourcesThunk, selectInstalledCapacitySources } from "../../features/installedSourcesSlice";
import { usePagePermission } from "../../hooks/usePermissions"

const InstalledCapacitySources = () => {

    const navigate = useNavigate();
    const MySwal = withReactContent(Swal);
    const dispatch = useDispatch()
    const permissions = usePagePermission();

    const [search, setSearch] = useState("");
    const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });

    const { loading: sourcesLoading, error: sourcesError } = useSelector((state) => state.sourcesList);

    const sources = useSelector(selectInstalledCapacitySources)

    useEffect(() => {
        const fetchData = async () => {
            await dispatch(fetchInstalledCapacitySourcesThunk()).unwrap();
            try {
            } catch (error) {
                console.error('Error fetching sources:', error);
            }
        };
        fetchData();

    }, [dispatch]);

    const handleDeleteSection = (id) => {
        MySwal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        }).then((result) => {
            if (result.isConfirmed) {
                deleteSector(id);
                MySwal.close();
            }
        });
    };

    const deleteSector = async (id) => {
        try {
            const response = await deleteRequest(`install-capacity-sources/${id}`);

            if (response?.status === 200) {
                await dispatch(fetchInstalledCapacitySourcesThunk()).unwrap()
                setAlertMessage({
                    message: "Source deleted successfully!",
                    type: "success",
                });
            } else {
                setAlertMessage({
                    message: "Failed to delete source.",
                    type: "error",
                });
            }

            resetAlertMessage();
        } catch (error) {
            console.error("Error deleting source: ", error);
        }
    };

    const resetAlertMessage = (redirect = null) => {
        setTimeout(() => {
            setAlertMessage({ ...ALERT_DEFULT });
            redirect && navigate(redirect);
        }, 3000);
    };

    const columns = [
        {
            header: "Sr. No.",
            accessorKey: "id",
            size: 60,
            Cell: ({ row }) => row.index + 1,
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
            },
        },
        {
            header: "Name",
            accessorKey: "sourceName",
            size: 150,
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
            },
        },
        {
            header: "Status",
            accessorKey: "isActive",
            size: 50,
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
            },
        },
        {
            header: "Actions",
            accessorKey: "actions",
            size: 100,
            enableSorting: false,
            enableColumnFilter: false,
            Cell: ({ row }) => (
                <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
                    {permissions?.add === 1 && <Tooltip title="Edit">
                        <AddInstalledCapacityModal key={row.original.id} edit={true} editData={{ ...row.original }} />
                    </Tooltip>}

                    {permissions?.delete === 1 && <Tooltip title="Delete">
                        <IconButton
                            onClick={() => handleDeleteSection(row.original.id)}
                            sx={{
                                bgcolor: "#e53935",
                                color: "#fff",
                                width: 30,
                                height: 30,
                                borderRadius: 2,
                                "&:hover": { bgcolor: "#b71c1c" },
                            }}
                        >
                            <DeleteIcon />
                        </IconButton></Tooltip>}
                </Box>
            ),
            muiTableHeadCellProps: {
                sx: {
                    background: "#16698A",
                    color: "#fff",
                    fontWeight: 700,
                    "& .Mui-TableHeadCell-Content": {
                        display: "flex",
                        justifyContent: "center",
                    },
                },
            },
        },
    ];

    if (sourcesError) return <><Box>Error occurred {sourcesError}</Box></>

    if (sourcesLoading && !sources) {
        return (
            <Box sx={{ p: 3 }}>
                <Typography>Loading sources...</Typography>
            </Box>
        );
    }
    return (
        <Box sx={{ p: 3 }}>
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
                    Installed Capacity Source List
                </Typography>
                <AlertMessage message={alertMessage.message} type={alertMessage.type} />
                {permissions?.add === 1 && <AddInstalledCapacityModal isModal={false} />}
            </Box>

            <Box sx={{ mb: 2, maxWidth: 300, ml: "auto" }}>
                <TextField
                    size="small"
                    placeholder="Search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    fullWidth
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ color: "#16698A" }} />
                            </InputAdornment>
                        ),
                        sx: { background: "#fff", borderRadius: 2 },
                    }}
                />
            </Box>
            <MaterialReactTable
                columns={(permissions?.add === 1 || permissions?.delete === 1) ? columns : columns?.filter(col => col.header != "Actions")}
                data={(() => {
                    // Ensure sources is an array before filtering
                    const sourcesArray = sources || [];
                    if (!search) return sourcesArray;
                    const s = search.toLowerCase();
                    return sourcesArray.filter((u) =>
                        [u.sourceName, u.isActive]
                            .map((v) => (v || "")?.toLowerCase())
                            .some((v) => v?.includes(s))
                    );
                })()}
                state={{ isLoading: sourcesLoading }}
                enableTopToolbar={false}
                enableBottomToolbar={true}
                muiTableBodyCellProps={{
                    sx: { fontSize: 15, textAlign: 'left', verticalAlign: 'top' },
                }}
                muiTablePaperProps={{
                    sx: { borderRadius: 2, boxShadow: "none" },
                }}
                muiTableContainerProps={{
                    sx: { borderRadius: 2, border: "1px solid #e0e0e0" },
                }}
                muiTableHeadCellProps={{
                    sx: { fontWeight: 700, textAlign: 'left', verticalAlign: 'top' },
                }}
                initialState={{
                    pagination: { pageSize: 10 },
                }}
                enableColumnActions={false}
                enableColumnFilters={false}
                enableSorting={true}
                enableFullScreenToggle={false}
                enableDensityToggle={false}
                enableHiding={false}
                enableGlobalFilter={true}
            />
        </Box>
    );
};

export default InstalledCapacitySources;
