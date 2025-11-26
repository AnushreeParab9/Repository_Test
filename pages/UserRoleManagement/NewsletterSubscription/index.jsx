import React, { useState, useEffect } from "react";

import { getRequest } from "../../../utils/http";

import { MaterialReactTable } from "material-react-table";

import { FileDownload, Search as SearchIcon } from "@mui/icons-material";

import { Box, Typography, TextField, InputAdornment, Button } from "@mui/material";
import * as XLSX from "xlsx";


//subscribe-newsletter-list

const NewsletterSubscription = () => {

  const [newsletter, setNewsletter] = useState([]);
  const [search, setSearch] = React.useState("");

  // Fetch newsletter list from the API
  const fetchNewsletterSubscription = async () => {
    try {
      const response = await getRequest("subscribe-newsletter-list");
      setNewsletter(response?.data?.data || []);
    } catch (error) {
      console.error("Error fetching sectors: ", error);
    }
  };

  useEffect(() => {
    fetchNewsletterSubscription();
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

  // format time for table
  const formatTime = (isoString) => {
    const date = new Date(isoString);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes() + 1).padStart(2, '0');

    const finalTime = `${hours}:${minutes}`;

    return finalTime;
  };
  // format time for table

  function formatDateTime(isoString) {
    if (!isoString) return "";

    const date = new Date(isoString);

    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-based
    const yyyy = date.getFullYear();

    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${dd}-${mm}-${yyyy} ${hours}:${minutes}`;
  }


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
      header: "E-mail ID",
      accessorKey: "emailID",
      size: 60,
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
    },
    {
      header: "Created at",
      accessorKey: "created_at",
      size: 60,
      Cell: ({ renderedCellValue }) => (
        formatDateTime(renderedCellValue)
      ),
      muiTableHeadCellProps: {
        sx: { background: "#16698A", color: "#fff", fontWeight: 700 },
      },
    },
  ]

  const exportToExcel = () => {
    // Define the columns you want to export with custom names
    const columns = [
      { field: "emailID", header: "Email Id" },
      { field: "created_at", header: "Created At", transform: (value) => formatDateTime(value) },
    ];

    // Transform the data to include only selected columns with custom headers
    const excelData = newsletter.map((newsletter) => {
      const row = {};
      columns.forEach((col) => {
        row[col.header] = col.transform
          ? col.transform(newsletter[col.field])
          : newsletter[col.field] || "-";
      });

      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "List");

    XLSX.writeFile(workbook, `Newsletter Subscribers List.xlsx`);
  };
  return (

    <Box sx={{ mb: 2 }}>

      {/* top bar */}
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
          Newsletter Subscription
        </Typography>
      </Box>
      {/* top bar */}

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', justifyContent: 'flex-end', mb: 2 }}>
        {/* Export to excel */}

        <Button variant="contained" onClick={exportToExcel} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', }}>Export to Excel <FileDownload /> </Button>

        {/* search */}
        <Box sx={{ maxWidth: 300 }}>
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
      </Box>

      <MaterialReactTable
        columns={columns}
        data={
          search && search.length > 0
            ? newsletter.filter(
              (newsletter) =>
                newsletter?.emailID
                  ?.toLowerCase()
                  ?.includes(search.toLowerCase()) ||
                newsletter?.created_at
                  ?.toLowerCase()
                  ?.includes(search.toLowerCase())
            )
            : newsletter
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
  )
};

export default NewsletterSubscription;