import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";

export const Dashboard = (props) => {
  return (
    <Grid item xs={12}>
      <Paper
        sx={{
          display: "flex",
          flexDirection: "column",
          height: 240,
        }}
      >
        <Typography>DASHBOARD</Typography>
      </Paper>
    </Grid>
  );
};
