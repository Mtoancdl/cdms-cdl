import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";

export const Copyright = (props) => {
  return (
    <div >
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
      <Typography
        variant="body2"
        color="text.secondary"
        align="center"
        style={{ margin: 0, padding: 0}}
        {...props}
      >
        <Link color="inherit" href="/legal">
          Legal Notices & Privacy Policy
        </Link>
      </Typography>
    </div>
  );
};