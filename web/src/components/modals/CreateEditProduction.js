import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import CloseIcon from "@mui/icons-material/Close";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { useSelector } from "react-redux";
import { createProduction } from "../../redux/actions/production";
import { store } from "../../store";
import { toast } from "react-toastify";

import * as React from "react";

export const CreateEditProduction = ({ visible, onClose }) => {
  const [errorName, setErrorName] = React.useState(false);
  const [name, setName] = React.useState("");
  const isLoading = useSelector(
    (state) => state.production.isLoadingProduction
  );
  const created = useSelector((state) => state.production.createdProduction);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name) setErrorName(true);
    else setErrorName(false);
    if (name) {
      store.dispatch(
        createProduction({
          name: name,
        })
      );
    }
  };

  React.useEffect(() => {
    if (created) {
      setName("");
      onClose(true);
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

        <Typography variant="h6" component="h2">
          Create a production
        </Typography>
        <Typography variant="body1" gutterBottom>
          Please indicate following field to create a production
        </Typography>
        <FormControl>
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
        </FormControl>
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
