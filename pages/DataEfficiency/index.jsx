import { useCallback, useEffect, useState, useRef } from "react"
import { useNavigate } from "react-router-dom"
import {
  Box,
  Typography,
  Button,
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
  Collapse,
  Skeleton,
} from "@mui/material"
import {
  Search as SearchIcon,
  Upload as UploadIcon,
  Web as WebIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AddCircleOutline as AddCircleOutlineIcon,
  SettingsBackupRestore as SettingIcon,
  SimCardDownload as DownloadIcon,
  MoreVert as MoreVertIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  Close as CloseIcon,
  FirstPage as FirstPageIcon,
  LastPage as LastPageIcon,
} from "@mui/icons-material"
import { getRequest, postRequest, deleteRequest } from "../../utils/http.js"
import AlertMessage from "../../components/AlertMessage/index.jsx"
import { ALERT_DEFULT } from "../../utils/constants.js"
import Swal from "sweetalert2"
import withReactContent from "sweetalert2-react-content"
import { useSelector } from "react-redux"
import { selectAccessByKey } from "../../features/contentAccessSlice.js"
import MainLoader from "../../assets/loaders/MainLoader.jsx"
import toast from "react-hot-toast"
import { TablePaginationActions } from "../../components/shared/CustomTablePagination.jsx"
import { usePagePermission } from "../../hooks/usePermissions"

const DataEfficiency = () => {
  const navigate = useNavigate()
  const MySwal = withReactContent(Swal)

  const permissions = usePagePermission();


  // State management
  const [data, setData] = useState([])
  const [globalSearch, setGlobalSearch] = useState("")
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT })
  const [pagination, setPagination] = useState({
    per_page: 10,
    current_page: 1,
    total: 0,
    last_page: 0
  })
  const [sorting, setSorting] = useState({ sortBy: "created_at", orderBy: "desc" })
  const [isLoading, setIsLoading] = useState(false)
  const [isExcelUploading, setIsExcelUpload] = useState(false)

  // Column filtering state
  const [columnFilters, setColumnFilters] = useState({})
  const [activeColumnSearch, setActiveColumnSearch] = useState({})
  const [columnMenuAnchor, setColumnMenuAnchor] = useState({})

  // Refs for debouncing
  const globalSearchTimeout = useRef()
  const columnSearchTimeouts = useRef({})

  // Column definitions - Customize these based on your data structure
  const columns = [
    {
      id: "serialNumber",
      label: "Sr. No.",
      sortable: false,
      searchable: false,
      width: 80,
      render: (row, index) => (pagination.current_page - 1) * pagination.per_page + index + 1,
    },
    {
      id: "region",
      label: "Region",
      sortable: true,
      searchable: true,
      width: 150,
      render: (row) => row.region || "-",
    },
    {
      id: "state",
      label: "State",
      sortable: true,
      searchable: true,
      width: 150,
      render: (row) => row.state || "-",
    },
    {
      id: "utility",
      label: "Utility",
      sortable: true,
      searchable: true,
      width: 150,
      render: (row) => row.utility || "-",
    },
    {
      id: "year",
      label: "Year",
      sortable: true,
      searchable: true,
      width: 100,
      render: (row) => row.year || "-",
    },
    {
      id: "collection_efficiency",
      label: "Efficiency Data",
      sortable: true,
      searchable: true,
      width: 150,
      render: (row) => row.collection_efficiency != null ? `${row.collection_efficiency}` : "-",
    },
    (permissions?.add === 1 || permissions?.delete === 1)
      ? {
        id: "actions",
        label: "Actions",
        sortable: false,
        searchable: false,
        width: 120,
        render: (row) => (
          <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
            {permissions?.add === 1 && (
              <IconButton
                onClick={() => navigate(`/distribution-efficiency/edit/${row.id}`)}
                sx={{
                  bgcolor: "#16698A",
                  color: "#fff",
                  width: 30,
                  height: 30,
                  borderRadius: 2,
                  "&:hover": { bgcolor: "#145a77" },
                }}
              >
                <EditIcon />
              </IconButton>
            )}
            {permissions?.delete === 1 && (
              <IconButton
                onClick={() => handleDelete(row.id)}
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
              </IconButton>
            )}
          </Box>
        ),
      }
      : null,
  ].filter(Boolean)

  // API call function - Update endpoint name
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true)
      const payload = {
        page: pagination.current_page,
        per_page: pagination.per_page,
        orderBy: sorting.orderBy,
        sortBy: sorting.sortBy,
      }
      // Add column-specific filters
      if (globalSearch) {
        payload.searchTerm = globalSearch
      }

      Object.entries(columnFilters).forEach(([columnId, searchValue]) => {
        if (searchValue.trim()) {
          payload[columnId] = searchValue
        }
      })


      const response = await postRequest(`efficiency/get-filter-efficiency-data`, payload)

      setData(response?.data?.data || [])
      if (response?.data?.pagination) {
        setPagination(prev => ({
          ...prev,
          total: response.data.pagination.total,
          last_page: response.data.pagination.last_page,
        }))
      }
    } catch (error) {
      console.error("Error fetching data: ", error)
      setAlertMessage({
        message: "Failed to fetch data.",
        type: "error",
      })
      resetAlertMessage()
    } finally {
      setIsLoading(false)
    }
  }, [pagination.current_page, pagination.per_page, sorting.orderBy, sorting.sortBy, globalSearch, columnFilters])

  // Debounced global search
  useEffect(() => {
    if (globalSearchTimeout.current) clearTimeout(globalSearchTimeout.current)

    if (globalSearch.length === 0 || globalSearch.length >= 3) {
      globalSearchTimeout.current = setTimeout(() => {
        setPagination((prev) => ({ ...prev, current_page: 1 }))
      }, 300)
    }

    return () => clearTimeout(globalSearchTimeout.current)
  }, [globalSearch])

  // Debounced column search
  const handleColumnSearchChange = useCallback((columnId, value) => {
    if (columnSearchTimeouts.current[columnId]) {
      clearTimeout(columnSearchTimeouts.current[columnId])
    }

    columnSearchTimeouts.current[columnId] = setTimeout(() => {
      setColumnFilters((prev) => ({
        ...prev,
        [columnId]: value,
      }))
      setPagination((prev) => ({ ...prev, current_page: 1 }))
    }, 300)
  }, [])

  // Fetch data when dependencies change
  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchData();
    }, 400); // 400ms debounce delay

    return () => clearTimeout(debounce);
  }, [fetchData]);
  // Column menu handlers
  const handleColumnMenuOpen = (event, columnId) => {
    setColumnMenuAnchor((prev) => ({
      ...prev,
      [columnId]: event.currentTarget,
    }))
  }

  const handleColumnMenuClose = (columnId) => {
    setColumnMenuAnchor((prev) => ({
      ...prev,
      [columnId]: null,
    }))
  }

  const handleSort = (columnId, direction) => {
    setSorting({
      sortBy: columnId,
      orderBy: direction,
    })
    setPagination((prev) => ({ ...prev, current_page: 1 }))
    handleColumnMenuClose(columnId)
  }

  const handleColumnSearchToggle = (columnId) => {
    setActiveColumnSearch((prev) => ({
      ...prev,
      [columnId]: !prev[columnId],
    }))
    handleColumnMenuClose(columnId)
  }

  const handleCloseColumnSearch = (columnId) => {
    setActiveColumnSearch((prev) => ({
      ...prev,
      [columnId]: false,
    }))
    setColumnFilters((prev) => {
      const newFilters = { ...prev }
      delete newFilters[columnId]
      return newFilters
    })
  }

  // File upload and download handlers
  const handleDownloadTemplate = async () => {
    setIsLoading(true)
    try {
      // Update endpoint name
      const response = await getRequest("efficiency/template", true)
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "efficiency-template.xlsx"
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error download file:", error)
      setAlertMessage({
        message: "Failed to download template.",
        type: "error",
      })
      resetAlertMessage()
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    const formData = new FormData()
    formData.append("file", file)

    setIsLoading(true)
    try {
      setIsExcelUpload(true)
      // Update endpoint name
      const response = await postRequest("efficiency/import-excel", formData)
      // console.log('res',response)
      // return
      if (response.status === 201 && response?.data?.status) {
        toast.success(
          `${response.data.message}.
          Inserted Rows: ${response.data?.inserted_count || 0},
          Updated Rows: ${response.data?.updated_count || 0}`
        )
        await fetchData()
      } else {
        toast.error(response?.data || "Failed to upload file.")
      }
      resetAlertMessage()
    } catch (error) {
      toast.error("Failed to upload file.")
    } finally {
      setIsExcelUpload(false)
      setIsLoading(false)
      event.target.value = null
    }
  }

  const handleDownloadExcel = async () => {
    setIsLoading(true);
    try {
      // Build payload exactly like fetchData
      const payload = {
        page: pagination.page,
        per_page: pagination.per_page,
        orderBy: sorting.orderBy,
        sortBy: sorting.sortBy,
      };

      // Add global search if present
      if (globalSearch) {
        payload.searchTerm = globalSearch;
      }

      // Add column filters
      Object.entries(columnFilters).forEach(([columnId, searchValue]) => {
        if (searchValue?.trim()) {
          payload[columnId] = searchValue;
        }
      });

      // API call
      const res = await postRequest(
        "efficiency/export-efficiency-data",
        payload,
        false,
        { responseType: "blob" } // Ensure blob
      );

      if (res?.status === 200) {
        const blob = new Blob([res.data], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");

        a.href = url;
        a.download = "efficiency-data.xlsx";
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      } else {
        toast.error("Failed to download Excel.");
      }
    } catch (error) {
      console.error("Excel download error:", error);
      toast.error("Failed to download Excel file.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (id) => {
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
        deleteData(id)
        MySwal.close()
      }
    })
  }

  const deleteData = async (id) => {
    try {
      // Update endpoint name
      setIsLoading(true)
      const response = await deleteRequest(`efficiency/${id}`)
      if (response?.status === 200) {
        await fetchData()
        setAlertMessage({
          message: "Deleted successfully!",
          type: "success",
        })
      } else {
        setAlertMessage({
          message: "Failed to delete.",
          type: "error",
        })
      }
      resetAlertMessage()
    } catch (error) {
      console.error("Error deleting data: ", error)
    }
    finally {
      setIsLoading(false)

    }
  }

  const resetAlertMessage = (redirect = null) => {
    setTimeout(() => {
      setAlertMessage({ ...ALERT_DEFULT })
      redirect && navigate(redirect)
    }, 3000)
  }

  const handleClearFilter = () => {
    setGlobalSearch("")
    setColumnFilters({})
    setActiveColumnSearch({})
    setSorting({ sortBy: "created_at", orderBy: "desc" })
    setPagination((prev) => ({ ...prev, current_page: 1 }))
  }

  const handleChangePage = (event, newPage) => {
    setPagination((prev) => ({ ...prev, current_page: newPage + 1 }))
  }

  const handleChangeRowsPerPage = (event) => {
    setPagination({
      current_page: 1,
      per_page: Number.parseInt(event.target.value, 10),
    })
  }

  return (
    <Box>
      {(isLoading || isExcelUploading) && <MainLoader />}

      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "start",
          flexWrap: "wrap",
          mb: 2,
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 600, textDecoration: "underline" }}>
          Data Collection Efficiency
        </Typography>
        <AlertMessage message={alertMessage.message} type={alertMessage.type} />
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{
            display: "flex", flexDirection: { xs: 'column', sm: 'row' },
            gap: 2, justifyContent: "flex-end"
          }}>
            {permissions?.add === 1 && (
              <Button
                variant="contained"
                startIcon={<AddCircleOutlineIcon />}
                onClick={() => navigate("/distribution-efficiency/create")}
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
                Add Data
              </Button>
            )}
            <Button
              variant="contained"
              startIcon={<WebIcon />}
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
              onClick={handleDownloadTemplate}
            >
              Use Template
            </Button>
            {permissions?.add === 1 && (
              <Button
                variant="contained"
                disabled={isExcelUploading}
                component="label"
                startIcon={<UploadIcon />}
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
                {isExcelUploading ? "Uploading..." : "Upload"}
                <input type="file" hidden onChange={handleFileUpload} accept=".xlsx, .xls" />
              </Button>
            )}
          </Box>
          <Box
            sx={{
              display: "flex",
              gap: 2,
              mb: 2,
              ml: "auto",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
            }}
          >
            <Tooltip title="Clear All Filters" followCursor={true}>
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
                <SettingIcon />
              </Button>
            </Tooltip>
            <Tooltip title="Download Excel" followCursor={true}>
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
                onClick={handleDownloadExcel}
              >
                <DownloadIcon />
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
                sx: { background: "#fff", borderRadius: 2, width: "100%" },
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Table */}
      <Paper sx={{ borderRadius: 2, boxShadow: "none", border: "1px solid #e0e0e0", overflow: "hidden" }}>
        <TableContainer>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                {columns?.map((column) => (
                  <TableCell
                    key={column.id}
                    sx={{
                      background: "#16698A",
                      color: "#fff",
                      fontWeight: 700,
                      width: column.width,
                      position: "relative",
                      verticalAlign: "bottom",
                    }}
                  >
                    {/* Column Search Input */}
                    <Collapse in={activeColumnSearch[column.id]} timeout="auto" unmountOnExit>
                      <Box sx={{ mt: 1, position: "relative" }}>
                        <TextField
                          size="small"
                          placeholder={`Search ${column.label}...`}
                          onChange={(e) => handleColumnSearchChange(column.id, e.target.value)}
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              backgroundColor: "#fff",
                              fontSize: "0.875rem",
                            },
                          }}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  size="small"
                                  onClick={() => handleCloseColumnSearch(column.id)}
                                  sx={{ p: 0.5 }}
                                >
                                  <CloseIcon fontSize="small" />
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Box>
                    </Collapse>

                    {/* Column Menu */}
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
                        <MenuItem onClick={() => handleColumnSearchToggle(column.id)}>
                          <SearchIcon fontSize="small" sx={{ mr: 1 }} />
                          Search
                        </MenuItem>
                      )}
                    </Menu>
                    <Box sx={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
                      <Box sx={{ display: "flex", alignItems: "flex-end", gap: 1 }}>
                        {column.label}
                        {sorting.sortBy === column.id &&
                          (sorting.orderBy === "asc" ? (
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
              {isLoading ? (
                // Show skeleton rows while loading
                Array.from({ length: 5 }).map((_, rowIndex) => (
                  <TableRow key={`skeleton-${rowIndex}`}>
                    {columns.map((column, colIndex) => (
                      <TableCell key={`skeleton-cell-${rowIndex}-${colIndex}`}>
                        <Skeleton animation="wave" variant="text" width="100%" height={28} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} sx={{ textAlign: "center", py: 4 }}>
                    No data available
                  </TableCell>
                </TableRow>
              ) : (
                data.map((row, index) => (
                  <TableRow key={row.id || index} hover>
                    {columns.map((column) => (
                      <TableCell
                        key={column.id}
                        sx={{
                          fontSize: 15,
                          textAlign: "left",
                          verticalAlign: "top",
                          width: column.width,
                        }}
                      >
                        {column.render(row, index)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <TablePagination
          component="div"
          count={pagination.total}
          page={pagination.current_page - 1}
          onPageChange={handleChangePage}
          rowsPerPage={pagination.per_page}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25, 50, 100]}
          ActionsComponent={TablePaginationActions}
          sx={{
            borderTop: "1px solid #e0e0e0",
            "& .MuiTablePagination-toolbar": {
              paddingLeft: 2,
              paddingRight: 2,
            },
          }}
        />
      </Paper>
    </Box>
  )
}

export default DataEfficiency
