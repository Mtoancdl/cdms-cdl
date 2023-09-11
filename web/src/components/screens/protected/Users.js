import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";

export const Users = (props) => {
  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
          height: 240,
        }}
      >
        <Typography>USERS</Typography>
      </Paper>
    </Grid>
  );
};
