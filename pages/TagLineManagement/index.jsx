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
  Edit as EditIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { MaterialReactTable } from "material-react-table";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

import { useNavigate } from "react-router";
import { deleteRequest, getRequest } from "../../utils/http";
import AlertMessage from "../../components/AlertMessage";
import { ALERT_DEFULT } from "../../utils/constants";
import { sortingNumberFn } from "../../utils/common";
import { usePagePermission } from "../../hooks/usePermissions"

const TaglineManagement = () => {
  const navigate = useNavigate();
  const MySwal = withReactContent(Swal);
  const permissions = usePagePermission();
  const [taglines, setTaglines] = useState([]);
  const [search, setSearch] = useState("");
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });

  // Fetch taglines from the API
  const fetchTaglines = async () => {
    try {
      const response = await getRequest("taglines");
      setTaglines(response?.data?.data || []);
    } catch (error) {
      console.error("Error fetching taglines: ", error);
    }
  };

  const handleDeleteTagline = (id) => {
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
        deleteTagline(id);
        MySwal.close();
      }
    });
  };

  const deleteTagline = async (id) => {
    try {
      const response = await deleteRequest(`taglines/${id}`);

      if (response?.status === 200) {
        setTaglines((prevUsers) => prevUsers.filter((user) => user.id !== id));
        setAlertMessage({
          message: "Tagline deleted successfully!",
          type: "success",
        });
      } else {
        setAlertMessage({
          message: "Failed to delete Tagline.",
          type: "error",
        });
      }

      resetAlertMessage();
    } catch (error) {
      console.error("Error deleting Tagline: ", error);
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
      header: "Icon",
      enableSorting: false,
      accessorKey: "icon",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      Cell: ({ row }) => (<img width={'50px'} style={{ borderRadius: '4px' }} src={row.original.icon} />)
    },
    {
      header: "Percentage",
      accessorKey: "percentage",
      enableSorting: true,
      sortingFn: sortingNumberFn,
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
    },
    {
      header: "Unit",
      accessorKey: "unit",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
    },
    {
      header: "Description",
      accessorKey: "description",
      size: 300,
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      Cell: ({ row }) => (
        <span
          style={{
            display: 'block',
            maxWidth: 300,
            whiteSpace: 'normal',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
          }}
        >
          {row.original.description}
        </span>
      ),
    },
    {
      header: "isActive",
      accessorKey: "isActive",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      Cell: ({ row }) => (row.original.isActive === 1 || row.original.isActive === true ? "Active" : "InActive"),
    },
    {
      header: "Actions",
      accessorKey: "actions",
      enableSorting: false,
      enableColumnFilter: false,
      size: 120,
      Cell: ({ row }) => (
        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
          {permissions?.add === 1 && <Tooltip title="Edit">
            <IconButton
              onClick={() => navigate(`/taglines/${row.original.id}`)}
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

          {permissions?.delete === 1 && <Tooltip title="Delete">
            <IconButton
              onClick={() => handleDeleteTagline(row.original.id)}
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

  useEffect(() => {
    fetchTaglines();
  }, []);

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
          Tagline List
        </Typography>
        <AlertMessage message={alertMessage.message} type={alertMessage.type} />
        {permissions?.add === 1 && <Button
          variant="contained"
          startIcon={<AddCircleOutlineIcon />}
          onClick={() => navigate("/taglines/create")}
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
          Add Tagline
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
        data={(() => {
          if (!search) return taglines;
          const s = search.toLowerCase();
          return taglines.filter((u) =>
            [u.attachement, u.discription, u.percentage]
              .map((v) => (v || "").toLowerCase())
              .some((v) => v.includes(s))
          );
        })()}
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
        enableFullScreenToggle={false}
        enableDensityToggle={false}
        enableHiding={false}
        enableGlobalFilter={false}
      />
    </Box>
  );
};

export default TaglineManagement;
