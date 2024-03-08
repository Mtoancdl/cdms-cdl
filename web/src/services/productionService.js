import { instance } from "../axios";

export const updateProductionStatus = async (
  productionId,
  status,
  centerId = null,
  shipmentId = null,
  comment = null
) => {
  const data = {
    status: status,
  };

  if (centerId) {
    data.centerId = centerId;
  }

  if (shipmentId) {
    data.shipmentId = shipmentId;
  }

  if (comment) {
    data.comment = comment;
  }

  await instance.put(`/production/${productionId}`, data);
};

export const fetchProductionsByOrderId = async (orderId) => {
  const response = await instance.get(`/production/order/${orderId}`);
  return response.data;
};

export const destroyProductions = async (selectedRows, destructionDate = new Date()) => {
  const response = await instance.put("/production/destroy", {
    ids: selectedRows,
    destructionDate: destructionDate.toISOString(),
  });
  return response.data;
};

export const updateProductionComment = async (productionId, comment) => {
  console.log('updateProductionComment called with productionId:', productionId, 'and updatedComment:', comment);
  const response = await instance.put(`/production/${productionId}`, {
    comment: comment,
  });

  if (response.status === 200) {
    return response.data;
  } else {
    throw new Error("Failed to update comment");
  }
};
