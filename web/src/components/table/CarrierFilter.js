import React from 'react';
import CustomFilter from './CustomFilter';

const carrierOptions = [
  { value: 'Area Time', label: 'Area Time' },
  { value: 'GoPak', label: 'GoPak' },
  { value: 'Marken', label: 'Marken' },
  { value: 'QuickSTAT', label: 'QuickSTAT' },
  { value: 'Transcourrier', label: 'Transcourrier' },
];

const CarrierFilter = (props) => {
  return <CustomFilter label="Carrier" options={carrierOptions} {...props} />;
};

export default CarrierFilter;