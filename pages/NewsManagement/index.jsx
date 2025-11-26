import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  Tooltip,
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

const News = () => {
  const navigate = useNavigate();
  const MySwal = withReactContent(Swal);

  const [news, setNews] = useState([]);
  const [search, setSearch] = useState("");
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });
  const permissions = usePagePermission();


  const fetchNews = async () => {
    try {
      const response = await getRequest("news");
      setNews(response?.data?.data || []);
    } catch (error) {
      console.error("Error fetching news: ", error);
    }
  };

  const handleDeleteNews = (id) => {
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
        deleteNews(id);
        MySwal.close();
      }
    });
  };

  const deleteNews = async (id) => {
    try {
      const response = await deleteRequest(`news/${id}`);

      if (response?.status === 200) {
        setNews((prevNews) => prevNews.filter((news) => news.id !== id));
        setAlertMessage({
          message: "news deleted successfully!",
          type: "success",
        });
      } else {
        setAlertMessage({
          message: "Failed to delete news.",
          type: "error",
        });
      }

      resetAlertMessage();
    } catch (error) {
      console.error("Error deleting news: ", error);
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
      accessorKey: "image",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      Cell: ({ row }) => (

        <img width={'50px'} style={{ borderRadius: '4px' }} src={row.original.image} />

      ),
    },
    {
      header: "Title",
      accessorKey: "title",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
    },
    {
      header: "Description",
      accessorKey: "description",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
    },
    {
      header: "News Date",
      accessorKey: "newsDate",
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
          {permissions?.add === 1 &&
            <Tooltip title="Edit">
              <IconButton
                onClick={() => navigate(`/news/${row.original.id}`)}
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
              onClick={() => handleDeleteNews(row.original.id)}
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
    fetchNews();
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
          News List
        </Typography>
        <AlertMessage message={alertMessage.message} type={alertMessage.type} />
        {permissions?.add === 1 && <Button
          variant="contained"
          startIcon={<AddCircleOutlineIcon />}
          onClick={() => navigate("/news/create")}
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
          Add News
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
          if (!search) return news;
          const s = search.toLowerCase();
          return news.filter((u) =>
            [u.title, u.description, u.newsDate]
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

export default News;
