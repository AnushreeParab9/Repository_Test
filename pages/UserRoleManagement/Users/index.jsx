/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import {
  AddCircleOutline as AddCircleOutlineIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { MaterialReactTable } from "material-react-table";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";

import { useNavigate } from "react-router";
import { deleteRequest, getRequest, postRequest } from "../../../utils/http";
import AlertMessage from "../../../components/AlertMessage";
import { ALERT_DEFULT } from "../../../utils/constants";
import { filterTableData } from "../../../utils/common";
import { usePagePermission } from "../../../hooks/usePermissions";
const paymentValidationSchema = Yup.object().shape({
  paymentMode: Yup.string().required("Required"),
  amount: Yup.number()
    .typeError("Invalid amount")
    .required("Required")
    .positive("Invalid amount")
    .max(1000000, "Amount must be less than or equal to 1000000")
    .test(
      "max-2-decimals",
      "Amount can have up to 2 decimal places",
      (value) =>
        value === undefined ||
        value === null ||
        /^\d+(\.\d{1,2})?$/.test(String(value))
    ),
  package: Yup.string().required("Package is required"),
  startDate: Yup.date().required("Start date is required"),
  endDate: Yup.date().required("End date is required"),
});

const Users = () => {
  const navigate = useNavigate();
  const MySwal = withReactContent(Swal);

  const permissions = usePagePermission()

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });
  const [paymentModes, setPaymentModes] = useState([]);
  const [packages, setPackages] = useState([]);



  // Fetch users from the API
  const fetchUsers = async () => {
    try {
      const response = await getRequest("getUsers");
      setUsers(response?.data?.data || []);
    } catch (error) {
      console.error("Error fetching users: ", error);
    }
  };

  const fetchPaymentModes = async () => {
    try {
      const response = await getRequest("payment/get-payment-mode");
      const data = response?.data?.data || response?.data || [];
      if (Array.isArray(data)) {
        setPaymentModes(
          data
            .filter((mode) => mode.isActive)
            .map((mode) => ({
              value: mode.payment_mode,
              label: mode.payment_mode,
            }))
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

  const handleDeleteUser = (id) => {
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
        deleteUser(id);
        MySwal.close();
      }
    });
  };

  const deleteUser = async (id) => {
    try {
      const response = await deleteRequest(`delete-user/${id}`);

      if (response?.status === 200) {
        setUsers((prevUsers) => prevUsers.filter((user) => user.id !== id));
        setAlertMessage({
          message: "User deleted successfully!",
          type: "success",
        });
      } else {
        setAlertMessage({
          message: "Failed to delete user.",
          type: "error",
        });
      }

      resetAlertMessage();
    } catch (error) {
      console.error("Error deleting user: ", error);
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
      header: "Role",
      accessorKey: "role",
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
      header: "Status",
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
      header: "Actions",
      accessorKey: "actions",
      enableSorting: false,
      enableColumnFilter: false,
      size: 120,
      Cell: ({ row }) => (
        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
          {permissions?.add === 1 && <Tooltip title="Edit User" arrow placement="top">
            <IconButton
              onClick={() => navigate(`/users/${row.original.id}`)}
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
          </Tooltip>}
          {permissions?.delete === 1 && <Tooltip title="Delete User" arrow placement="top">
            <IconButton
              onClick={() => handleDeleteUser(row.original.id)}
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
          </Tooltip>}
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

  useEffect(() => {
    fetchUsers();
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
          User List
        </Typography>
        <AlertMessage message={alertMessage.message} type={alertMessage.type} />
        {permissions?.add === 1 && <Button
          variant="contained"
          startIcon={<AddCircleOutlineIcon />}
          onClick={() => navigate("/users/create")}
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
          Add User
        </Button>}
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
        data={filterTableData(users, search, columns)}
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
          sx: { fontWeight: 700 },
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
    </Box>
  );
};

export default Users;
