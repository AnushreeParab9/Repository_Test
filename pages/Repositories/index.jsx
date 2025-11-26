import { useCallback, useEffect, useState, useRef } from "react"
import { useNavigate, Link } from "react-router-dom"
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
  CircularProgress,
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
} from "@mui/icons-material"
import { getRequest, postRequest, deleteRequest } from "../../utils/http"
import AlertMessage from "../../components/AlertMessage"
import { ALERT_DEFULT } from "../../utils/constants"
import Swal from "sweetalert2"
import withReactContent from "sweetalert2-react-content"
import { useSelector } from "react-redux"
import { selectAccessByKey } from "../../features/contentAccessSlice"
import MainLoader from "../../assets/loaders/MainLoader"
import toast from "react-hot-toast"
import { TablePaginationActions } from "../../components/shared/CustomTablePagination"
import { usePagePermission } from "../../hooks/usePermissions"

const Repositories = () => {
  const navigate = useNavigate()
  const MySwal = withReactContent(Swal)

  const permissions = usePagePermission();

  // State management
  const [repositories, setRepositories] = useState([])
  const [globalSearch, setGlobalSearch] = useState("")
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT })
  const [pagination, setPagination] = useState({ pageSize: 10, pageIndex: 0 })
  const [sorting, setSorting] = useState({ orderBy: "created_at", sortBy: "desc" })
  const [totalRows, setTotalRows] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [isExcelUploading, setIsExcelUpload] = useState(false)

  // Column filtering state
  const [columnFilters, setColumnFilters] = useState({})
  const [activeColumnSearch, setActiveColumnSearch] = useState({})
  const [columnMenuAnchor, setColumnMenuAnchor] = useState({})

  // Refs for debouncing
  const globalSearchTimeout = useRef()
  const columnSearchTimeouts = useRef({})

  // Column definitions
  const columns = [
    {
      id: "serialNumber",
      label: "Sr. No.",
      sortable: false,
      searchable: false,
      width: 30,
      render: (row, index) => pagination.pageIndex * pagination.pageSize + index + 1,
    },
    {
      id: "state",
      label: "Region",
      sortable: true,
      searchable: true,
      width: 120,
      render: (row) => row.state || "-",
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
      id: "createdByName",
      label: "Uploaded By",
      sortable: true,
      searchable: true,
      width: 100,
      render: (row) => row.createdByName || "-",
    },
    {
      id: "documentName",
      label: "Document Name",
      sortable: false,
      searchable: true,
      width: 450,
      render: (row) => {
        const docs = Array.isArray(row.document) ? row.document : row.document ? [row.document] : []
        return docs.length > 0 ? (
          <ol style={{ paddingLeft: "1rem", margin: 0, fontSize: "13px" }}>
            {docs.map((doc, index) => (
              <li key={index}>
                <a
                  href={doc?.documentPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: "#16698A",
                    textDecoration: "underline",
                    wordBreak: "break-word",
                  }}
                >
                  {doc?.documentName}
                </a>
              </li>
            ))}
          </ol>
        ) : (
          "-"
        )
      },
    },
    {
      id: "subscriptionPlanName",
      label: "Access",
      sortable: true,
      searchable: true,
      width: 100,
      render: (row) => {
        const docs = Array.isArray(row.document) ? row.document : row.document ? [row.document] : []
        return docs.length > 0 ? (
          <ol style={{ paddingLeft: "1rem", margin: 0, fontSize: "13px" }}>
            {docs.map((doc, index) => (
              <>
                {doc?.subscriptionPlanName &&
                  < li key={index}>
                    {doc?.subscriptionPlanName || '-'}
                  </li >}
              </>
            ))
            }
          </ol >
        ) : (
          "-"
        )
      },
    },
    {
      id: "source",
      label: "Source",
      sortable: true,
      searchable: true,
      width: 100,
      render: (row) => {
        return (
          <>
            {row.document[0]?.referenceUrl ?
              <Link to={row.document[0]?.referenceUrl} target="_blank">{row.source}</Link>
              :
              <span>
                {row.source}
              </span>
            }
          </>
        )
      }
    },
    {
      id: "isEmbedded",
      label: "Is Embedded",
      sortable: false,
      searchable: false,
      width: 100,
      render: (row) => {
        const docs = Array.isArray(row.document) ? row.document : row.document ? [row.document] : []
        return docs.length > 0 ? (
          <ol style={{ paddingLeft: "1rem", margin: 0, fontSize: "13px" }}>
            {docs.map((doc, index) => (
              <>
                <li key={index}>
                  {doc?.isEmbedded == 0 ? "No" : "Yes"}
                </li>
              </>
            ))
            }
          </ol >
        ) : (
          "-"
        )
      },
    },
    {
      id: "createdOn",
      label: "Created On",
      sortable: true,
      searchable: true,
      width: 120,
      render: (row) => {
        return row.createdOn?.split("T")[0]?.split("-")?.reverse()?.join("-") || "-"
      },
    },
    (permissions.add === 1 || permissions.delete === 1) ?
      {
        id: "actions",
        label: "Actions",
        sortable: false,
        searchable: false,
        width: 100,
        render: (row) => (
          <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
            {permissions.add === 1 && <IconButton
              onClick={() => navigate(`/repositories/${row.id}`)}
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
            </IconButton>}
            {permissions.delete === 1 && <IconButton
              onClick={() => handleDeleteRepositories(row.id)}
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
            </IconButton>}
          </Box>
        ),
      } : null,
  ].filter(Boolean);

  // API call function
  const fetchRepositoryData = useCallback(async () => {
    try {
      setIsLoading(true)
      const formData = new FormData()
      formData.append("start", String(pagination.pageIndex ?? 0))
      formData.append("limit", String(pagination.pageSize ?? 10))
      formData.append("orderBy", sorting.orderBy)
      formData.append("sortBy", sorting.sortBy)
      globalSearch && formData.append("searchTerm", globalSearch)

      // Add column-specific filters
      Object.entries(columnFilters).forEach(([columnId, searchValue]) => {
        if (searchValue.trim()) {
          // formData.append("columnNameKey", columnId)
          formData.append(columnId, searchValue)
        }
      })

      const response = await postRequest("get-all-repository-data", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })


      setRepositories(response?.data?.data || [])
      setTotalRows(response?.data?.totalMatchingCount || 0)
    } catch (error) {
      console.error("Error fetching repositories: ", error)
      setAlertMessage({
        message: "Failed to fetch data.",
        type: "error",
      })
      resetAlertMessage()
    } finally {
      setIsLoading(false)
    }
  }, [pagination.pageIndex, pagination.pageSize, sorting.orderBy, sorting.sortBy, globalSearch, columnFilters])

  // Debounced global search
  useEffect(() => {
    if (globalSearchTimeout.current) clearTimeout(globalSearchTimeout.current)

    if (globalSearch.length === 0 || globalSearch.length >= 3) {
      globalSearchTimeout.current = setTimeout(() => {
        setPagination((prev) => ({ ...prev, pageIndex: 0 }))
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
      setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    }, 300)
  }, [])

  // Fetch data when dependencies change
  useEffect(() => {
    fetchRepositoryData()
  }, [fetchRepositoryData])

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
      orderBy: columnId,
      sortBy: direction,
    })
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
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
      const response = await getRequest("download-sample-file", true)
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "template.xlsx"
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
    }
    finally {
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
      const response = await postRequest("upload-excel", formData, true)
      console.log('response', response)
      if (response.status === 200 && response?.data?.summary) {
        toast.success(
          `File Upload Successfully. 
          Successful : ${response?.data?.summary.success} rows,
          Failed : ${response?.data?.summary.failed} rows,
          Invalid : ${Number(response?.data?.summary.invalid) - 1} rows`
        );
        await fetchRepositoryData()
      } else {
        toast.error(
          response?.data || `Failed to upload file.`
        );
      }
      resetAlertMessage()
    } catch (error) {
      toast.error(
        "Failed to upload file."
      );
    } finally {
      setIsExcelUpload(false)
      setIsLoading(false)
      event.target.value = null;
    }
  }

  const handleDownloadExcel = async () => {
    setIsLoading(true)
    try {
      const payload = {};

      // Add global search if present
      if (globalSearch) {
        payload.searchTerm = globalSearch;
      }

      // Add column-specific filters
      Object.entries(columnFilters).forEach(([columnId, searchValue]) => {
        if (searchValue.trim()) {
          payload[columnId] = searchValue;
        }
      });

      const res = await postRequest("get-download-climakosh-data", payload);
      if (res?.data?.success && res?.data?.data?.downloadUrl) {
        const link = document.createElement("a")
        link.href = res?.data?.data?.downloadUrl
        link.download = "repositories-data.xlsx"
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      } else {
        console.error("Download URL not available:", res?.message)
      }
    } catch (error) {
      console.error("Failed to download Excel file:", error)
      setAlertMessage({
        message: "Failed to download excel.",
        type: "error",
      })
    }
    finally {
      setIsLoading(false)

    }
  }

  const handleDeleteRepositories = (id) => {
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
        deleteRepositories(id)
        MySwal.close()
      }
    })
  }

  const deleteRepositories = async (id) => {
    try {
      const response = await deleteRequest(`delete-repository/${id}`)
      if (response?.status === 200) {
        setRepositories((prev) => prev.filter((repo) => repo.id !== id))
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
      console.error("Error deleting repository: ", error)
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
    setSorting({ orderBy: "created_at", sortBy: "desc" })
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }

  const handleChangePage = (event, newPage) => {
    setPagination((prev) => ({ ...prev, pageIndex: newPage }))
  }

  const handleChangeRowsPerPage = (event) => {
    setPagination({
      pageIndex: 0,
      pageSize: Number.parseInt(event.target.value, 10),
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
          Repository
        </Typography>
        <AlertMessage message={alertMessage.message} type={alertMessage.type} />
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{
            display: "flex", flexDirection: { xs: 'column', sm: 'row' },
            gap: 2, justifyContent: 'flex-end'
          }}>
            {permissions.add === 1 && <Button
              variant="contained"
              startIcon={<AddCircleOutlineIcon />}
              onClick={() => navigate("/repositories/create")}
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
              Add Repository
            </Button>
            }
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
            {/* <button onClick={handleFileUpload}>Upload</button> */}
            {permissions.add === 1 && <Button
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
            </Button>}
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
      <Paper sx={{ borderRadius: 2, boxShadow: "none", border: "1px solid #e0e0e0", overflow: 'hidden' }}>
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
                      verticalAlign: 'bottom',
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
              ) : repositories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} sx={{ textAlign: "center", py: 4 }}>
                    No data available
                  </TableCell>
                </TableRow>
              ) : (
                repositories.map((row, index) => (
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
          count={totalRows}
          page={pagination.pageIndex}
          onPageChange={handleChangePage}
          rowsPerPage={pagination.pageSize}
          onRowsPerPageChange={handleChangeRowsPerPage}
          ActionsComponent={TablePaginationActions}
          rowsPerPageOptions={[5, 10, 25, 50, 100]}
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

export default Repositories
