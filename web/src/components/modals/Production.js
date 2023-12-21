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
import { toast } from "react-toastify";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

import * as React from "react";

export const ModalProduction = ({ visible, onClose }) => {
  const [errorName, setErrorName] = React.useState(false);
  const [name, setName] = React.useState("");
  // const studies = useSelector((state) => state.study.studies);
  const isLoading = useSelector(
    (state) => state.production.isLoadingProduction
  );
  const created = useSelector((state) => state.production.createdProduction);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name) setErrorName(true);
    else setErrorName(false);
    if (name) {
      setName("");
      onClose(true);
      store.dispatch(
        createProduction({
          name: name,
        })
      );
    }
  };

  React.useEffect(() => {
    if (created) {
      console.log("created");
      toast.success("Successfully added production", {
        position: "bottom-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "colored",
      });
    }
  }, [created]);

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
              Create a production
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body1" gutterBottom>
              Please indicate following field to create a production
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel id="select-study">Study</InputLabel>
              <Select
                labelId="select-study"
                id="select-study"
                value={0}
                name="selectfield"
                label="Study"
                onChange={(item) => {
                  console.log(item.target.value);
                  console.log("changed");
                }}
              >
                {/* <MenuItem value={0}>Nothing selected</MenuItem>
                {studies.map((study) => {
                  return (
                    <MenuItem key={study.id} value={study.id}>
                      {study.name}
                    </MenuItem> 
                  );
                })}*/}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <InputLabel id="select-kit">Kit</InputLabel>
              <Select
                labelId="select-kit"
                id="select-kit"
                value={0}
                name="selectfield"
                label="Study"
                onChange={(item) => {
                  console.log(item.target.value);
                  console.log("changed");
                }}
              >
                <MenuItem value={0}>Nothing selected</MenuItem>
                <MenuItem value={1}>12 - Kit Prescreening Amd4</MenuItem>
                <MenuItem value={2}>13 - Kit C1D1 & C1D2 Amd4</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <FormControl fullWidth>
              <TextField
                required
                name="textfield"
                id="outlined-required"
                label="Quantité"
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker label="Date production" name="datefield" />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={6}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker label="Date peremption" name="datefield" />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                required
                error={errorName}
                name="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                }}
                id="outlined-required"
                label="Numero de lot"
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <TextField
                required
                error={errorName}
                name="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                }}
                id="outlined-required"
                label="Reference"
              />
            </FormControl>
          </Grid>
        </Grid>
        {/*<FormControl>
          <TextField
            required
            error={errorName}
            name="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
            }}
            id="outlined-required"
            label="Name"
            margin="dense"
            helperText="Name field is mandatory"
          />
        </FormControl>*/}
        <Button
          type="submit"
          fullWidth
          variant="contained"
          disabled={isLoading}
          sx={{ mt: 3, mb: 2 }}
        >
          Create
        </Button>
      </Box>
    </Modal>
  );
};
