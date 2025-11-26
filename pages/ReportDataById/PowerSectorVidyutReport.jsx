"use client";
import React, { useEffect, useState, useRef, useCallback } from "react";
import {
    Box,
    Typography,
    TextField,
    InputAdornment,
    IconButton,
    Tooltip,
    Menu,
    MenuItem,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    TablePagination,
    Skeleton,
    Collapse,
    Button,
} from "@mui/material";
import {
    Search as SearchIcon,
    MoreVert as MoreVertIcon,
    KeyboardArrowUp as KeyboardArrowUpIcon,
    KeyboardArrowDown as KeyboardArrowDownIcon,
    Close as CloseIcon,
    AddCircleOutline,
    Edit,
    Delete,
    Download,
    SettingsBackupRestore,
} from "@mui/icons-material";
import { useFetch } from "../../hooks/useFetch";
import { DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { format } from "date-fns";
import { useNavigate, useParams } from "react-router";
import { postRequest } from "../../utils/http";
import EditPowerDataVidyut from "./EditPowerDataVidyut";
import { useDebounce } from "../../hooks/useDebounce"
import toast from 'react-hot-toast';
import MainLoader from "../../assets/loaders/MainLoader";
import dayjs from "dayjs";
import { usePagePermission } from "../../hooks/usePermissions"
import { TablePaginationActions } from "../../components/shared/CustomTablePagination";

const PowerSectorVidyutReport = () => {
    // const params = useParams()

    const navigate = useNavigate()
    const { data, error, loading, fetchData } = useFetch("get-power-data", {
        method: "POST",
        auto: false,
    });

    // State
    const [rows, setRows] = useState([]);
    const [totalRows, setTotalRows] = useState(0);
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
    const [sorting, setSorting] = useState({ orderBy: "date", sortBy: "desc" });
    const [globalSearch, setGlobalSearch] = useState("");
    const [columnFilters, setColumnFilters] = useState({
        fromDate: format(dayjs(), 'dd-MM-yyyy'),
        toDate: format(dayjs(), 'dd-MM-yyyy')
    });
    const [activeColumnSearch, setActiveColumnSearch] = useState({});
    const [columnMenuAnchor, setColumnMenuAnchor] = useState({});
    const [isDownloading, setIsDownloading] = useState(false)
    const permissions = usePagePermission();

    // Debounce refs
    const globalSearchTimeout = useRef();
    const columnSearchTimeouts = useRef({});

    const handleEditSubmit = async (values, actions, setOpen) => {
        try {
            actions.setSubmitting(true);
            const res = await postRequest('update-power-data', values)
            if (res?.data?.success && res?.status === 200) {
                toast.success(res?.data?.message)
                await fetchTableData()
                setOpen(false)
            }
            else {
                throw res
            }
        } catch (error) {
            toast.error(error?.error || "Something went wrong")
        }
        finally {
            actions.setSubmitting(false);
        }
    }
    // Table columns
    const columns = [
        {
            id: "state", label: "State", sortable: true, searchable: true, width: 100,
            Cell: ({ row }) => {
                const value = row.state
                // Only add space before "pradesh" if not already spaced
                const formatted =
                    typeof value === "string"
                        ? value.replace(/([a-z]+)(?=pradesh$)/i, (match) =>
                            match.endsWith(" ") ? match : match + " "
                        )
                        : value;

                return formatted;
            },
        },
        { id: "sourceurl", label: "Source URL", sortable: false, searchable: true, width: 150, isLink: true },
        { id: "current_demand_met", label: "Demand Met", sortable: false, searchable: true, width: 120 },
        { id: "date", label: "Date", sortable: true, searchable: true, width: 120 },
        { id: "time_block", label: "Time Block", sortable: false, searchable: false, width: 150 },
        {
            id: 'actions',
            label: "Actions",
            sortable: false,
            searchable: false,
            width: 120,
            Cell: ({ row }) => (
                <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-start" }}>

                    {permissions?.add === 1 && <Tooltip title="Edit">
                        <EditPowerDataVidyut key={row.id} defaultData={row} onSubmit={handleEditSubmit} />
                    </Tooltip>}
                </Box >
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

    const debouncedSearch = useDebounce(globalSearch, 800);

    // Validate date range (max 30 days)
    const validateDateRange = useCallback((fromDate, toDate) => {
        if (!fromDate || !toDate) return true;

        const from = dayjs(fromDate, "DD-MM-YYYY");
        const to = dayjs(toDate, "DD-MM-YYYY");
        const diffInDays = to.diff(from, 'day') + 1;

        return diffInDays <= 30;
    }, []);

    // Check if current date range is valid
    const isDateRangeValid = validateDateRange(columnFilters.fromDate, columnFilters.toDate);

    // Fetch data from API
    const fetchTableData = useCallback(async () => {
        // Only fetch if date range is valid
        if (!isDateRangeValid) {
            // Clear table data when range is invalid
            setRows([]);
            setTotalRows(0);
            return;
        }

        const payload = {
            start: pagination.pageIndex,
            limit: pagination.pageSize,
            orderBy: sorting.orderBy,
            sortBy: sorting.sortBy,
            searchTerm: debouncedSearch || "",
            ...columnFilters,
        };
        const res = await fetchData(payload);
    }, [pagination, sorting, debouncedSearch, columnFilters, isDateRangeValid]);

    // Trigger fetch
    useEffect(() => {
        fetchTableData();
    }, [fetchTableData, fetchData]);

    // clg
    useEffect(() => {
        if (data) {
            setRows(data.powerData || []);
            setTotalRows(data.total || (Math.floor(data.totalMatchingCount) ?? 0));
        }
    }, [data]);

    // Debounced global search
    useEffect(() => {
        if (globalSearchTimeout.current) clearTimeout(globalSearchTimeout.current);

        globalSearchTimeout.current = setTimeout(() => {
            setPagination((prev) => ({ ...prev, pageIndex: 0 }));
        }, 500);

        return () => clearTimeout(globalSearchTimeout.current);
    }, [globalSearch]);

    // Ref to track if toast was recently shown
    const lastToastTime = useRef(0);

    // Debounced column search with date range validation
    const handleColumnSearchChange = useCallback((columnId, value) => {
        if (columnSearchTimeouts.current[columnId]) {
            clearTimeout(columnSearchTimeouts.current[columnId]);
        }

        columnSearchTimeouts.current[columnId] = setTimeout(() => {
            setColumnFilters((prev) => {
                const newFilters = { ...prev, [columnId]: value };

                // Validate date range when either date changes
                if (columnId === 'fromDate' || columnId === 'toDate') {
                    const fromDate = columnId === 'fromDate' ? value : prev.fromDate;
                    const toDate = columnId === 'toDate' ? value : prev.toDate;

                    if (fromDate && toDate && !validateDateRange(fromDate, toDate)) {
                        // Only show toast if it hasn't been shown in the last 1 second
                        const now = Date.now();
                        if (now - lastToastTime.current > 1000) {
                            toast.error("Date range cannot exceed 30 days. Please select a shorter range.");
                            lastToastTime.current = now;
                        }
                        // Still update the filters, but API won't be called due to validation check
                    }
                }

                return newFilters;
            });
            setPagination((prev) => ({ ...prev, pageIndex: 0 }));
        }, 500);
    }, [validateDateRange]);

    // Column menu handlers
    const handleColumnMenuOpen = (event, columnId) => {
        setColumnMenuAnchor((prev) => ({ ...prev, [columnId]: event.currentTarget }));
    };
    const handleColumnMenuClose = (columnId) => {
        setColumnMenuAnchor((prev) => ({ ...prev, [columnId]: null }));
    };
    const handleSort = (columnId, direction) => {
        setSorting({ orderBy: columnId, sortBy: direction });
        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
        handleColumnMenuClose(columnId);
    };
    const handleColumnSearchToggle = (columnId) => {
        setActiveColumnSearch((prev) => ({ ...prev, [columnId]: !prev[columnId] }));
        handleColumnMenuClose(columnId);
    };
    const handleCloseColumnSearch = (columnId) => {
        setActiveColumnSearch((prev) => ({ ...prev, [columnId]: false }));
        setColumnFilters((prev) => {
            const newFilters = { ...prev };
            delete newFilters[columnId];
            return newFilters;
        });
    };

    // Pagination handlers
    const handleChangePage = (event, newPage) => {
        setPagination((prev) => ({ ...prev, pageIndex: newPage }));
    };
    const handleChangeRowsPerPage = (event) => {
        setPagination({ pageIndex: 0, pageSize: Number(event.target.value) });
    };

    const handleFirstPageButtonClick = (event) => {
        onPageChange(event, 0);
    };

    const handleClearFilter = () => {
        setGlobalSearch("")
        setColumnFilters({
            fromDate: format(dayjs(), 'dd-MM-yyyy'),
            toDate: format(dayjs(), 'dd-MM-yyyy')
        })
        setActiveColumnSearch({})
        setSorting({ orderBy: "date", sortBy: "desc" })
        setPagination({ pageIndex: 0, pageSize: 10 })
    }

    const handleDownloadExcel = async () => {
        setIsDownloading(true)
        try {
            // Validate date range before downloading
            if (!validateDateRange(columnFilters.fromDate, columnFilters.toDate)) {
                toast.error("Date range cannot exceed 30 days. Please select a shorter range.");
                return;
            }

            const payload = {};
            if (globalSearch) {
                payload.searchTerm = globalSearch;
            }

            Object.entries(columnFilters).forEach(([columnId, searchValue]) => {
                if (searchValue && String(searchValue).trim()) {
                    payload[columnId] = searchValue;
                }
            });

            const res = await postRequest("export-power-data", payload);
            if (res?.data?.success && res?.data?.data?.downloadUrl) {
                const link = document.createElement("a")
                link.href = res?.data?.data?.downloadUrl
                link.download = "repositories-data.xlsx"
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
            } else {
                console.error("Download URL not available:", res?.message)
                toast.error("Failed to download excel.");
            }
        } catch (error) {
            console.error("Failed to download Excel file:", error)
            toast.error("Failed to download excel.");
        }
        finally {
            setIsDownloading(false)
        }
    }

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        try {
            setIsDownloading(true);
            const formData = new FormData();
            formData.append("file", file);

            const res = await postRequest("upload-power-data-json", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            if (res.status === 200) {
                toast.success("File uploaded successfully!");
            }
        } catch (err) {
            toast.error("Upload failed. Please try again.");
        }
        finally {
            setIsDownloading(false);
        }
    };

    return (
        <Box>
            {(isDownloading || loading) && <MainLoader />}

            {/* Header */}
            <Box sx={{ display: "flex", flexDirection: { xs: 'column', md: 'row' }, justifyContent: "space-between", mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Power Sector State and Discom Report
                </Typography>

                <Box sx={{ display: 'flex', gap: 2 }}>
                    {permissions?.add === 1 && <Button
                        disabled={isDownloading}
                        sx={{
                            background: "#16698A",
                            color: "#fff",
                            fontWeight: 700,
                            borderRadius: 2,
                            px: 3,
                            py: 1,
                            textTransform: "none",
                            "&:hover": { background: "#145a77" },
                            "&.Mui-disabled": {
                                color: "#fff", // keep white text
                                opacity: 0.8, // prevent default faded look
                            },
                        }} component="label">
                        {isDownloading ? "Uploading..." : "Upload JSON"}
                        <input
                            type="file"
                            accept=".json,application/json"
                            hidden
                            onChange={handleFileUpload}
                            onClick={(e) => (e.target.value = null)} // reset input
                        />
                    </Button>}
                    {permissions?.add === 1 && <Button
                        variant="contained"
                        startIcon={<AddCircleOutline />}
                        onClick={() => navigate(`/powerData/vidyut/create`)}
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
                        Add Vidyut Power Data
                    </Button>}
                </Box>

            </Box>

            <Box sx={{
                display: "flex",
                gap: 2,
                mb: 2,
                ml: "auto",
                flexDirection: { xs: 'column', md: 'row' },
                justifyContent: "flex-end",
                alignItems: "center",
            }}>
                <Box sx={{
                    display: "flex",
                    flexDirection: { xs: 'column', md: 'row' },
                    gap: 2,
                    mb: 2,
                    justifyContent: { xs: 'flex-start', md: "flex-end" },
                    alignItems: { xs: "start", md: "center" },
                }}>

                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, }}>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker format="DD/MM/YY"
                                slotProps={{
                                    textField: {
                                        size: "small",
                                        sx: {
                                            width: '100%',
                                        },
                                    },
                                }}
                                value={columnFilters?.fromDate ? dayjs(columnFilters.fromDate, "DD-MM-YYYY") : dayjs().startOf("month")}
                                onChange={(newValue) => {
                                    const formatted = newValue
                                        ? format(newValue.toDate(), "dd-MM-yyyy")
                                        : "";
                                    handleColumnSearchChange("fromDate", formatted);
                                }} />
                        </LocalizationProvider>
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker format="DD/MM/YY"
                                slotProps={{
                                    textField: {
                                        size: "small",
                                        sx: {
                                            width: '100%',
                                        },
                                    },
                                }}
                                value={columnFilters?.toDate ? dayjs(columnFilters.toDate, "DD-MM-YYYY") : dayjs().endOf("month")}
                                onChange={(newValue) => {
                                    const formatted = newValue
                                        ? format(newValue.toDate(), "dd-MM-yyyy")
                                        : "";
                                    handleColumnSearchChange("toDate", formatted);
                                }} />
                        </LocalizationProvider>
                    </Box>
                    <Tooltip title="Clear All Filters" placement="top" arrow>
                        <Button
                            variant="outlined"
                            sx={{
                                color: "#16698A",
                                fontWeight: 700,
                                borderRadius: 2,
                                py: 1,
                                textTransform: "none",
                                borderColor: "#16698A",
                            }}
                            onClick={handleClearFilter}
                        >
                            <SettingsBackupRestore />
                        </Button>
                    </Tooltip>
                    <Tooltip title="Download Excel" placement="top" arrow>
                        <Button
                            variant="outlined"
                            disabled={isDownloading}
                            sx={{
                                color: "#16698A",
                                fontWeight: 700,
                                borderRadius: 2,
                                py: 1,
                                textTransform: "none",
                                borderColor: "#16698A",
                            }}
                            onClick={handleDownloadExcel}
                        >
                            <Download />
                        </Button>
                    </Tooltip>
                    <TextField
                        size="small"
                        placeholder="Global Search..."
                        value={globalSearch}
                        onChange={(e) => setGlobalSearch(e.target.value)}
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
            </Box>
            {/* Table */}
            <Paper sx={{ borderRadius: 2, border: "1px solid #e0e0e0" }}>
                <TableContainer>
                    <Table>
                        <TableHead >
                            <TableRow>
                                {(permissions?.add === 1
                                    ? columns
                                    : columns.filter(col => col.id !== "actions")
                                )?.map((column) => (
                                    <TableCell
                                        key={column.id}
                                        sx={{
                                            background: "#16698A",
                                            color: "#fff",
                                            fontWeight: 700,
                                            maxWidth: column.width,
                                            verticalAlign: "bottom",
                                        }}
                                    >
                                        {/* Column Search Input */}
                                        <Collapse in={activeColumnSearch[column.id]} timeout="auto" unmountOnExit>
                                            <Box sx={{ mt: 1, borderRadius: '7px' }}>
                                                {column.id != "date" ?
                                                    <TextField
                                                        size="small"
                                                        placeholder={`Search ${column.label}...`}
                                                        onChange={(e) => {
                                                            handleColumnSearchChange(column.id, e.target.value)
                                                        }
                                                        }
                                                        sx={{
                                                            "& .MuiOutlinedInput-root": {
                                                                backgroundColor: "#fff",
                                                                fontSize: "0.875rem",
                                                                width: '100%',
                                                            },
                                                        }}
                                                        InputProps={{
                                                            endAdornment: (
                                                                <InputAdornment position="end">
                                                                    <IconButton
                                                                        size="small"
                                                                        onClick={() => handleCloseColumnSearch(column.id)}
                                                                    >
                                                                        <CloseIcon fontSize="small" />
                                                                    </IconButton>
                                                                </InputAdornment>
                                                            ),
                                                        }}
                                                    /> :
                                                    <Box sx={{ display: 'flex', backgroundColor: 'white', position: 'relative' }}>
                                                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                                                            <DatePicker format="DD/MM/YY"
                                                                slotProps={{
                                                                    textField: {
                                                                        size: "small",
                                                                        sx: {
                                                                            width: '100%',
                                                                        },
                                                                    },
                                                                }}
                                                                onChange={(newValue) => {
                                                                    const formatted = newValue
                                                                        ? format(newValue.toDate(), "dd-MM-yyyy")
                                                                        : "";
                                                                    handleColumnSearchChange("date", formatted);
                                                                }} />
                                                        </LocalizationProvider>
                                                        <IconButton
                                                            size="small"
                                                            sx={{ position: 'absolute', right: 30, top: 5 }}
                                                            onClick={() => handleCloseColumnSearch(column.id)}
                                                        >
                                                            <CloseIcon fontSize="small" />
                                                        </IconButton>
                                                    </Box>
                                                }
                                            </Box>
                                        </Collapse>

                                        <Menu
                                            anchorEl={columnMenuAnchor[column.id]}
                                            open={Boolean(columnMenuAnchor[column.id])}
                                            onClose={() => handleColumnMenuClose(column.id)}
                                        >
                                            {column.sortable && [
                                                <MenuItem key="asc" onClick={() => handleSort(column.id, "asc")}>
                                                    <KeyboardArrowUpIcon fontSize="small" sx={{ mr: 1 }} />
                                                    Asc
                                                </MenuItem>,
                                                <MenuItem key="desc" onClick={() => handleSort(column.id, "desc")}>
                                                    <KeyboardArrowDownIcon fontSize="small" sx={{ mr: 1 }} />
                                                    Desc
                                                </MenuItem>,
                                            ]}
                                            {column.searchable && (
                                                <MenuItem key="search" onClick={() => handleColumnSearchToggle(column.id)}>
                                                    <SearchIcon fontSize="small" sx={{ mr: 1 }} />
                                                    Search
                                                </MenuItem>
                                            )}
                                        </Menu>


                                        <Box
                                            sx={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "flex-end",
                                            }}
                                        >
                                            <Box sx={{ display: "flex", gap: 1, alignItems: "flex-end" }}>
                                                {column.label}
                                                {sorting.orderBy === column.id &&
                                                    (sorting.sortBy === "asc" ? (
                                                        <KeyboardArrowUpIcon fontSize="small" />
                                                    ) : (
                                                        <KeyboardArrowDownIcon fontSize="small" />
                                                    ))}
                                            </Box>
                                            {(column.sortable || column.searchable) && (
                                                <IconButton
                                                    size="small"
                                                    onClick={(e) => handleColumnMenuOpen(e, column.id)}
                                                    sx={{ color: "#fff", p: 0.5 }}
                                                >
                                                    <MoreVertIcon fontSize="small" />
                                                </IconButton>
                                            )}
                                        </Box>
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {(loading || isDownloading)
                                ? Array.from({ length: 5 }).map((_, rowIndex) => (
                                    <TableRow key={`skeleton-${rowIndex}`}>
                                        {(permissions?.add === 1
                                            ? columns
                                            : columns.filter(col => col.id !== "actions")
                                        )?.map((column, colIndex) => (
                                            <TableCell key={`skeleton-cell-${rowIndex}-${colIndex}`}>
                                                <Skeleton animation="wave" variant="text" height={28} />
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                                : rows.length === 0
                                    ? (
                                        <TableRow>
                                            <TableCell colSpan={columns.length} align="center" sx={{ py: 4 }}>
                                                {!isDateRangeValid
                                                    ? "Please select a date range within 30 days to view data"
                                                    : "No data available"}
                                            </TableCell>
                                        </TableRow>
                                    )
                                    : rows.map((row, rowIndex) => (
                                        <TableRow key={rowIndex}>
                                            {(permissions?.add === 1
                                                ? columns
                                                : columns.filter(col => col.id !== "actions")
                                            )?.map((col) => (
                                                <TableCell key={col.id} style={{ width: col.width }} sx={{ textTransform: 'capitalize' }}>
                                                    {col.Cell
                                                        ? col.Cell({ row })
                                                        : col.isLink && row[col.id] ? (
                                                            <a
                                                                href={row[col.id]}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                style={{ color: "#1976d2", textDecoration: "underline", textTransform: 'lowercase' }}
                                                            >
                                                                {row[col.id]}
                                                            </a>
                                                        ) : (
                                                            row[col.id] ?? "-"
                                                        )}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Pagination */}
                <TablePagination
                    component="div"
                    count={totalRows}
                    page={pagination.pageIndex}
                    onPageChange={handleChangePage}
                    rowsPerPage={pagination.pageSize}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    ActionsComponent={TablePaginationActions}
                    rowsPerPageOptions={[5, 10, 25, 50, 100]}
                />
            </Paper>
        </Box>
    );
};

export default PowerSectorVidyutReport;