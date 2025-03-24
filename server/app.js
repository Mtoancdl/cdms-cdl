const RouteAutoloader = require("./lib/RouteAutoloader.js");
const ModelsAutoloader = require("./lib/ModelAutoloader.js");
const express = require("express");
const bodyParser = require("body-parser");
const methodOverride = require("method-override");
const path = require("path");
const config = require("./config/config.json");
var fs = require("fs");
var logger = require("./lib/Logger");
const AuditLogger = require("./lib/AuditLogger");
const crypto = require("crypto");

const app = express();

AuditLogger.checkHttpRequestsTable((err) => {
  if (err) {
    console.error("Error creating http_requests table:", err);
    process.exit(1);
  }
});

global.jsonParser = bodyParser.json();

let routesAutoloader = new RouteAutoloader(
  path.join(__dirname, "/routes"),
  config.prefix
);

app.use(methodOverride());
app.set("view engine", "ejs");
app.set("port", process.env.PORT || 3000);
app.locals.title = "Project Management CDL";

app.all("/*", (req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE,OPTIONS");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin,X-Requested-With,Content-type,Accept,Authorization"
  );
  res.header("Cache-Control", "no-cache, no-store, must-revalidate");
  res.header("Pragma", "no-cache");
  res.header("Expires", "0");
  if (req.method === "OPTIONS") {
    res.status(200).end();
  } else {
    logger.info(
      `Requested URL from ${req.connection.remoteAddress.replace(
        /^.*:/,
        ""
      )}: ${req.url}`
    );
    next();
  }
});

app.use("/encode", global.jsonParser, async (req, res) => {
  let hash = crypto.createHash("sha512");
  let data = hash.update(req.body.password, "utf-8");
  let gen_hash = data.digest("hex");
  return res.status(200).json({
    hash: gen_hash,
  });
});

let modelAutoloaderApi = new ModelsAutoloader(config);
modelAutoloaderApi.load();
app.models = modelAutoloaderApi.getModels();
app.sequelize = modelAutoloaderApi.getSequelize();
routesAutoloader.load(app);

app.use((req, res, next) => {
  res.render("index");
  return next();
});

let server = null;
if (config.secure) {
  var credentials = {
    key: fs.readFileSync(config.secure.key, "utf8"),
    cert: fs.readFileSync(config.secure.cert, "utf8"),
    ca: fs.readFileSync(config.secure.ca, "utf8"),
  };
  server = require("https").createServer(credentials, app);
} else {
  server = require("http").createServer(app);
}

let logErrors = (err, req, res, next) => {
  err.message =
    `Requested from ${req.connection.remoteAddress.replace(/^.*:/, "")}: ` +
    err.message;
  logger.error(err);
  next(err);
};

app.use(logErrors);

server.listen(config.port, () => {
  logger.info(
    "CDMS started [" +
      (config.secure ? "https" : "http") +
      " mode] magic happens on port %s",
    server.address().port
  );
});

const cron = require("node-cron");
const { exec } = require("child_process");

// cron job to mark shipments as shipped
cron.schedule("0 16 * * *", async () => {
  try {
    const [result, metadata] = await modelAutoloaderApi.sequelize.query(`
      UPDATE shipments
      SET status = 'shipped'
      WHERE sending_date <= CURDATE()
        AND status = 'programmed'
    `);

    console.log(`Updated ${metadata.affectedRows} shipment statuses`);
  } catch (err) {
    console.error("Failed to update shipment statuses:", err);
  }
});

// ensure the backup directory exists
function ensureDirectoryExistence(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
  console.log("Uploads directory created.");
}

async function backupDatabase() {
  const backupPath = path.resolve(config.backupPath); 
  ensureDirectoryExistence(backupPath); 

  const date = new Date().toISOString().slice(0, 10); // YYYY-MM-DD format
  const time = new Date().toISOString().slice(11, 16).replace(":", "-"); // HH-MM format
  const backupFile = `${backupPath}/db_backup_${date}_${time}.sql`;

  try {
    const tables = await modelAutoloaderApi.sequelize.query("SHOW TABLES", {
      type: modelAutoloaderApi.sequelize.QueryTypes.SHOWTABLES,
    });

    let backupData = "";

    for (const tableName of tables) {

      if (!tableName) {
        console.error("Invalid table name:", tableName);
        continue;
      }

      try {
        const createTable = await modelAutoloaderApi.sequelize.query(
          `SHOW CREATE TABLE \`${tableName}\``,
          { type: modelAutoloaderApi.sequelize.QueryTypes.SHOWCREATETABLE }
        );
        backupData += `${createTable[0][0]["Create Table"]};\n\n`;
        const rows = await modelAutoloaderApi.sequelize.query(
          `SELECT * FROM \`${tableName}\``,
          { type: modelAutoloaderApi.sequelize.QueryTypes.SELECT }
        );
        for (const row of rows) {
          const columns = Object.keys(row)
            .map((col) => `\`${col}\``)
            .join(", ");
          const values = Object.values(row)
            .map((val) => modelAutoloaderApi.sequelize.escape(val))
            .join(", ");
          backupData += `INSERT INTO \`${tableName}\` (${columns}) VALUES (${values});\n`;
        }
        backupData += "\n\n";
      } catch (err) {
        console.error(`Failed to process table ${tableName}:`, err);
      }
    }

    fs.writeFileSync(backupFile, backupData);
    console.log(`Database backup successful: ${backupFile}`);
  } catch (err) {
    console.error("Failed to backup database:", err);
  }
}

cron.schedule("0 0 * * 1,4", async () => {
  await backupDatabase();
});

// console.log(expressListEndpoints(app));
