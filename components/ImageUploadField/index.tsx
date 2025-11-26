// components/ImageUploadField.tsx
import React, { useEffect, useRef } from "react";
import { Box, Typography, Button } from "@mui/material";

interface Props {
  name: string;
  value: File | string | null;
  error?: string;
  touched?: boolean;
  isMandatory?: boolean;
  label?: string;
  onChange: (file: File) => void;
}

const ImageUploadField: React.FC<Props> = React.memo(function ImageUploadField({ name, label, value, error, isMandatory, touched, onChange }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onChange(file);
    }
  };

  useEffect(() => {
    if (value instanceof File) {
      const url = URL.createObjectURL(value);
      setPreviewUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    } else if (typeof value === "string" && value) {
      setPreviewUrl(value);
    } else {
      setPreviewUrl(null);
    }
  }, [value]);

  return (
    <Box sx={{ width: 160 }}>
      <Box
        key={previewUrl}
        onClick={handleClick}
        sx={{
          position: "relative",
          width: "100%",
          height: 160,
          borderRadius: 2,
          overflow: "hidden",
          cursor: "pointer",
          marginY:'auto',
          border: "1px solid #ccc",
          backgroundColor: "#f0f0f0",
          backgroundImage: previewUrl
            ? `url(${previewUrl})`
            : `url("https://via.placeholder.com/160x160?text=Image")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, rgba(0,0,0,0.6), rgba(0,0,0,0))",
            opacity: 0,
            transition: "opacity 0.3s",
            "&:hover": {
              opacity: 1,
            },
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            p: 1,
          }}
        >
          <Button
            size="small"
            variant="contained"
            sx={{ background: "#fff", color: "#000", textTransform: "none" }}
          >
            Upload
          </Button>
        </Box>
        <input
          ref={fileInputRef}
          type="file"
          hidden
          accept="image/*"
          onChange={handleFileChange}
        />
      </Box>
      <Typography 
        onClick={handleClick} style={{textAlign:'center', cursor: 'pointer'}} mt={1}> { label || "Upload Image"} {
          isMandatory && <span style={{color:'red'}}>*</span>
        }</Typography>
      {touched && error && (
        <Typography variant="caption" color="error" sx={{ mt: 1, display: "block",textAlign:'center' }}>
          {error}
        </Typography>
      )}
    </Box>
  );
});

export default ImageUploadField;
