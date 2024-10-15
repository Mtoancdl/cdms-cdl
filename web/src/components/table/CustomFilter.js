import React from 'react';
import { MenuItem, Select, FormControl, InputLabel } from '@mui/material';

const CustomFilter = ({ label, options, item = {}, applyValue }) => {
  const handleFilterChange = (event) => {
    applyValue({ ...item, value: event.target.value });
  };

  return (
    <FormControl fullWidth variant="outlined">
      <InputLabel id={`${label}-filter-label`} shrink>{label}</InputLabel>
      <Select
        labelId={`${label}-filter-label`}
        id={`${label}-filter`}
        value={item.value || ''}
        onChange={handleFilterChange}
        displayEmpty
        fullWidth
        label={label}
        renderValue={(selected) => {
          if (selected === '') {
            return <em>All</em>;
          }
          return selected;
        }}
      >
        <MenuItem value="">
          <em>All</em>
        </MenuItem>
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default CustomFilter;