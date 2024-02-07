import React from 'react';
import { TextField, Grid } from '@material-ui/core';

const UserInfo = ({ title, user, date }) => (
    <>
        <TextField
            value={title}
            InputProps={{
                readOnly: true,
            }}
            inputProps={{
                style: { textAlign: "center" },
            }}
            fullWidth
            style={{ marginBottom: "16px", marginTop: "16px" }}
        />
        <Grid container spacing={2}>
            <Grid item xs={4}>
                <TextField
                    label="Name"
                    value={user.firstname + " " + user.name}
                    InputProps={{
                        readOnly: true,
                    }}
                    inputProps={{
                        style: { textAlign: "center" },
                    }}
                    fullWidth
                    disabled
                />
            </Grid>
            <Grid item xs={4}>
                <TextField
                    label="Email"
                    value={user.email}
                    InputProps={{
                        readOnly: true,
                    }}
                    inputProps={{
                        style: { textAlign: "center" },
                    }}
                    fullWidth
                    disabled
                />
            </Grid>
            <Grid item xs={4}>
                <TextField
                    label="Date"
                    value={date.toLocaleDateString()}
                    InputProps={{
                        readOnly: true,
                    }}
                    inputProps={{
                        style: { textAlign: "center" },
                    }}
                    fullWidth
                    disabled
                />
            </Grid>
        </Grid>
    </>
);

export default UserInfo;