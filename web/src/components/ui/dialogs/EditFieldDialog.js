import React from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  TextField,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

const EditFieldDialog = ({ open, onClose, field, label, value, onSave }) => {
  const { t } = useTranslation();
  const [newValue, setNewValue] = React.useState(value);

  React.useEffect(() => {
    setNewValue(value);
  }, [value]);

  const handleSave = () => {
    onSave(field, newValue);
    onClose();
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="en-gb">
      <Dialog open={open} onClose={onClose}>
        <DialogTitle>Update {label}</DialogTitle>
        <DialogContent>
          {field.includes("Date") ? (
            <DatePicker
              label={label}
              value={dayjs(newValue)}
              onChange={(newDate) => setNewValue(newDate.format("YYYY-MM-DD"))}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  InputLabelProps={{ style: { whiteSpace: 'nowrap' } }}
                />
              )}
            />
          ) : (
            <TextField
              label={t("New Value")}
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              fullWidth
              margin="dense"
              InputLabelProps={{ style: { whiteSpace: 'nowrap' } }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>{t("Cancel")}</Button>
          <Button onClick={handleSave} color="primary">
            {t("Save")}
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default EditFieldDialog;