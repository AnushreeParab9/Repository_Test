import React, { useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Tooltip,
  IconButton
} from "@mui/material";
import { Search as SearchIcon, Visibility as ViewIcon } from "@mui/icons-material";

import { MaterialReactTable } from "material-react-table";

import { getRequest } from "../../../utils/http";

import { ALERT_DEFULT } from "../../../utils/constants";

import AlertMessage from "../../../components/AlertMessage";

const PaymentHistory = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [userHistory, setUserHistory] = React.useState({});
  const [search, setSearch] = React.useState("");

  const fetchHistory = async () => {
    try {
      const response = await getRequest(`payment/user-subscription-history/${id}`);
      const currData=response?.data?.data || [];
      setUserHistory(currData);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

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

  // Capitalize first character of string
function capitalizeFirstChar(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
  // Capitalize first character of string

  // table columns
  const columns = [
    {
      header: "Sr. No.",
      accessorKey: "id",
      size: 60,
      Cell: ({ row }) => row.index + 1,
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
        "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": {
            color: "#fff !important",
        },
      },
    },
    {
      header: "Payment Mode",
      accessorKey: "paymentModeName",
      size: 60,
      Cell: ({ renderedCellValue }) => (
        capitalizeFirstChar(renderedCellValue)
      ),
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
        "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": {
            color: "#fff !important",
        },
      },
    },
    {
      header: "Amount (in INR)",
      accessorKey: "amount",
      size: 60,
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
        "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": {
            color: "#fff !important",
        },
      },
    },
    {
      header: "Description",
      accessorKey: "description",
      size: 60,
      Cell: ({ renderedCellValue }) => (
        capitalizeFirstChar(renderedCellValue)
      ),
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
        "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": {
            color: "#fff !important",
        },
      },
    },
    {
      header: "Subscription Plan",
      accessorKey: "subscriptionPlanName",
      size: 60,
      Cell: ({ renderedCellValue }) => (
        capitalizeFirstChar(renderedCellValue)
      ),
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
        "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": {
            color: "#fff !important",
        },
      },
    },
    {
      header: "Start Date",
      accessorKey: "startDate",
      size: 60,
      Cell: ({ renderedCellValue }) => (
        formatDate(renderedCellValue)
      ),
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
        "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": {
            color: "#fff !important",
        },
      },
    },
    {
      header: "End Date",
      accessorKey: "endDate",
      size: 60,
      Cell: ({ renderedCellValue }) => (
        formatDate(renderedCellValue)
      ),
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
        "& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon": {
            color: "#fff !important",
        },
      },
    },
    {
      header: "View Attachment",
      accessorKey: "attachmentPath",
      size: 60,
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 600 },
      },
      Cell: ({ row }) => (
        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
          <Tooltip title="View Attachment" arrow placement="top">
            <IconButton
              sx={{
                bgcolor: "#16698A",
                color: "#fff",
                width: 30,
                height: 30,
                borderRadius: 2,
                "&:hover": { bgcolor: "#145a77" },
              }}
              onClick={() => window.open(row.original.attachmentPath, '_blank')}
            >
              <ViewIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ]
  // table columns

  return (
    <Box>
      {/* Top Bar */}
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
          Payment History List
        </Typography>
      </Box>
      {/* Top Bar */}

      {/* search */}
      <Box sx={{ mb: 2, maxWidth: 300, ml: "auto" }}>
        <TextField
          size="small"
          placeholder="Search"
          //value={search}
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
      {/* search */}

      <MaterialReactTable
        columns={columns}
        data={
          search && search.length > 0
            ? userHistory.filter(
              (userHistory) =>
                userHistory?.amount
                  ?.toLowerCase()
                  ?.includes(search.toLowerCase()) ||
                userHistory?.description
                  ?.toLowerCase()
                  ?.includes(search.toLowerCase()) ||
                userHistory?.startDate
                  ?.toLowerCase()
                  ?.includes(search.toLowerCase()) ||
                userHistory?.endDate
                  ?.toLowerCase()
                  ?.includes(search.toLowerCase())
            )
            : userHistory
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
          sx: { fontWeight: 600 },
        }}
        initialState={{
          pagination: { pageSize: 5 },
        }}
        enableColumnActions={false}
        enableColumnFilters={false}
        enableSorting={false}
        enableFullScreenToggle={false}
        enableDensityToggle={false}
        enableHiding={false}
        enableGlobalFilter={false}
      />
    </Box>
  );
};

export default PaymentHistory;