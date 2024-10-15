import React from 'react';
import CustomFilter from './CustomFilter';

const statusOptions = [
  { value: 'placed', label: 'Placed' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'received', label: 'Received' },
];

const StatusFilter = (props) => {
  return <CustomFilter label="Status" options={statusOptions} {...props} />;
};

export default StatusFilter;