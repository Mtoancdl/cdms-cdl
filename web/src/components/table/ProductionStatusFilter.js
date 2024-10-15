import React from 'react';
import CustomFilter from './CustomFilter';

const productionStatusOptions = [
  { value: 'produced', label: 'Produced' },
  { value: 'in transit', label: 'In Transit' },
  { value: 'at center', label: 'At Center' },
  { value: 'attributed to patient', label: 'Attributed to Patient' },
  { value: 'destroyed', label: 'Destroyed' },
];

const ProductionStatusFilter = (props) => {
  return <CustomFilter label="Status" options={productionStatusOptions} {...props} />;
};

export default ProductionStatusFilter;