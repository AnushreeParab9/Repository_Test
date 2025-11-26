import React, { useEffect, useState } from "react";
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
  AddCircleOutline as AddCircleOutlineIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Security as SecurityIcon,
} from "@mui/icons-material";

// Import Material React Table
import { MaterialReactTable } from "material-react-table";

// Import sweetalert component(s)
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

import { useNavigate } from "react-router";
import { deleteRequest, getRequest } from "../../../utils/http";
import AlertMessage from "../../../components/AlertMessage";
import { ALERT_DEFULT } from "../../../utils/constants";
import { usePagePermission } from "../../../hooks/usePermissions";
const Roles = () => {
  const navigate = useNavigate();
  const MySwal = withReactContent(Swal);

  const permisssions = usePagePermission();

  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState("");
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });

  // Fetch roles from the API
  const fetchRoles = async () => {
    try {
      const response = await getRequest("get-roles");
      setRoles(response?.data?.data || []);
    } catch (error) {
      console.error("Error fetching roles: ", error);
    }
  };

  const handleDeleteRole = (id) => {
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
        deleteRole(id);
        MySwal.close();
      }
    });
  };

  const deleteRole = async (id) => {
    try {
      const response = await deleteRequest(`delete-role/${id}`);

      if (response?.status === 200) {
        setRoles((prevRoles) => prevRoles.filter((role) => role.id !== id));

        setAlertMessage({
          message: "Role deleted successfully!",
          type: "success",
        });
      } else {
        setAlertMessage({
          message: "Failed to delete role.",
          type: "error",
        });
      }
      resetAlertMessage();
    } catch (error) {
      console.error("Error deleting role: ", error);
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
      header: "Role Name",
      accessorKey: "roleName",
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
      header: "Actions",
      accessorKey: "actions",
      enableSorting: false,
      enableColumnFilter: false,
      size: 120,
      Cell: ({ row }) => (
        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
          {permisssions?.add === 1 &&
            <Tooltip title="Manage Permissions" arrow placement="top">
              <IconButton
                onClick={() => navigate(`/roles/${row.original.id}`)}
                sx={{
                  bgcolor: "#16698A",
                  color: "#fff",
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  "&:hover": { bgcolor: "#145a77" },
                }}
              >
                <SecurityIcon />
              </IconButton>
            </Tooltip>
          }
          {permisssions?.delete === 1 && <Tooltip title="Delete Role" arrow placement="top">
            <IconButton
              onClick={() => handleDeleteRole(row.original.id)}
              sx={{
                bgcolor: "#e53935",
                color: "#fff",
                width: 40,
                height: 40,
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
    fetchRoles();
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
          Roles List
        </Typography>
        <AlertMessage message={alertMessage.message} type={alertMessage.type} />
        {permisssions?.add === 1 && <Button
          variant="contained"
          startIcon={<AddCircleOutlineIcon />}
          onClick={() => navigate("/roles/create")}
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
          Add Role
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
        columns={(permisssions?.add === 1 || permisssions?.delete === 1) ? columns : columns?.filter(col => col.header != "Actions")}
        data={
          search && search.length > 0
            ? roles.filter(
              (r) =>
                r.roleName.toLowerCase().includes(search.toLowerCase()) ||
                (r.roleDisplayName &&
                  r.roleDisplayName
                    .toLowerCase()
                    .includes(search.toLowerCase()))
            )
            : roles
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

export default Roles;
