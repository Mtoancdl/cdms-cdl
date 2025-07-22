const path = require("path");
const config = require(path.join(__dirname, "..", "config", "config.json"));

const uploadToCloud = async (file) => {
  const { createClient } = await import("webdav");
  const client = createClient(config.clientUrl, {
    username: config.username,
    password: config.password,
  });
  await client.putFileContents(
    `/CDL%20Portal/${file.originalname}`,
    file.buffer,
    { overwrite: true }
  );
};

module.exports = { uploadToCloud };
