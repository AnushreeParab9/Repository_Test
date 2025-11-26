import { Typography } from "@mui/material";

const FormFieldLabel = ({ label, isMandatory = false }) => {
  return (
    <Typography sx={{ fontWeight: 700 }}>
      {label}
      {isMandatory && <span style={{ color: "red" }}>*</span>}
    </Typography>
  );
};

export default FormFieldLabel;
