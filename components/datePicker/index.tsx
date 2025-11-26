import * as React from 'react';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TextFieldProps } from '@mui/material/TextField';
import dayjs, { Dayjs } from 'dayjs';

export interface FormikDatePickerProps {
  label: string;
  value: string | Date | null;
  onChange: (value: string | Date | null) => void;
  onBlur?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  textFieldProps?: Partial<TextFieldProps>;
}

function FormikDatePicker({ label, value, onChange, onBlur, textFieldProps }: FormikDatePickerProps) {
  // Convert incoming value to Dayjs for DatePicker
  let dayjsValue: Dayjs | null = null;
  if (typeof value === 'string' && value) {
    dayjsValue = dayjs(value);
  } else if (value instanceof Date) {
    dayjsValue = dayjs(value);
  } else if (value && (value as any).isValid) {
    // If already Dayjs
    dayjsValue = value as unknown as Dayjs;
  }

  const handleChange = (date: Dayjs | null) => {
    if (!date || !date.isValid()) {
      onChange(null);
    } else {
      // Return as local date string to avoid timezone issues
      onChange(date.format('YYYY-MM-DD'));
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePicker
        label={label}
        value={dayjsValue}
        onChange={handleChange}
        format="DD/MM/YYYY"
        slotProps={{
          textField: {
            ...textFieldProps,
            onBlur,
            size: 'small',
            fullWidth: true,
          },
        }}
      />
    </LocalizationProvider>
  );
}

export default FormikDatePicker;
