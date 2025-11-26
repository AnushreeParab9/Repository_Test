import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Tooltip,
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
import { sortingDateFn } from "../../utils/common";
import { usePagePermission } from "../../hooks/usePermissions"


const Events = () => {
  const navigate = useNavigate();
  const MySwal = withReactContent(Swal);
  const permissions = usePagePermission();
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [alertMessage, setAlertMessage] = useState({ ...ALERT_DEFULT });
  const [dataLoading, setDataLoading] = useState(false)

  const fetchEvents = async () => {
    try {
      setDataLoading(true)
      const response = await getRequest("events");
      const rawData = response?.data?.data || [];

      // Map over the raw data and add transformed fields
      const transformedData = rawData.map((event) => ({
        ...event,
        eventStartDateFormatted: event.eventStartDate
          ? new Date(event.eventStartDate).toLocaleDateString()
          : "-",
        eventEndDateFormatted: event.eventEndDate
          ? new Date(event.eventEndDate).toLocaleDateString()
          : "-",
        isActiveFormatted:
          event.isActive === 1 || event.isActive === true ? "Active" : "InActive",
        isPastEventFormatted:
          event.isPastEvent === 1 || event.isPastEvent === true ? "Yes" : "No",
      }));

      setEvents(transformedData);
    } catch (error) {
      if (error?.status !== 500) {
        setAlertMessage({
          message: error?.error || 'Error in fetching data.',
          type: 'error'
        })
      } else {
        setAlertMessage({
          message: 'Something went wrong while fetching data.',
          type: 'error'
        })
      }
      console.error("Error fetching events: ", error);
    }
    finally {
      setDataLoading(false)
    }
  };

  const handleDeleteEvent = (id) => {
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
        deleteEvent(id);
        MySwal.close();
      }
    });
  };

  const deleteEvent = async (id) => {
    try {
      const response = await deleteRequest(`events/${id}`);
      if (response?.status === 200) {
        setEvents((prev) => prev.filter((event) => event.id !== id));
        setAlertMessage({
          message: "Event deleted successfully!",
          type: "success",
        });
      } else {
        setAlertMessage({
          message: "Failed to delete event.",
          type: "error",
        });
      }
      resetAlertMessage();
    } catch (error) {
      console.error("Error deleting event: ", error);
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
      size: 60,
      enableSorting: false,
      accessorKey: "eventImagePath",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      Cell: ({ row }) => (
        <img
          src={row.original.eventImagePath}
          alt="event"
          width="50px"
          style={{ borderRadius: "4px", objectFit: "cover" }}
        />
      ),
    },
    {
      header: "Heading One",
      size: 100,
      accessorKey: "headingOne",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
    },
    {
      header: "Heading Two",
      size: 100,
      accessorKey: "headingTwo",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
    },
    {
      header: "Heading Three",
      size: 100,
      accessorKey: "headingThree",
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
      Cell: ({ row }) => {
        const [expanded, setExpanded] = useState(false);
        const fullText = row.original.description || "";
        const isLong = fullText.length > 200;

        const displayedText = expanded || !isLong
          ? fullText
          : fullText.slice(0, 200) + "...";

        return (
          <span
            style={{
              display: 'block',
              maxWidth: 500,
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
            }}
          >
            {displayedText}
            {isLong && (
              <span
                onClick={() => setExpanded(!expanded)}
                style={{
                  color: '#1976d2',
                  cursor: 'pointer',
                  fontWeight: 500,
                  marginLeft: 5,
                }}
              >
                {expanded ? " Show less" : " Read more"}
              </span>
            )}
          </span>
        );
      }
    },

    {
      header: "Event Type",
      accessorKey: "eventType",
      size: 50,
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700, },
      },
    },
    {
      header: "Start Date",
      size: 50,
      accessorKey: "eventStartDateFormatted",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      enableSorting: true,
      sortingFn: sortingDateFn,
    },
    {
      header: "End Date",
      size: 50,
      accessorKey: "eventEndDateFormatted",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      enableSorting: true,
      sortingFn: sortingDateFn,
    },
    {
      header: "Start Time",
      size: 30,
      accessorKey: "eventStartTime",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      Cell: ({ row }) => row.original.eventStartTime || "-",
    },
    {
      header: "End Time",
      size: 30,
      accessorKey: "eventEndTime",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      Cell: ({ row }) => row.original.eventEndTime || "-",
    },
    {
      header: "Status",
      size: 50,
      accessorKey: "isActiveFormatter",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      Cell: ({ row }) => (row.original.isActive === 1 || row.original.isActive === true ? "Active" : "InActive"),
    },
    {
      header: "Is Past Event",
      size: 50,
      accessorKey: "isPastEventFormatter",
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
      Cell: ({ row }) => (row.original.isPastEvent === 1 || row.original.isPastEvent === true ? "Yes" : "No"),
    },
    {
      header: "Actions",
      accessorKey: "actions",
      enableSorting: false,
      enableColumnFilter: false,
      size: 100,
      Cell: ({ row }) => (
        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
          {permissions?.add === 1 && <Tooltip title="Edit">
            <IconButton
              onClick={() => navigate(`/events/${row.original.id}`)}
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
          {permissions?.delete === 1 && < Tooltip title="Delete">
            <IconButton
              onClick={() => handleDeleteEvent(row.original.id)}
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

  useEffect(() => {
    fetchEvents();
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
          Event List
        </Typography>
        <AlertMessage message={alertMessage.message} type={alertMessage.type} />
        {permissions?.add === 1 && <Button
          variant="contained"
          startIcon={<AddCircleOutlineIcon />}
          onClick={() => navigate("/events/create")}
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
          Add Event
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
          if (!search) return events;
          const s = search.toLowerCase();
          return events.filter((event) =>
            Object.values(event).some(
              (value) =>
                typeof value === "string" &&
                value.toLowerCase().includes(s)
            )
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

export default Events;
