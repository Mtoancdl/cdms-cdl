const fs = require("fs");
const path = require("path");
const config = require("../config/config.json");
const { expressjwt: jwt } = require("express-jwt");
var logger = require("./Logger");
const AuditLogger = require("./AuditLogger");

module.exports = class RouteAutoloader {
  constructor(pathDir, prefix) {
    this.BASE_PATH = pathDir;
    this.excludeList = [];
    this.prefix = prefix;
  }

  load(app) {
    const logHttpRequest = AuditLogger.logHttpRequest();

    const jwtMW = jwt({
      secret: config.secret,
      algorithms: ["HS256"],
      credentialsRequired: true,
      getToken: async (req) => {
        if (
          req.headers.authorization &&
          req.headers.authorization.split(" ")[0] === "Bearer"
        ) {
          return req.headers.authorization.split(" ")[1];
        } else if (req.query && req.query.token) {
          return req.query.token;
        }
        return null;
      },
      isRevoked: async (req, token) => {
        req.user_id = token.payload.id;
        req.user = token.payload;
        //we do not manage a list of revoked tokens
        return false;
      },
    });

    try {
      fs.readdirSync(this.BASE_PATH)
        .filter((file) => {
          return !this.excludeList.includes(file);
        })
        .forEach((file) => {
          let fullPath = path.join(this.BASE_PATH, file);
          let FileRoute = require(this.BASE_PATH +
            "/" +
            path.basename(fullPath, ".js"));
          let fileRoute = new FileRoute(app.models, app.sequelize);
          let routeName = file.replace(".js", "").toLowerCase();
          if (typeof fileRoute.private === "function") {
            // private
            logger.info(
              "Bind route [SECURED] %s",
              this.prefix + "/" + routeName
            );
            app.use(this.prefix + "/" + routeName, jwtMW, logHttpRequest, fileRoute.private());
          }
          if (typeof fileRoute.public === "function") {
            logger.info("Bind route [PUBLIC]  %s", "/" + routeName);
            app.use("/" + routeName, logHttpRequest, fileRoute.public());
          }
        });
    } catch (error) {
      console.error(error);
    }
  }
};