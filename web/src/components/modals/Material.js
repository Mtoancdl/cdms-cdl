import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import CloseIcon from "@mui/icons-material/Close";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { useSelector } from "react-redux";
import { createMaterial } from "../../redux/actions/material";
import { store } from "../../store";
import { toast } from "react-toastify";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import Paper from "@mui/material/Paper";
import ListItem from "@mui/material/ListItem";
import Chip from "@mui/material/Chip";
import * as React from "react";

export const ModalMaterial = ({ visible, onClose }) => {
  const [errorName, setErrorName] = React.useState(false);
  const [name, setName] = React.useState("");
  const [allCenters, setAllCenter] = React.useState(false);
  const [excludeCenters, setExcludeCenters] = React.useState([]);
  const isLoading = useSelector((state) => state.material.isLoadingMaterial);
  const created = useSelector((state) => state.material.createdMaterial);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name) setErrorName(true);
    else setErrorName(false);
    if (name) {
      setName("");
      onClose(true);
      store.dispatch(
        createMaterial({
          name: name,
        })
      );
    }
  };

  React.useEffect(() => {
    if (created) {
      toast.success("Successfully added material", {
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
          transform: "translate(-50%, -50%)",
          width: 400,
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
              Create a material
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body1" gutterBottom>
              Please indicate following field to create a material
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="select-country">Study</InputLabel>
              <Select
                labelId="select-country"
                id="select-country"
                value={0}
                name="select-country"
                label="Country"
              >
                <MenuItem value={0}>Select Study</MenuItem>
                <MenuItem value={1}>2020-06</MenuItem>
                <MenuItem value={2}>2018-26</MenuItem>
                <MenuItem value={3}>2021-07</MenuItem>
                <MenuItem value={4}>2018-22</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <TextField
                required
                error={errorName}
                name="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                }}
                id="input-name"
                label="Name"
                helperText="Name field is mandatory"
              />
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={allCenters}
                  onChange={() => {
                    setAllCenter(!allCenters);
                  }}
                />
              }
              label="All centers of sponsor can see this study"
            />
            </Grid>
          {!allCenters && (
            <Grid item xs={12}>
              <FormControl fullWidth>
                <TextField
                  name="name"
                  value={name}
                  id="outlined-required"
                  label="Centers to exclude"
                />
              </FormControl>
            </Grid>
          )
          }
            !allCenters && (
            <Grid item xs={12}>
              <Paper
                elevation={0}
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  flexWrap: "wrap",
                  listStyle: "none",
                  p: 0.5,
                  m: 0,
                }}
                component="ul"
              >
                {excludeCenters.map((data) => {
                  return (
                    <ListItem key={data.key}>
                      <Chip
                        label={data.label}
                        onDelete={() => {
                          console.log("delete chip");
                        }}
                      />
                    </ListItem>
                  );
                })}
              </Paper>
            </Grid>
              ) 
          <Grid item xs={12}>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isLoading}
              sx={{ mt: 3, mb: 2 }}
            >
              Create
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  );
};
