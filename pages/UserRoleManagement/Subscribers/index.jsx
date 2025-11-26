/* eslint-disable no-unused-vars */
import React, { useEffect } from "react";
import { useNavigate } from "react-router";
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
  Edit as EditIcon,
  FileDownloadOutlined as FileDownloadOutlinedIcon,
  Search as SearchIcon,
  CurrencyRupee as CurrencyRupeeIcon,
  Payment as PaymentIcon,
  PriceCheck as HistoryIcon,
  Person as PersonIcon,
} from "@mui/icons-material";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";

import { MaterialReactTable } from "material-react-table";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

import { postRequest, getRequest, deleteRequest } from "../../../utils/http";
import AlertMessage from "../../../components/AlertMessage";
import { ALERT_DEFULT } from "../../../utils/constants";
import FormikDatePicker from "../../../components/datePicker";
import * as Yup from "yup";
import { Formik, Form } from "formik";
import { filterTableData } from "../../../utils/common";
import { usePagePermission } from "../../../hooks/usePermissions"
const MySwal = withReactContent(Swal);

const MAX_ATTACHMENT_SIZE = 20 * 1024 * 1024; // 20 MB

const paymentValidationSchema = Yup.object().shape({
  paymentMode: Yup.string().required("Required"),
  amount: Yup.number()
    .typeError("Invalid amount")
    .max(1000000, "Amount must be less than or equal to 1000000")
    .test(
      "max-2-decimals",
      "Amount can have up to 2 decimal places",
      (value) =>
        value === undefined ||
        value === null ||
        /^\d+(\.\d{1,2})?$/.test(String(value))
    )
    .when("packageName", {
      is: (pkgName) => pkgName && pkgName.toLowerCase() !== "free",
      then: (schema) => schema.required("Amount is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

  package: Yup.string().required("Package is required"),
  packageName: Yup.string().required("Package Name is required"),

  startDate: Yup.date().required("Start date is required"),

  endDate: Yup.date()
    .min(Yup.ref("startDate"), "End date cannot be before start date")
    .required("End date is required"),

  description: Yup.string().required("Description is required"),

  paymentAttachment: Yup.mixed()
    .nullable()
    .when("packageName", {
      is: (pkgName) => pkgName && pkgName.toLowerCase() !== "free",
      then: (schema) =>
        schema
          .required("Payment attachment is required")
          .test(
            "fileSize",
            `File size must be less than or equal to ${MAX_ATTACHMENT_SIZE / (1024 * 1024)}MB`,
            (value) => !value || value.size <= MAX_ATTACHMENT_SIZE
          ),
      otherwise: (schema) =>
        schema.test(
          "fileSize",
          `File size must be less than or equal to ${MAX_ATTACHMENT_SIZE / (1024 * 1024)}MB`,
          (value) => !value || value.size <= MAX_ATTACHMENT_SIZE
        ),
    }),
});


const Subscribers = () => {
  const navigate = useNavigate();

  const permissions = usePagePermission();

  const [subscribers, setSubscribers] = React.useState([]);
  const [search, setSearch] = React.useState("");
  const [alertMessage, setAlertMessage] = React.useState({ ...ALERT_DEFULT });
  const [paymentModalOpen, setPaymentModalOpen] = React.useState(false);
  const [selectedSubscriberId, setSelectedSubscriberId] = React.useState(null);
  const [paymentModes, setPaymentModes] = React.useState([]);
  const [packages, setPackages] = React.useState([]);
  const [attachmentPreview, setAttachmentPreview] = React.useState(null);

  const fetchSubscribers = async () => {
    try {
      const response = await getRequest("getSubscriber");
      setSubscribers(response?.data?.data?.map(val => ({ ...val, subscriptionPlanName: val.subscriptionPlanName || "Free" })) || []); // Fallback to static data if API fails
    } catch (error) {
      console.error("Error fetching subscribers: ", error);
    }
  };

  const handleDeleteSubscriber = (id) => {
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
        deleteSubscriber(id);
        MySwal.close();
      }
    });
  };

  const deleteSubscriber = async (id) => {
    try {
      const response = await deleteRequest(`delete-user/${id}`);
      if (response.status === 200) {
        setAlertMessage({
          message: "Subscriber deleted successfully!",
          type: "success",
        });
        await fetchSubscribers(); // Refresh the list after deletion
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

  const resetAlertMessage = (redirect = null) => {
    setTimeout(() => {
      setAlertMessage({ ...ALERT_DEFULT });
      redirect && navigate(redirect);
    }, 3000);
  };

  const exportToExcel = () => {
    // Define the columns you want to export with custom names
    const columns = [
      { field: "name", header: "Subscriber Name" },
      { field: "email", header: "Email Address" },
      { field: "organization", header: "Organization Name" },
      { field: "designation", header: "Designation" },
      { field: "role", header: "Role" },
      { field: "know_about_us", header: "Know about us?" },
      { field: "reason_to_view", header: "Reason to view?" },
      {
        field: "newsletter_updates",
        header: "Would you like to register for newsletter and events updates?",
        transform: (value) => (value == "1" ? "Yes" : "No"),
      },
    ];

    // Transform the data to include only selected columns with custom headers
    const excelData = subscribers.map((subscriber) => {
      const row = {};
      columns.forEach((col) => {
        row[col.header] = col.transform
          ? col.transform(subscriber[col.field])
          : subscriber[col.field] || "-";
      });
      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Subscribers");

    XLSX.writeFile(workbook, `subscribers-list.xlsx`);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const tableColumn = [
      "Sr. No.",
      "Name",
      "Email",
      "Organization",
      "Designation",
      "Role",
      "Know about us?",
      "Reason to view?",
      "Would you like to register for newsletter and events updates?",
    ];
    const tableRows = [];

    subscribers.forEach((subscriber, index) => {
      const subscriberData = [
        index + 1,
        subscriber?.name || "-", // Assuming 'name' is a field in the subscriber object
        subscriber?.email || "-", // Assuming 'email' is a field in the subscriber object
        subscriber?.organization || "-", // Assuming 'organization' is a field in the subscriber object
        subscriber?.designation || "-", // Assuming 'designation' is a field in the subscriber object
        subscriber.role || "-", // Assuming 'role' is a field in the subscriber object
        subscriber?.know_about_us || "-", // Assuming 'know_about_us' is a field in the subscriber object
        subscriber?.reason_to_view || "-", // Assuming 'reason_to_view' is a field in the subscriber object
        (subscriber?.newsletter_updates == "1" ? "Yes" : "No") || "-", // Assuming 'newsletter_updates' is a field in the subscriber object
        subscriber?.isAdmin === 1 || subscriber?.isAdmin === true ? "Yes" : "No",
      ];
      tableRows.push(subscriberData);
    });

    doc.text("Subscriber List", 14, 15);
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
      theme: "grid",
      styles: { fontSize: 8 },
      headStyles: { fillColor: [22, 105, 138] },
    });
    doc.save(`subscribers-list.pdf`);
  };

  const fetchPaymentModes = async () => {
    try {
      const response = await getRequest("payment/get-payment-mode");
      const data = response?.data?.data || response?.data || [];
      if (Array.isArray(data)) {
        setPaymentModes(
          data
            .filter((mode) => mode.isActive)
            .map((mode) => ({ value: mode.id, label: mode.payment_mode }))
        );
      }
    } catch (error) {
      setPaymentModes([]);
    }
  };

  const fetchPackages = async () => {
    try {
      const response = await getRequest("get-package-list");
      const data = response?.data?.data || response?.data || [];
      if (Array.isArray(data)) {
        setPackages(
          data.map((pkg) => ({ value: pkg.id, label: pkg.subscriptionPlan }))
        );
      }
    } catch (error) {
      setPackages([]);
    }
  };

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

  const handleOpenPaymentModal = (subscriberId) => {
    setSelectedSubscriberId(subscriberId);
    setPaymentModalOpen(true);
  };
  const handleClosePaymentModal = () => {
    setPaymentModalOpen(false);
    setSelectedSubscriberId(null);
    setAttachmentPreview(null); // Clear attachment preview on cancel
  };

  const handleSavePayment = async (values, { setSubmitting, resetForm }) => {
    try {
      const formData = new FormData();
      // formData.append("paymentType", values.paymentMode);
      formData.append("paymentMode_ID", values.paymentMode);
      formData.append("description", values.description || "");
      formData.append("startDate", values.startDate);
      formData.append("endDate", values.endDate);
      formData.append("subscriptionPlan_ID", values.package);
      formData.append("amount", values.amount);
      formData.append("user_ID", selectedSubscriberId);
      if (values.paymentAttachment) {
        formData.append("attachmentPath", values.paymentAttachment);
      }
      const response = await postRequest(
        "payment/create-payment-entry",
        formData
      );
      if (response.status === 200 || response.status === 201) {
        setAlertMessage({
          message: "Payment added successfully!",
          type: "success",
        });
        setPaymentModalOpen(false);
        setSelectedSubscriberId(null);
        resetForm();
        await fetchSubscribers()
      } else {
        setAlertMessage({
          message: response?.data?.data?.message || "Failed to add payment.",
          type: "error",
        });
      }
      resetAlertMessage();
    } catch (error) {
      setAlertMessage({ message: "Error adding payment.", type: "error" });
      resetAlertMessage();
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      header: "Sr. No.",
      accessorKey: "id",
      size: 60,
      Cell: ({ row }) => row.index + 1,
      muiTableHeadCellProps: {
        sx: {
          background: "#16698A",
          color: "#fff",
          fontWeight: 700,
          "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": {
            color: "#fff !important",
          },
        },
      },
    },
    {
      header: "Name",
      accessorKey: "name",
      muiTableHeadCellProps: {
        sx: {
          background: "#16698A",
          color: "#fff",
          fontWeight: 700,
          "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": {
            color: "#fff !important",
          },
        },
      },
    },
    {
      header: "Email",
      accessorKey: "email",
      muiTableHeadCellProps: {
        sx: {
          background: "#16698A",
          color: "#fff",
          fontWeight: 700,
          "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": {
            color: "#fff !important",
          },
        },
      },
    },
    {
      header: "Organization",
      accessorKey: "organization",
      muiTableHeadCellProps: {
        sx: {
          background: "#16698A",
          color: "#fff",
          fontWeight: 700,
          "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": {
            color: "#fff !important",
          },
        },
      },
    },
    {
      header: "Designation",
      accessorKey: "designation",
      muiTableHeadCellProps: {
        sx: {
          background: "#16698A",
          color: "#fff",
          fontWeight: 700,
          "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": {
            color: "#fff !important",
          },
        },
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
      Cell: ({ row }) => {
        return (row?.original?.newsletter_updates == "1" ? "Yes" : "No")
      },
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
      },
    },
    {
      header: "User Status",
      accessorKey: "isActive",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      Cell: ({ row }) =>
        row.original.isActive === 1 || row.original.isActive === true
          ? "Active"
          : "Inactive",
    },
    {
      header: "Plan",
      accessorKey: "subscriptionPlanName",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      Cell: ({ row }) =>
        <span style={{ textTransform: 'capitalize' }}>{row.original.subscriptionPlanName}</span>
    },
    {
      header: "Client Users",
      accessorKey: "client_user_count",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
      },
    },
    {
      header: "Is Admin",
      accessorKey: "isAdmin",
      Cell: ({ row }) =>
        <span style={{ textTransform: 'capitalize' }}>{row.original.isAdmin === false ? 'No' : 'Yes'}</span>,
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
          <Tooltip title="Users List" arrow placement="top">
            <IconButton
              onClick={() => window.open(`/users-list/${row.original.id}`, '_blank')}
              sx={{
                bgcolor: "#16698A",
                color: "#fff",
                width: 30,
                height: 30,
                borderRadius: 2,
                "&:hover": { bgcolor: "#145a77" },
              }}
            >
              <PersonIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Payment History" arrow placement="top">
            <IconButton
              onClick={() => window.open(`/payment-history/${row.original.id}`)}
              sx={{
                bgcolor: "#16698A",
                color: "#fff",
                width: 30,
                height: 30,
                borderRadius: 2,
                "&:hover": { bgcolor: "#145a77" },
              }}
            >
              <HistoryIcon />
            </IconButton>
          </Tooltip>
          {permissions?.add === 1 && <Tooltip title="Save Payment" arrow placement="top">
            <IconButton
              onClick={() => handleOpenPaymentModal(row.original.id)}
              sx={{
                bgcolor: "#16698A",
                color: "#fff",
                width: 30,
                height: 30,
                borderRadius: 2,
                "&:hover": { bgcolor: "#145a77" },
              }}
            >
              <PaymentIcon />
            </IconButton>
          </Tooltip>}
          {permissions?.add === 1 && <Tooltip title="Edit Subscriber" arrow placement="top">
            <IconButton
              sx={{
                bgcolor: "#16698A",
                color: "#fff",
                width: 30,
                height: 30,
                borderRadius: 2,
                "&:hover": { bgcolor: "#145a77" },
              }}
              onClick={() => navigate(`/subscribers/${row.original.id}`)}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>}
          {permissions?.delete === 1 && <Tooltip title="Delete Subscriber" arrow placement="top">
            <IconButton
              sx={{
                bgcolor: "#e53935",
                color: "#fff",
                width: 30,
                height: 30,
                borderRadius: 2,
                "&:hover": { bgcolor: "#b71c1c" },
              }}
              onClick={() => handleDeleteSubscriber(row.original.id)}
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>}
        </Box>
      ),
    },
  ];

  useEffect(() => {
    fetchSubscribers();
    fetchPaymentModes();
    fetchPackages();
  }, []);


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
          Subscriber List
        </Typography>
        <AlertMessage message={alertMessage.message} type={alertMessage.type} />
        <PopupState variant="popover" popupId="demo-popup-menu">
          {(popupState) => (
            <React.Fragment>
              <Button
                variant="contained"
                startIcon={<FileDownloadOutlinedIcon />}
                sx={{
                  background: "#16698A",
                  color: "#fff",
                  fontWeight: 600,
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  textTransform: "none",
                  "&:hover": { background: "#145a77" },
                }}
                {...bindTrigger(popupState)}
              >
                Export Subscribers
              </Button>
              <Menu
                {...bindMenu(popupState)}
                sx={{
                  "& .MuiPaper-root": {
                    minWidth: "200px",
                  },
                }}
              >
                <MenuItem
                  onClick={() => {
                    exportToExcel();
                    popupState.close();
                  }}
                >
                  Excel
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    exportToPDF();
                    popupState.close();
                  }}
                >
                  PDF
                </MenuItem>
              </Menu>
            </React.Fragment>
          )}
        </PopupState>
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
        columns={columns}
        data={filterTableData(subscribers, search, columns)}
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
        enableFullScreenToggle={false}
        enableDensityToggle={false}
        enableHiding={false}
        enableGlobalFilter={false}
      />
      <Dialog
        open={paymentModalOpen}
        onClose={handleClosePaymentModal}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Save Payment</DialogTitle>
        <Formik
          initialValues={{
            paymentMode: "",
            package: "",
            packageName: "",
            amount: "",
            startDate: "",
            endDate: "",
            description: "",
            paymentAttachment: null,
          }}
          validationSchema={paymentValidationSchema}
          onSubmit={handleSavePayment}
          enableReinitialize
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleBlur,
            setFieldValue,
            isSubmitting,
          }) => (
            <Form>
              <DialogContent>
                <FormControl
                  fullWidth
                  margin="normal"
                  required
                  error={!!(touched.paymentMode && errors.paymentMode)}
                >
                  <InputLabel>Payment Mode</InputLabel>
                  <Select
                    name="paymentMode"
                    value={values.paymentMode}
                    label="Payment Mode"
                    onChange={handleChange}
                    onBlur={handleBlur}
                  >
                    {paymentModes.map((mode) => (
                      <MenuItem key={mode.value} value={mode.value}>
                        {mode.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {touched.paymentMode && errors.paymentMode && (
                    <Typography color="error" variant="caption">
                      {errors.paymentMode}
                    </Typography>
                  )}
                </FormControl>
                <TextField
                  fullWidth
                  margin="normal"
                  label="Description"
                  name="description"
                  value={values.description}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={!!(touched.description && errors.description)}
                  helperText={touched.description && errors.description}
                  multiline
                  required
                  minRows={3}
                  maxRows={8}
                  inputProps={{
                    maxLength: 1000,
                    style: { resize: "vertical" },
                  }}
                />
                <Typography variant="caption" sx={{ float: "right", mb: 1 }}>
                  {values.description?.length || 0}/1000
                </Typography>
                <FormControl
                  fullWidth
                  margin="normal"
                  required
                  error={!!(touched.package && errors.package)}
                >
                  <InputLabel>Package</InputLabel>
                  <Select
                    name="package"
                    value={values.package}
                    label="Package"
                    onChange={e => {
                      const selectedValue = e.target.value;
                      setFieldValue("package", selectedValue);
                      const selectedPkg = packages.find(pkg => pkg.value === selectedValue);
                      setFieldValue("packageName", selectedPkg ? selectedPkg.label : "");
                      if (selectedPkg.label == "free") {
                        setFieldValue("amount", 0);
                      }
                      else {
                        setFieldValue("amount", "");
                      }
                    }}
                    onBlur={handleBlur}
                  >
                    {packages.map((pkg) => (
                      <MenuItem key={pkg.value} value={pkg.value}>
                        {pkg.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {touched.package && errors.package && (
                    <Typography color="error" variant="caption">
                      {errors.package}
                    </Typography>
                  )}
                </FormControl>
                <TextField
                  fullWidth
                  margin="normal"
                  required={values.packageName.toLowerCase() !== "free"}
                  label="Amount"
                  name="amount"
                  type="number"
                  value={values.amount}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  slotProps={{
                    input: {
                      min: 0,
                      max: 1000000,
                      step: 0.01,
                      startAdornment: (
                        <InputAdornment position="start">
                          <CurrencyRupeeIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    },
                  }}
                  error={!!(touched.amount && errors.amount)}
                  helperText={touched.amount && errors.amount}
                />
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                    Payment Attachment (max 20MB)
                  </Typography>
                  <input
                    id="paymentAttachment"
                    name="paymentAttachment"
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(event) => {
                      const file = event.currentTarget.files[0];
                      setFieldValue("paymentAttachment", file);
                      if (file) {
                        if (file.type.startsWith("image/")) {
                          const reader = new FileReader();
                          reader.onload = (e) => setAttachmentPreview(e.target.result);
                          reader.readAsDataURL(file);
                        } else if (file.type === "application/pdf") {
                          setAttachmentPreview("pdf");
                        } else {
                          setAttachmentPreview(null);
                        }
                      } else {
                        setAttachmentPreview(null);
                      }
                    }}
                  />
                  {attachmentPreview && (
                    <Box sx={{ mt: 1 }}>
                      {attachmentPreview === "pdf" ? (
                        <Typography variant="body2">PDF file selected</Typography>
                      ) : (
                        <img
                          src={attachmentPreview}
                          alt="Attachment Preview"
                          style={{
                            maxWidth: "100%",
                            maxHeight: 150,
                            borderRadius: 4,
                            border: "1px solid #eee",
                          }}
                        />
                      )}
                    </Box>
                  )}
                  {errors.paymentAttachment && (
                    <Typography color="error" variant="caption">
                      {errors.paymentAttachment}
                    </Typography>
                  )}
                </Box>
                <FormControl fullWidth margin="normal" required>
                  <FormikDatePicker
                    label="Start Date"
                    value={values.startDate}
                    onChange={(newValue) =>
                      setFieldValue("startDate", newValue)
                    }
                    onBlur={handleBlur}
                    textFieldProps={{
                      name: "startDate",
                      error: touched.startDate && Boolean(errors.startDate),
                      helperText: touched.startDate && errors.startDate,
                    }}
                  />
                </FormControl>
                <FormControl fullWidth margin="normal" required>
                  <FormikDatePicker
                    label="End Date"
                    value={values.endDate}
                    minDate={values.startDate || undefined}
                    onChange={(newValue) => setFieldValue("endDate", newValue)}
                    onBlur={handleBlur}
                    textFieldProps={{
                      name: "endDate",
                      error: touched.endDate && Boolean(errors.endDate),
                      helperText: touched.endDate && errors.endDate,
                    }}
                  />
                </FormControl>
              </DialogContent>
              <DialogActions>
                <Button
                  onClick={handleClosePaymentModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  type="submit"
                  disabled={isSubmitting}
                >
                  Save
                </Button>
              </DialogActions>
            </Form>
          )}
        </Formik>
      </Dialog>
    </Box>
  );
};

export default Subscribers;
