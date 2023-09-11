import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";

export const Copyright = (props) => {
  return (
    <Typography
      variant="body2"
      color="text.secondary"
      align="center"
      {...props}
    >
      {"Copyright © "}
      <Link color="inherit" href="https://cdlpharma.com/">
        CDL Pharma
      </Link>{" "}
      {new Date().getFullYear()}
      {"."}
    </Typography>
  );
};
