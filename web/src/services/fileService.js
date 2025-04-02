import { instance } from "../axios";

// Fetch the list of test files
export const getTestFiles = async () => {   
  const response = await instance.get(`file/test-files`);
  return response.data;
};

// Download a specific file
export const downloadFile = async (fileName) => {
  try {
    const response = await instance.get(`file/${fileName}`, {
      responseType: "blob", // binary data
    });

    // Create blob URL
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName); 
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url); // Clean up the blob URL
  } catch (error) {
    console.error("Error downloading file:", error);
    throw error;
  }
};