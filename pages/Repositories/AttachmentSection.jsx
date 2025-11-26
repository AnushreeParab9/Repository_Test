import React, { useEffect, useMemo, useCallback } from "react";
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Stack,
  Autocomplete,
  Checkbox,
} from "@mui/material";
import { Add as AddIcon, Delete as DeleteIcon, UploadFile as UploadFileIcon } from "@mui/icons-material";
import { FieldArray } from "formik";
import TextField from "@mui/material/TextField";


import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';


const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;
// Memoized table row component to prevent unnecessary re-renders
const AttachmentRow = React.memo(({
  att,
  idx,
  touched,
  errors,
  handleChange,
  handleBlur,
  handleSingleFileChange,
  onRemove,
  setFieldValue,
  setFieldTouched,
  documentLen,
  sectorsData,
  packagesData,
  validateField,
  submitCount
}) => {
  const handleRemoveClick = useCallback(() => {
    // if (documentLen > 1) {
    onRemove(idx);
    // }
  }, [idx, onRemove]);

  const handleFileChange = useCallback((e) => {
    handleSingleFileChange(e, setFieldValue, idx);
  }, [handleSingleFileChange, setFieldValue, idx]);

  return (
    <TableRow sx={{ '& td': { verticalAlign: 'top', textAlign: 'left' } }}>
      <TableCell>
        <Stack direction="column" alignItems="start" spacing={1}>
          {/* Show upload button only if no file is selected */}
          {!att.file && (
            <Box
              component="label"
              sx={{
                minWidth: 0,
                p: 0,
                ml: 1,
                display: 'flex',
                justifyContent: 'start',
                height: '100%',
                alignItems: 'start',
                flexDirection: 'column',
              }}
              title="Upload/Replace File"
            >
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, border: '1px dashed #ccc', p: 0.2, borderRadius: 1, cursor: 'pointer' }}>
                  <Typography sx={{ fontSize: "0.8rem" }}>Choose File</Typography> <UploadFileIcon fontSize="small" color="primary" />
                </Box>
                <input
                  type="file"
                  hidden
                  accept=".pdf,.doc,.docx,.xls,.xlsx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  onChange={handleFileChange}
                />
              </Box>
              {submitCount > 0 && errors.attachments?.[idx]?.file && (
                <Typography color="error" sx={{ textTransform: 'capitalize', fontSize: '0.7rem' }}>
                  {typeof errors.attachments[idx].file === "string"
                    ? "File is required"
                    : "File or attachment link is required"}
                </Typography>
              )}
            </Box>
          )}
          {(att.documentPath && !att.file) && <Typography variant="body2" color="textPrimary">OR</Typography>}

          {att.file ? (
            <>
              <Typography variant="body2" >{att.file.name}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="body2" color="error">Remove</Typography> <IconButton
                  size="small"
                  color="error"
                  onClick={() => {
                    setFieldValue(`attachments[${idx}].file`, '')
                    setFieldValue(`attachments[${idx}].documentName`, '')
                    setFieldTouched(`attachments[${idx}].file`, true, true);
                  }}
                  title="Remove file"
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            </>
          ) : att.documentPath ? (
            <a
              href={att.documentPath}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'underline', color: '#16698A', fontSize: '0.8rem' }}
            >
              {att.documentName || 'View File'}
            </a>
          ) : (
            ''
          )}
        </Stack>
      </TableCell>
      <TableCell>
        <TextField
          name={`attachments[${idx}].documentName`}
          sx={{ minWidth: 200 }}
          value={att.documentName}
          onChange={handleChange}
          onBlur={handleBlur}
          size="small"
          multiline
          rows={2}
          fullWidth
          error={submitCount > 0 && Boolean(
            errors.attachments?.[idx]?.documentName
          )}
          helperText={
            submitCount > 0 && errors.attachments?.[idx]?.documentName
          }
        />
      </TableCell>
      <TableCell>
        <TextField
          name={`attachments[${idx}].tags`}
          sx={{ minWidth: 200 }}
          value={att.tags}
          onChange={handleChange}
          onBlur={handleBlur}
          size="small"
          multiline
          rows={2}
          fullWidth
          error={submitCount > 0 && Boolean(
            errors.attachments?.[idx]?.tags
          )}
          helperText={
            submitCount > 0 && errors.attachments?.[idx]?.tags
          }
        />
      </TableCell>
      <TableCell>
        <TextField
          sx={{ minWidth: 200 }}
          name={`attachments[${idx}].abstract`}
          value={submitCount > 0 ? att?.abstract?.slice(0, 40) : att.abstract}
          onChange={handleChange}
          onBlur={handleBlur}
          size="small"
          multiline
          rows={2}
          fullWidth
          error={submitCount > 0 && Boolean(
            errors.attachments?.[idx]?.abstract
          )}
          helperText={
            submitCount > 0 && errors.attachments?.[idx]?.abstract
          }

        />
      </TableCell>
      <TableCell>
        <Autocomplete
          multiple
          limitTags={2}
          value={
            (att?.sector_IDs || []).map((id) =>
              sectorsData?.sectors?.find((opt) => opt.id === id)
            ).filter(Boolean)
          }
          id="multiple-limit-tags"
          size="small"
          name={`attachments[${idx}].sector_IDs`}
          onChange={(_, newValue) => {
            const selectedIds = newValue.map((option) => option.id);
            setFieldValue(`attachments[${idx}].sector_IDs`, selectedIds);
            validateField(`attachments[${idx}].sector_IDs`);
          }}
          onBlur={handleBlur}
          loading={sectorsData?.sectorsLoading}
          disableCloseOnSelect
          sx={{ width: 200 }}
          options={sectorsData?.sectors}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={(props, option, { selected }) => {
            const { key, ...optionProps } = props;
            return (
              <li key={key} {...optionProps}>
                <Checkbox
                  icon={icon}
                  checkedIcon={checkedIcon}
                  style={{ marginRight: 8 }}
                  checked={selected}
                  sx={{ textTransform: 'capitalize' }}
                />
                {option?.name || ""}
              </li>
            );
          }}
          getOptionLabel={(option) => option?.name}
          renderInput={(params) =>
            <TextField
              {...params}
              size="small"
              fullWidth
              // multiline
              rows={2}
              sx={{ textTransform: 'capitalize' }}
              error={submitCount > 0 && Boolean(errors.attachments?.[idx]?.sector_IDs)}
              helperText={submitCount > 0 && errors.attachments?.[idx]?.sector_IDs}
            />
          }
        />
      </TableCell>
      <TableCell>
        <TextField
          sx={{ minWidth: 200 }}
          name={`attachments[${idx}].referenceUrl`}
          value={submitCount > 0 ? att?.referenceUrl?.slice(0, 40) : att.referenceUrl}
          onChange={handleChange}
          onBlur={handleBlur}
          size="small"
          multiline
          rows={2}
          fullWidth
          error={submitCount > 0 && Boolean(
            errors.attachments?.[idx]?.referenceUrl
          )}
          helperText={
            submitCount > 0 && errors.attachments?.[idx]?.referenceUrl
          }

        />
      </TableCell>
      <TableCell>
        <Autocomplete
          name={`attachments[${idx}].subscriptionPlan_ID`}
          size="small"
          value={packagesData?.packages?.find(option => option.id === att.subscriptionPlan_ID) || null}
          onChange={(event, newValue) => {
            setFieldValue(`attachments[${idx}].subscriptionPlan_ID`, newValue ? newValue.id : "");
            validateField(`attachments[${idx}].subscriptionPlan_ID`);
          }}
          onBlur={handleBlur}
          sx={{ width: 150 }}
          loading={packagesData?.packagesLoading}
          options={packagesData?.packages || []}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          getOptionLabel={(option) => option?.accessType || ""}
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              fullWidth
              error={submitCount > 0 && Boolean(errors.attachments?.[idx]?.subscriptionPlan_ID)}
              helperText={submitCount > 0 && errors.attachments?.[idx]?.subscriptionPlan_ID}
            />
          )}
          renderOption={(props, option) => {
            const { key, ...optionProps } = props;
            return (
              <li {...optionProps} key={key} style={{ textTransform: 'capitalize' }}>
                {option?.accessType || ""}
              </li>
            );
          }}
        />
      </TableCell>
      {/* {documentLen > 1 && (  */}
      <TableCell align="center">
        <IconButton color="error" onClick={handleRemoveClick}>
          <DeleteIcon />
        </IconButton>
      </TableCell>
      {/* )} */}
    </TableRow>
  );
});

AttachmentRow.displayName = 'AttachmentRow';


const AttachmentSection = React.memo(({
  values,
  errors,
  touched,
  fileErrors,
  handleFileChange,
  handleSingleFileChange,
  maxAttachments = 5,
  sectors,
  packages,
  submitCount
}) => {

  // Memoize computed values
  const isMaxAttachmentsReached = useMemo(() =>
    values.attachments.length >= maxAttachments,
    [values.attachments.length, maxAttachments]
  );

  // Memoize callback functions at component level
  const handleFileChangeCallback = useCallback((e, arrayHelpers) => {
    handleFileChange(e, arrayHelpers, values.attachments);
  }, [handleFileChange, values.attachments]);

  const handleAddRow = useCallback((arrayHelpers) => {
    arrayHelpers.push({ documentName: "", tags: "", file: null, abstract: "", sector_IDs: null, subscriptionPlan_ID: "" });
  }, []);

  const handleRemoveRow = useCallback((arrayHelpers, idx) => {
    arrayHelpers.remove(idx);
  }, []);
  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>
        Attachments
      </Typography>
      <FieldArray name="attachments">
        {(arrayHelpers) => {
          return (
            <>
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<UploadFileIcon />}
                  disabled={isMaxAttachmentsReached}
                >
                  Upload Files
                  <input
                    type="file"
                    hidden
                    multiple
                    accept=".pdf,.doc,.docx,.xls,.xlsx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    onChange={(e) => handleFileChangeCallback(e, arrayHelpers)}
                  />
                </Button>
                {fileErrors && (
                  <Typography color="error" variant="body2">{fileErrors}</Typography>
                )}
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  disabled={isMaxAttachmentsReached}
                  onClick={() => handleAddRow(arrayHelpers)}
                >
                  Add Row
                </Button>
              </Stack>
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>File</TableCell>
                      <TableCell>Document Name</TableCell>
                      <TableCell>Tags</TableCell>
                      <TableCell>Abstract</TableCell>
                      <TableCell>Sector</TableCell>
                      <TableCell>Reference Url</TableCell>
                      <TableCell>Access</TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {values.attachments.map((att, idx) => (
                      <AttachmentRow
                        key={idx}
                        att={att}
                        idx={idx}
                        touched={touched}
                        errors={errors}
                        handleChange={arrayHelpers.form.handleChange}
                        handleBlur={arrayHelpers.form.handleBlur}
                        handleSingleFileChange={handleSingleFileChange}
                        onRemove={() => handleRemoveRow(arrayHelpers, idx)}
                        setFieldValue={arrayHelpers.form.setFieldValue}
                        setFieldTouched={arrayHelpers.form.setFieldTouched}
                        documentLen={arrayHelpers.form?.values?.attachments?.length || 1}
                        sectorsData={sectors}
                        packagesData={packages}
                        validateField={arrayHelpers.form.validateField} // Pass validateField
                        submitCount={submitCount}
                      />
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          );
        }}
      </FieldArray>
      {errors.attachments && typeof errors.attachments === "string" && (
        <Typography color="error" variant="body2" sx={{ mt: 1 }}>
          {errors.attachments}
        </Typography>
      )}
    </Box>
  );
});

AttachmentSection.displayName = 'AttachmentSection';

export default AttachmentSection;
