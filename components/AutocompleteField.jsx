import { Autocomplete, TextField } from "@mui/material";


const AutocompleteField = ({
    options,
    value,
    onChange,
    onBlur,
    error,
    helperText,
    placeholder,
    disabled,
    name = "",
    label = "",
}) => {
    return (
        <>
            <Autocomplete
                options={options}
                getOptionLabel={(option) => option.value || ""}
                value={options.find((opt) => opt.key === value) || null}
                onChange={(_, newValue) => {
                    onChange({
                        target: {
                            name,
                            value: newValue ? newValue.key : "",
                        },
                    });
                }}
                onBlur={onBlur}
                isOptionEqualToValue={(option, val) => option.key === val.key}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        label={label}
                        name={name}
                        error={error}
                        placeholder={placeholder}
                        helperText={helperText}
                        size='small'
                        fullWidth
                    />
                )}
            />
        </>
    )
};

export default AutocompleteField;
