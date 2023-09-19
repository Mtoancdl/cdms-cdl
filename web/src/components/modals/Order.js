import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import CloseIcon from "@mui/icons-material/Close";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { useSelector } from "react-redux";
import { createOrder } from "../../redux/actions/order";
import { store } from "../../store";
import { toast } from "react-toastify";
import Grid from "@mui/material/Grid";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import InputLabel from "@mui/material/InputLabel";

import * as React from "react";

export const ModalOrder = ({ visible, onClose }) => {
  const [errorName, setErrorName] = React.useState(false);
  const [name, setName] = React.useState("");
  const isLoading = useSelector((state) => state.order.isLoadingOrder);
  const created = useSelector((state) => state.order.createdOrder);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name) setErrorName(true);
    else setErrorName(false);
    if (name) {
      setName("");
      onClose(true);
      store.dispatch(
        createOrder({
          name: name,
        })
      );
    }
  };

  React.useEffect(() => {
    if (created) {
      toast.success("Successfully added order", {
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
              Create an order
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body1" gutterBottom>
              Please indicate following field to create an order
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="select-study">Study</InputLabel>
              <Select
                labelId="select-study"
                id="select-study"
                value={0}
                name="select-study"
                label="Study"
              >
                <MenuItem value={0}>Nothing selected</MenuItem>
                <MenuItem value={1}>2020-06</MenuItem>
                <MenuItem value={2}>2018-26</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <TextField
                required
                error={errorName}
                name="input-quantity"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                }}
                id="input-quantity"
                label="Quantity"
                helperText="Quantity field is mandatory"
              />
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel id="select-kit">Kit</InputLabel>
              <Select
                labelId="select-kit"
                id="select-kit"
                value={0}
                name="select-kit"
                label="Kit"
              >
                <MenuItem value={0}>Nothing selected</MenuItem>
                <MenuItem value={1}>Kit C1D8 & C1D9</MenuItem>
                <MenuItem value={2}>Kit BASELINE MRD</MenuItem>
              </Select>
            </FormControl>
          </Grid>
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
