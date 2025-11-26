"use client";
import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    TextField,
    InputAdornment,
} from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { MaterialReactTable } from "material-react-table";
import { fetchNotificationThunk } from "../../features/notificationSlice";

const NotificationTable = () => {
    const dispatch = useDispatch();

    // Redux state
    const { notifications, loading: notificationLoading, pagination } =
        useSelector((state) => state.notificationList);

    // Keep MRT pagination state locally (0-based index)
    const [paginationState, setPaginationState] = useState({
        pageIndex: 0,
        pageSize: 10,
    });

    const [search, setSearch] = useState("");

    // Fetch when pagination changes
    useEffect(() => {
        dispatch(
            fetchNotificationThunk({
                pageNo: paginationState.pageIndex + 1, // backend starts from 1
                limit: paginationState.pageSize,
            })
        );
    }, [dispatch, paginationState]);

    const total = pagination?.total || 0;

    // Columns
    const columns = [
        {
            header: "Sr. No.",
            accessorKey: "id",
            size: 60,
            Cell: ({ row }) =>
                row.index + 1 + paginationState.pageIndex * paginationState.pageSize,
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
            },
        },
        {
            header: "URL",
            accessorKey: "urlScraped",
            size: 250,
            Cell: ({ cell }) => {
                const value = cell.getValue() || "";
                return value
                    .replace(/_/g, " ")                       // remove underscores
                    .replace(/\b\w/g, (char) => char.toUpperCase()); // capitalize each word
            },
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
            },
        },
        {
            header: "Date",
            accessorKey: "date",
            size: 150,
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
            },
        },
        {
            header: "Time Block",
            accessorKey: "timeBlockHour",
            size: 150,
            muiTableHeadCellProps: {
                sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
            },
        },
    ];

    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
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
                    Alarm Notifications
                </Typography>
            </Box>

            {/* Search */}
            <Box sx={{ mb: 2, maxWidth: 300, ml: "auto" }}>
                {/* <TextField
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
                /> */}
            </Box>

            {/* Table */}
            <MaterialReactTable
                columns={columns}
                data={(() => {
                    if (!search) return notifications || [];
                    const s = search.toLowerCase();
                    return (notifications || []).filter((n) =>
                        [n.urlScraped, n.timeBlockHour?.toString()]
                            .map((v) => (v || "").toLowerCase())
                            .some((v) => v.includes(s))
                    );
                })()}
                manualPagination
                rowCount={total}
                state={{
                    pagination: paginationState,
                    isLoading: notificationLoading,
                }}
                onPaginationChange={setPaginationState} // ✅ gets { pageIndex, pageSize }
                muiTableBodyCellProps={{
                    sx: { fontSize: 15, textAlign: "left", verticalAlign: "top" },
                }}
                muiTablePaperProps={{
                    sx: { borderRadius: 2, boxShadow: "none" },
                }}
                muiTableContainerProps={{
                    sx: { borderRadius: 2, border: "1px solid #e0e0e0" },
                }}
                muiTableHeadCellProps={{
                    sx: { fontWeight: 700, textAlign: "left", verticalAlign: "top" },
                }}
                enableTopToolbar={false}
                enableColumnActions={false}
                enableColumnFilters={false}
                enableSorting={false}
                enableFullScreenToggle={false}
                enableDensityToggle={false}
                enableHiding={false}
                enableGlobalFilter={false}
                muiTablePaginationProps={{
                    showFirstButton: true,
                    showLastButton: true,
                    rowsPerPageOptions: [5, 10, 20, 50],
                }}
            />
        </Box>
    );
};

export default NotificationTable;
