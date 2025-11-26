import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Tooltip,
  TextField,
  InputAdornment,
  IconButton,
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
import { usePagePermission } from "../../hooks/usePermissions"


const Banners = () => {
  const navigate = useNavigate();
  const MySwal = withReactContent(Swal);

  const permissions = usePagePermission();

  const [banners, setBanners] = useState([]);
  const [search, setSearch] = useState("");
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });
  const [dataLoading, setDataLoading] = useState(false)

  const fetchBanners = async () => {
    try {
      setDataLoading(true)
      const response = await getRequest("banners");
      setBanners(response?.data?.data || []);
    } catch (error) {
      console.error("Error fetching banners: ", error);
      setAlertMessage({
        message: "Failed to fetch data.",
        type: "error",
      });
    }
    finally {
      setDataLoading(false)
    }
  };

  const handleDeleteBanner = (id) => {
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
        deleteBanner(id);
        MySwal.close();
      }
    });
  };

  const deleteBanner = async (id) => {
    try {
      const response = await deleteRequest(`banners/${id}`);

      if (response?.status === 200) {
        setBanners((prevBanners) => prevBanners.filter((banner) => banner.id !== id));
        setAlertMessage({
          message: "Banner deleted successfully!",
          type: "success",
        });
      } else {
        setAlertMessage({
          message: "Failed to delete banner.",
          type: "error",
        });
      }

      resetAlertMessage();
    } catch (error) {
      console.error("Error deleting banner: ", error);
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
      header: "Image",
      enableSorting: false,
      accessorKey: "imageUrl",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      Cell: ({ row }) => (<img width={'50px'} style={{ borderRadius: '4px' }} src={row.original.imageUrl} />)
    },
    {
      header: "Heading",
      accessorKey: "heading",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
    },
    {
      header: "Sub Heading",
      accessorKey: "subheading",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
    },
    {
      header: "Text Color",
      accessorKey: "textColor",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
    },
    {
      header: "Status",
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
              onClick={() => navigate(`/banners/${row.original.id}`)}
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
            </IconButton></Tooltip>}
          {permissions?.delete === 1 && <Tooltip title="Delete">
            <IconButton
              onClick={() => handleDeleteBanner(row.original.id)}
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
    fetchBanners();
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
          Banner List
        </Typography>
        <AlertMessage message={alertMessage.message} type={alertMessage.type} />
        {permissions?.add === 1 && <Button
          variant="contained"
          startIcon={<AddCircleOutlineIcon />}
          onClick={() => navigate("/banners/create")}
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
          Add Banner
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
          if (!search) return banners;
          const s = search.toLowerCase();
          return banners.filter((u) =>
            [u.heading, u.subheading, u.textColor]
              .map((v) => (v || "").toLowerCase())
              .some((v) => v.includes(s))
          );
        })()}
        state={{
          isLoading: dataLoading
        }}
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

export default Banners;
