import React from "react";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from "@mui/material";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  OutlinedInput,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import "dayjs/locale/en-gb";
import { getMaterialProtocols } from "../../../services/protocolService";

dayjs.locale("en-gb");

const EditProductionDialog = ({
  open,
  onClose,
  selectedProduction,
  setProtocols,
  setBatch,
  setReference,
  setProductionDate,
  setExpirationDate,
  setSendingAuthorization,
  setPatientNumber,
  setAttributionDate,
  setDestructionDate,
  handleDeleteProduction,
  handleUpdateReference,
}) => {
  const { t } = useTranslation();
  const [materialProtocols, setMaterialProtocols] = useState([]);
  const [selectedProtocolIds, setSelectedProtocolIds] = useState([]);

  useEffect(() => {
    const fetchProtocols = async () => {
      if (open && selectedProduction?.materialId) {
        try {
          const protocols = await getMaterialProtocols(
            selectedProduction.materialId
          );
          setMaterialProtocols(protocols);
        } catch (err) {
          // Optionally handle error
        }
      }
    };
    setSelectedProtocolIds(
      selectedProduction?.Protocols?.map((p) => p.id) || []
    );
    fetchProtocols();
  }, [selectedProduction, open]);

  const handleProtocolsChange = (event) => {
    const value = event.target.value;
    setSelectedProtocolIds(value);
    setProtocols(value);
  };

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <Dialog
      PaperProps={{
        style: { padding: "30px" },
      }}
      open={open}
      onClose={onClose}
    >
      <DialogTitle>
        {t("editProduction")} - {selectedProduction?.Material.name}
      </DialogTitle>

      <DialogContent>
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="en-gb">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <TextField
              label={t("batch")}
              defaultValue={
                selectedProduction ? selectedProduction.batchNumber : ""
              }
              onChange={(e) => setBatch(e.target.value)}
              sx={{ margin: 2 }}
            />
            <TextField
              label={t("reference")}
              defaultValue={
                selectedProduction ? selectedProduction.reference : ""
              }
              onChange={(e) => setReference(e.target.value)}
              sx={{ margin: 2 }}
            />
            {selectedProduction?.patientNumber && (
              <TextField
                label={t("patientNumber")}
                defaultValue={
                  selectedProduction ? selectedProduction.patientNumber : ""
                }
                onChange={(e) => setPatientNumber(e.target.value)}
                sx={{ margin: 2 }}
              />
            )}
          </div>

          {materialProtocols.length > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <FormControl fullWidth sx={{ margin: 2 }}>
                <InputLabel id="protocols-label">{t("protocols")}</InputLabel>
                <Select
                  labelId="protocols-label"
                  id="protocols-select"
                  multiple
                  value={selectedProtocolIds}
                  onChange={handleProtocolsChange}
                  input={<OutlinedInput label={t("protocols")} />}
                  renderValue={(selected) =>
                    materialProtocols
                      .filter((p) => selected.includes(p.id))
                      .map((p) => p.reference)
                      .join(", ")
                  }
                >
                  {materialProtocols.map((protocol) => (
                    <MenuItem key={protocol.id} value={protocol.id}>
                      <Checkbox
                        checked={selectedProtocolIds.indexOf(protocol.id) > -1}
                      />
                      <span>{protocol.reference}</span>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <TextField
              label={t("productionDate")}
              defaultValue={
                selectedProduction
                  ? formatDate(selectedProduction.productionDate)
                  : ""
              }
              sx={{ margin: 2 }}
              disabled
            />
            <DatePicker
              label={t("newProductionDate")}
              value={
                selectedProduction
                  ? dayjs(selectedProduction.productionDate)
                  : null
              }
              format="DD/MM/YYYY"
              onChange={(date) => {
                setProductionDate(date ? date.format("YYYY-MM-DD") : null);
              }}
            />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <TextField
              label={t("expirationDate")}
              defaultValue={
                selectedProduction
                  ? formatDate(selectedProduction.expirationDate)
                  : ""
              }
              sx={{ margin: 2 }}
              disabled
            />
            <DatePicker
              id="date-picker"
              label={t("newExpirationDate")}
              value={
                selectedProduction
                  ? dayjs(selectedProduction.expirationDate)
                  : null
              }
              format="DD/MM/YYYY"
              onChange={(date) => {
                setExpirationDate(date ? date.format("YYYY-MM-DD") : null);
              }}
            />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <TextField
              label={t("sendingAuthorization")}
              defaultValue={
                selectedProduction
                  ? formatDate(selectedProduction.sendingAuthorization)
                  : ""
              }
              sx={{ margin: 2 }}
              disabled
            />
            <DatePicker
              label={t("newAuthorizationDate")}
              value={
                selectedProduction
                  ? dayjs(selectedProduction.sendingAuthorization)
                  : null
              }
              onChange={(date) => {
                setSendingAuthorization(
                  date ? date.format("YYYY-MM-DD") : null
                );
              }}
              format="DD/MM/YYYY"
            />
          </div>
          {selectedProduction?.attributionDate && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <TextField
                label={t("attributionDate")}
                defaultValue={
                  selectedProduction
                    ? formatDate(selectedProduction.attributionDate)
                    : ""
                }
                sx={{ margin: 2 }}
                disabled
              />
              <DatePicker
                label={t("newAttributionDate")}
                value={
                  selectedProduction
                    ? dayjs(selectedProduction.attributionDate)
                    : null
                }
                onChange={(date) => {
                  setAttributionDate(date ? date.format("YYYY-MM-DD") : null);
                }}
                format="DD/MM/YYYY"
              />
            </div>
          )}

          {selectedProduction?.destructionDate && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <TextField
                label={t("destructionDate")}
                defaultValue={
                  selectedProduction
                    ? formatDate(selectedProduction.destructionDate)
                    : ""
                }
                sx={{ margin: 2 }}
                disabled
              />
              <DatePicker
                label={t("newDestructionDate")}
                value={
                  selectedProduction
                    ? dayjs(selectedProduction.destructionDate)
                    : null
                }
                onChange={(date) => {
                  setDestructionDate(date ? date.format("YYYY-MM-DD") : null);
                }}
                format="DD/MM/YYYY"
              />
            </div>
          )}
        </LocalizationProvider>
        <Button
          variant="contained"
          color="secondary"
          style={{ padding: "16px", margin: "16px" }}
          onClick={handleDeleteProduction}
        >
          {t("deleteProduction")}
        </Button>
      </DialogContent>
      <DialogActions>
        <Button
          variant="outlined"
          color="primary"
          style={{ padding: "16px" }}
          onClick={onClose}
        >
          {t("cancel")}
        </Button>
        <Button
          variant="contained"
          color="primary"
          style={{ padding: "16px 32px", margin: "16px" }}
          onClick={handleUpdateReference}
        >
          {t("update")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditProductionDialog;
