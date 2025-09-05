import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import CloseIcon from "@mui/icons-material/Close";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import { useSelector } from "react-redux";
import { createProduction } from "../../redux/actions/production";
import { store } from "../../store";
import dayjs from "dayjs";
import OutlinedInput from "@mui/material/OutlinedInput";
import { getMaterials } from "../../redux/actions/material";
import * as React from "react";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import {
  closeLoadingAlert,
  showErrorAlert,
  showLoadingAlert,
  showSuccessAlert,
} from "../ui/utils/AlertUtils";
import CustomDatePicker from "../ui/utils/CustomDatePicker";
import { useTranslation } from "react-i18next";
import { getProtocols } from "../../services/protocolService"; // <-- added

export const ModalProduction = ({
  visible,
  onClose,
  studyCode,
  studyId,
  productions,
}) => {
  const { t } = useTranslation();
  const isLoading = useSelector(
    (state) => state.production.isLoadingProduction
  );
  const materials = useSelector((state) => state.material.materials);
  const [selectedMaterial, setSelectedMaterial] = React.useState(null);
  const [quantity, setQuantity] = React.useState("");
  const [productionDate, setProductionDate] = React.useState(null);
  const [expirationDate, setExpirationDate] = React.useState(null);
  const [isExpirationDateNA, setIsExpirationDateNA] = React.useState(false);
  const [batchNumber, setBatchNumber] = React.useState("");
  const [references, setReferences] = React.useState([]);
  const [sendingAuthorization, setSendingAuthorization] = React.useState(null);
  const [comment, setComment] = React.useState("");
  const [cdlComment, setCdlComment] = React.useState("");
  const [firstReference, setFirstReference] = React.useState("");
  const [isKitDemo, setIsKitDemo] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const refName = `${studyCode?.replace("-", "").slice(2)}NA`;
  const [dateError, setDateError] = React.useState({
    expirationDate: false,
    sendingAuthorization: false,
  });

  // Existing material-bound protocols (multi-select when a material has >1 protocols)
  const [materialProtocols, setMaterialProtocols] = React.useState([]);
  const [selectedProtocols, setSelectedProtocols] = React.useState([]);

  // NEW: study-level protocol selector (single-select, like ModalMaterial)
  const [studyProtocols, setStudyProtocols] = React.useState([]);
  const [selectedProtocolId, setSelectedProtocolId] = React.useState("");

  const generateReferences = React.useCallback(() => {
    if (!firstReference || !quantity) {
      return [];
    }

    // If firstReference is "NA", return an array of "NA" of length quantity
    if (firstReference === refName) {
      return Array.from({ length: parseInt(quantity) }, () => refName);
    }

    // Split the firstReference into parts
    const match = firstReference.match(/^(.*?)(\d+)$/);
    if (!match) {
      return [];
    }

    const start = parseInt(match[2]);
    const firstPart = match[1];
    const count = parseInt(quantity);

    return Array.from({ length: count }, (_, i) => {
      // Pad the numeric part with zeros if necessary
      const numericPart = String(start + i).padStart(match[2].length, "0");
      return firstPart + numericPart;
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstReference, quantity]);

  // update references when quantity changes
  React.useEffect(() => {
    const newReferences = generateReferences();
    if (selectedMaterial?.type !== "material") {
      setReferences(newReferences);
      setErrorMessage("");
      return;
    }
    if (newReferences.length > 0) {
      const existingReferences = productions.map((prod) => prod.reference);
      const duplicateReferences = newReferences.filter((ref) => {
        if (ref.includes("NA")) {
          return false;
        }
        return existingReferences.includes(ref);
      });

      if (duplicateReferences.length > 0) {
        setErrorMessage(
          `The reference "${duplicateReferences[0]}" is already created. Please change the first reference.`
        );
      } else {
        setReferences(newReferences);
        setErrorMessage("");
      }
    }
  }, [generateReferences, productions, selectedMaterial]);

  React.useEffect(() => {
    const validateDates = () => {
      let expirationDateError = false;
      let sendingAuthorizationError = false;

      if (productionDate && expirationDate) {
        expirationDateError = dayjs(expirationDate).isBefore(
          dayjs(productionDate)
        );
      }

      if (productionDate && sendingAuthorization) {
        sendingAuthorizationError =
          dayjs(sendingAuthorization).isBefore(dayjs(productionDate)) ||
          (expirationDate &&
            dayjs(sendingAuthorization).isAfter(dayjs(expirationDate)));
      }

      setDateError({
        expirationDate: expirationDateError,
        sendingAuthorization: sendingAuthorizationError,
      });
    };

    validateDates();
  }, [productionDate, expirationDate, sendingAuthorization]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const isMaterialType =
      selectedMaterial && selectedMaterial.type === "material";

    // if all fields are filled
    if (
      (isMaterialType &&
        batchNumber &&
        productionDate &&
        expirationDate &&
        sendingAuthorization &&
        selectedMaterial &&
        firstReference &&
        quantity) ||
      (!isMaterialType &&
        productionDate &&
        sendingAuthorization &&
        selectedMaterial &&
        quantity)
    ) {
      try {
        onClose(true);
        showLoadingAlert("Your productions are being created...");
        for (const reference of references) {
          const production = {
            batchNumber,
            productionDate,
            expirationDate,
            sendingAuthorization,
            comment,
            cdlComment,
            studyId,
            materialId: selectedMaterial.id,
            // prefer study-level single selection; fallback to material multi-select
            protocolIds: selectedProtocolId ? [selectedProtocolId] : selectedProtocols,
            reference,
            status: "produced",
          };
          try {
            await store.dispatch(createProduction(production));
          } catch (error) {
            console.error("Error creating production:", error);
            throw error;
          }
        }
        setBatchNumber("");
        setProductionDate(null);
        setExpirationDate(null);
        setIsExpirationDateNA(false);
        setSendingAuthorization(null);
        setMaterialProtocols([]);
        setSelectedProtocols([]);
        setReferences([]);
        setComment("");
        setCdlComment("");
        setSelectedMaterial("");
        setFirstReference("");
        setQuantity("");
        setErrorMessage("");
        setSelectedProtocolId("");
      } catch (err) {
        showErrorAlert(t("productionCreationError"));
      } finally {
        setTimeout(() => {
          closeLoadingAlert();
          showSuccessAlert(t("productionsCreatedSuccess"));
          onClose(true);
        }, 2000);
      }
    } else {
      setErrorMessage(t("pleaseFillAllRequiredFields"));
    }
  };

  React.useEffect(() => {
    if (isKitDemo) {
      setExpirationDate(dayjs("2999-01-01"));
    } else {
      setExpirationDate(dayjs());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isKitDemo]);

  React.useEffect(() => {
    store.dispatch(getMaterials(studyId));
  }, [studyId]);

  // Load study-level protocols for the single-select (same as ModalMaterial)
  React.useEffect(() => {
    const fetchProtocols = async () => {
      if (!studyId) return;
      const list = await getProtocols(studyId);
      setStudyProtocols(Array.isArray(list) ? list : []);
    };
    fetchProtocols();
  }, [studyId]);

  return (
    <Modal open={visible}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          flexGrow: 1,
          transform: "translate(-50%, -50%)",
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 4,
        }}
        component="form"
        noValidate
        onSubmit={handleSubmit}
      >
        <IconButton
          style={{
            position: "absolute",
            top: 10,
            right: 10,
          }}
          onClick={() => {
            onClose(false);
          }}
        >
          <CloseIcon></CloseIcon>
        </IconButton>

        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography variant="h6" component="h2">
              {t("createProduction")}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body1" gutterBottom>
              {t("pleaseIndicateFields")}
            </Typography>
          </Grid>

          {/* Study-level protocol selector (single-select, like ModalMaterial) */}
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="select-protocol">{t("protocol")}</InputLabel>
              <Select
                labelId="select-protocol"
                id="select-protocol"
                value={selectedProtocolId}
                onChange={(e) => setSelectedProtocolId(e.target.value)}
                name="select-protocol"
                label={t("protocol")}
              >
                {studyProtocols.map((protocol) => (
                  <MenuItem key={protocol.id} value={protocol.id}>
                    {protocol.reference}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Material selection */}
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="select-material">{t("material")}</InputLabel>
              <Select
                labelId="select-material"
                id="select-material"
                value={selectedMaterial ? selectedMaterial.id : ""}
                name="selectfield"
                label="Material"
                onChange={(event) => {
                  const newSelectedMaterial = materials.find(
                    (material) => material.id === event.target.value
                  );
                  setSelectedMaterial(newSelectedMaterial);
                  setMaterialProtocols(newSelectedMaterial?.Protocols || []);
                  setSelectedProtocols([]); // reset material protocol selection when material changes
                }}
              >
                {materials.map((material, index) => (
                  <MenuItem key={index} value={material.id}>
                    {material.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Material-bound multi-protocol selector (existing behavior) */}
          <Grid item xs={12}>
            {materialProtocols.length > 1 && (
              <FormControl fullWidth sx={{ mt: 2 }}>
                <InputLabel id="protocols-label">{t("protocols")}</InputLabel>
                <Select
                  labelId="protocols-label"
                  id="protocols-select"
                  multiple
                  value={selectedProtocols}
                  onChange={(event) => setSelectedProtocols(event.target.value)}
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
                        checked={selectedProtocols.indexOf(protocol.id) > -1}
                      />
                      <span>{protocol.reference}</span>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Grid>

          <Grid item xs={4}>
            <FormControl fullWidth>
              <TextField
                required={
                  selectedMaterial && selectedMaterial.type === "material"
                    ? true
                    : false
                }
                name="batchNumber"
                value={batchNumber}
                onChange={(event) => {
                  setBatchNumber(event.target.value);
                }}
                id="batch-number"
                label={t("batchNumber")}
              />
            </FormControl>
            {selectedMaterial &&
              selectedMaterial.type !== "material" &&
              selectedMaterial.type !== "document" && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={batchNumber === refName}
                      onChange={(event) => {
                        setBatchNumber(event.target.checked ? refName : "");
                      }}
                    />
                  }
                  label={t("batchNa")}
                />
              )}
          </Grid>
          <Grid item xs={4}>
            <FormControl fullWidth>
              <TextField
                required
                id="quantity"
                name="quantity"
                label={t("quantity")}
                type="number"
                value={quantity}
                onChange={(event) => {
                  setQuantity(event.target.value);
                }}
              />
            </FormControl>
          </Grid>

          <Grid item xs={4}>
            <FormControl fullWidth>
              <TextField
                required
                name="firstReference"
                value={firstReference}
                onChange={(event) => {
                  setFirstReference(event.target.value);
                }}
                id="firstReference"
                label={t("firstReference")}
              />
            </FormControl>
            {selectedMaterial && selectedMaterial.type !== "material" && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={firstReference === refName}
                    onChange={(event) => {
                      setFirstReference(event.target.checked ? refName : "");
                    }}
                  />
                }
                label={t("referenceNA")}
              />
            )}
          </Grid>
          {firstReference && firstReference !== refName && (
            <Grid item xs={12}>
              <FormControl fullWidth>
                <TextField
                  disabled
                  name="references"
                  value={references.join(", ")}
                  id="references"
                  label={t("references")}
                  multiline
                  rowsMax={4}
                />
              </FormControl>
            </Grid>
          )}
          <CustomDatePicker
            label={t("productionDate")}
            name="productionDate"
            value={productionDate}
            onChange={setProductionDate}
            maxDate={dayjs()}
          />
          <CustomDatePicker
            label={t("expirationDate")}
            name="expirationDate"
            value={expirationDate}
            onChange={setExpirationDate}
            required={selectedMaterial && selectedMaterial.type === "material"}
            error={dateError.expirationDate}
            helperText={
              dateError.expirationDate
                ? t("expirationDateAfterProductionDate")
                : ""
            }
          />
          {selectedMaterial && selectedMaterial.type === "material" && (
            <FormControlLabel
              style={{ marginLeft: 10 }}
              control={
                <Checkbox
                  checked={isKitDemo}
                  onChange={(event) => setIsKitDemo(event.target.checked)}
                />
              }
              label={t("Kit Demo")}
            />
          )}
          {selectedMaterial && selectedMaterial.type !== "material" && (
            <FormControlLabel
              style={{ marginLeft: 10 }}
              control={
                <Checkbox
                  checked={isExpirationDateNA}
                  onChange={(event) => {
                    setIsExpirationDateNA(event.target.checked);
                    if (event.target.checked) {
                      setExpirationDate(dayjs("2999-01-01"));
                    }
                  }}
                />
              }
              label={t("expirationDateNA")}
            />
          )}
          <CustomDatePicker
            label={t("sendingAuthorization")}
            name="sendingAuthorization"
            value={sendingAuthorization}
            onChange={setSendingAuthorization}
            maxDate={dayjs()}
            error={dateError.sendingAuthorization}
            helperText={
              dateError.sendingAuthorization
                ? t("sendingAuthorizationDateError")
                : ""
            }
          />
          <Grid item xs={12}>
            {selectedMaterial?.type === "document" && (
              <Typography variant="body2" sx={{ mb: 1 }}>
                {t("specifyDocument")}
              </Typography>
            )}
            <FormControl fullWidth>
              <TextField
                sx={{ mb: 1 }}
                name="comment"
                id="comment"
                label={t("siteComment")}
                multiline
                rows={1}
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value);
                }}
              />
              <TextField
                name="cdlComment"
                id="cdlComment"
                label={t("cdlComment")}
                multiline
                rows={2}
                value={cdlComment}
                onChange={(event) => {
                  setCdlComment(event.target.value);
                }}
              />
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="study-label">{t("study")}</InputLabel>
              <Select
                labelId="study-label"
                id="study-select"
                value={studyCode}
                input={<OutlinedInput label="Study" />}
                disabled
              >
                <MenuItem value={studyCode}>{studyCode}</MenuItem>
              </Select>
              {/* Note: study is fixed/disabled, protocols come from this study */}
            </FormControl>
          </Grid>
        </Grid>
        <Button
          type="submit"
          fullWidth
          variant="contained"
          disabled={isLoading}
          sx={{ mt: 3, mb: 2, padding: 2 }}
        >
          {t("create")}
        </Button>
        {errorMessage && (
          <p
            style={{
              color: "#721c24",
              backgroundColor: "#f8d7da",
              borderColor: "#f5c6cb",
              padding: ".75rem 1.25rem",
              marginBottom: "1rem",
              border: "1px solid transparent",
              borderRadius: ".25rem",
            }}
          >
            {errorMessage}
          </p>
        )}
      </Box>
    </Modal>
  );
};
