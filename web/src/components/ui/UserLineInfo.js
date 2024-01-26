import * as React from "react";
import { Box, Grid, TextField } from '@material-ui/core';

const UserLineInfo = ({ title, user, date, formatDate }) => (
    <Box mb={4}>
        <TextField
            value={title}
            InputProps={{
                readOnly: true,
            }}
            inputProps={{
                style: { textAlign: "center" },
            }}
            fullWidth
            style={{ marginBottom: "8px" }}
        />
        <Grid container spacing={2}>
            <Grid item xs={4}>
                <TextField
                    label="Name"
                    value={user?.firstname + " " + user?.name}
                    InputProps={{
                        readOnly: true,
                    }}
                    inputProps={{
                        style: { textAlign: "center" },
                    }}
                    fullWidth
                />
            </Grid>
            <Grid item xs={4}>
                <TextField
                    label="Email"
                    value={user?.email}
                    InputProps={{
                        readOnly: true,
                    }}
                    inputProps={{
                        style: { textAlign: "center" },
                    }}
                    fullWidth
                />
            </Grid>
            <Grid item xs={4}>
                <TextField
                    label="Date"
                    value={formatDate(date)}
                    InputProps={{
                        readOnly: true,
                    }}
                    inputProps={{
                        style: { textAlign: "center" },
                    }}
                    fullWidth
                />
            </Grid>
        </Grid>
    </Box>
);

export default UserLineInfo;