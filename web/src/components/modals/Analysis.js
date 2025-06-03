import React from "react";
import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import CloseIcon from "@mui/icons-material/Close";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import OutlinedInput from "@mui/material/OutlinedInput";
import Checkbox from "@mui/material/Checkbox";
import ListItemText from "@mui/material/ListItemText";
import { useTranslation } from "react-i18next";
import { getTemperatures } from "../../services/temperatureService";
import { getVisitsByStudy } from "../../redux/actions/visit";
import { createAnalysis } from "../../redux/actions/analysis";
import { store } from "../../store";
import { showSuccessAlert } from "../ui/utils/AlertUtils";

const destinations = ["CDL", "3rd Part Lab", "Internal Lab"];

export const ModalAnalysis = ({ visible, onClose, studyId, studyCode }) => {
  const { t } = useTranslation();
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [selectedVisits, setSelectedVisits] = React.useState([]);
  const [visits, setVisits] = React.useState([]);
  const [shippingTemperature, setShippingTemperature] = React.useState("");
  const [shippingTemperatures, setShippingTemperatures] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [created, setCreated] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [isPrimary, setIsPrimary] = React.useState(true); // Default to "Primary"

  React.useEffect(() => {
    const fetchTemperatures = async () => {
      try {
        const temperatures = await getTemperatures();
        setShippingTemperatures(temperatures);
      } catch (error) {
        console.error("Failed to fetch temperatures:", error);
      }
    };

    const fetchVisits = async () => {
      try {
        const visitsData = await store.dispatch(getVisitsByStudy(studyId));
        setVisits(visitsData);
      } catch (error) {
        console.error("Failed to fetch visits:", error);
      }
    };

    fetchTemperatures();
    fetchVisits();
  }, [studyId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (name && selectedVisits.length > 0 && shippingTemperature) {
      setIsLoading(true);
      try {
        const body = {
          name,
          description,
          isPrimary,
          visits: selectedVisits.map(
            (visitName) => visits.find((visit) => visit.name === visitName)?.id
          ),
          temperatureId: shippingTemperatures.find(
            (temp) => temp.name === shippingTemperature
          )?.id,
          studyId,
        };
        await store.dispatch(createAnalysis(body));
        showSuccessAlert(t("analysisCreatedSuccess"));
        setName("");
        setDescription("");
        setSelectedVisits([]);
        setShippingTemperature("");
        setIsPrimary(true);
        setCreated(true);
        setIsLoading(false);
        onClose(true);
      } catch (error) {
        console.error("Failed to create analysis:", error);
        setErrorMessage(t("failedToCreateAnalysis"));
        setIsLoading(false);
      }
    } else {
      setErrorMessage(t("pleaseFillAllRequiredFields"));
    }
  };

  React.useEffect(() => {
    if (created) {
      setCreated(false);
    }
  }, [created, t]);

  return (
    <Modal open={visible}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 600,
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
              {t("createAnalysis")}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body1" gutterBottom>
              {t("pleaseIndicateFields")}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <TextField
                required
                name="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                }}
                id="input-name"
                label={t("name")}
              />
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <TextField
                name="description"
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                }}
                id="input-description"
                label={t("description")}
              />
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="primary-type-label">{t("type")}</InputLabel>
              <Select
                labelId="primary-type-label"
                label={t("type")}
                id="primary-type"
                value={isPrimary}
                onChange={(event) =>
                  setIsPrimary(event.target.value === "true")
                }
                required
              >
                <MenuItem value="true">{t("primary")}</MenuItem>
                <MenuItem value="false">{t("primaryAndBackup")}</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="visits-label">{t("visits")}</InputLabel>
              <Select
                labelId="visits-label"
                id="visits"
                multiple
                value={selectedVisits}
                onChange={(event) => setSelectedVisits(event.target.value)}
                input={<OutlinedInput label={t("visits")} />}
                renderValue={(selected) => selected.join(", ")}
              >
                {visits?.map((visit) => (
                  <MenuItem key={visit.id} value={visit.name}>
                    <Checkbox
                      checked={selectedVisits.indexOf(visit.name) > -1}
                    />
                    <ListItemText primary={visit.name} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="shipment-temperature-label">
                {t("shippingTemperature")}
              </InputLabel>
              <Select
                labelId="shipment-temperature-label"
                label={t("shippingTemperature")}
                id="shippingtemperature"
                name="shippingTemperature"
                value={shippingTemperature}
                onChange={(event) => setShippingTemperature(event.target.value)}
                required
              >
                {shippingTemperatures.map((temp) => (
                  <MenuItem key={temp.id} value={temp.name}>
                    {temp.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="study-label">{t("study")}</InputLabel>
              <Select
                labelId="study-label"
                id="study-select"
                value={studyCode}
                input={<OutlinedInput label={t("study")} />}
                disabled
              >
                <MenuItem value={studyCode}>{studyCode}</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isLoading}
              sx={{ mt: 3, mb: 2, padding: 2 }}
            >
              {t("create")}
            </Button>
          </Grid>
        </Grid>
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
