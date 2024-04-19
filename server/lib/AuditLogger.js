(function () {
  "use strict";

  var path = require("path");
  var mysql = require("mysql2");
  var debug = require("debug")("logger");
  var config = require(path.join(__dirname, "../config", "config.json"));

  var pool = mysql.createPool({
    host: config.sequelizeOptions.host,
    user: config.username,
    password: config.password,
    database: config.database,
    port: config.sequelizeOptions.port,
  });

  function executeQuery(query, params) {
  return new Promise((resolve, reject) => {
    pool.getConnection((err, connection) => {
      if (err) {
        console.error("Error getting connection", err);
        reject(err);
      } else {
        connection.query(query, params, (err, results) => {
          connection.release();
          if (err) {
            console.error("Error executing query", err);
            reject(err);
          } else {
            resolve(results);
          }
        });
      }
    });
  });
}
  var AuditLogger = {
    action: {
      create: "CREATE",
      update: "UPDATE",
      delete: "DELETE",
      read: "READ",
      link: "LINK",
    },

    _clearSequelizeObject: function (jsonObject) {
      delete jsonObject.deleted_at;
      delete jsonObject.updated_at;
      for (var propertyName in jsonObject) {
        if (
          typeof jsonObject[propertyName] === "object" &&
          jsonObject[propertyName.toLowerCase() + "_id"]
        ) {
          delete jsonObject[propertyName];
        }
      }
      return jsonObject;
    },

    cleanLastLogDetails: function (sequelizeInstance) {
      return new Promise(function (resolve) {
        delete sequelizeInstance.dataValues._logLastAction;
        resolve(sequelizeInstance);
      });
    },

    getLastLogdetails: function (sequelizeInstance) {
      return this._getLastLogDetails(sequelizeInstance).then(
        function (result) {
          sequelizeInstance.setDataValue("_logLastAction", result);
        },
        function (error) {
          debug("Error in fetching last log infos %s", error);
        }
      );
    },

    logInstanceCreate: function (sequelizeInstance, userId) {
      return this.logSequelizeObject(
        sequelizeInstance,
        this.action.create,
        userId
      );
    },

    logInstanceUpdate: function (sequelizeInstance, userId) {
      return this.logSequelizeObject(
        sequelizeInstance,
        this.action.update,
        userId
      );
    },

    logInstanceDelete: function (sequelizeInstance, userId) {
      return this.logSequelizeObject(
        sequelizeInstance,
        this.action.delete,
        userId
      );
    },

    checkHttpRequestsTable: function (callback) {
      callback = callback || function () {};
      var sqlCreateTable =
        "CREATE TABLE IF NOT EXISTS http_requests (" +
        " `id` int(11) NOT NULL AUTO_INCREMENT," +
        " `user` varchar(255) NOT NULL," +
        " `ip` varchar(50) NOT NULL," +
        " `method` varchar(10) NOT NULL," +
        " `url` varchar(2048) NOT NULL," +
        " `datetime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP," +
        " PRIMARY KEY (id) " +
        ") ENGINE=InnoDB DEFAULT CHARSET=utf8;";
      pool.getConnection(function (err, connection) {
        if (err) {
          callback(err);
          return;
        }
        connection.query(sqlCreateTable, function (err) {
          if (err) {
            callback(err);
            return;
          }
          debug("Verify if table http_requests exists");
          connection.release();
          callback(null);
        });
      });
    },

    // log connections
    logHttpRequest: function () {
      return async function (req, res, next) {
        try {
          const user = req.user ? req.user.id : "Unauthenticated user";
          const sqlInsertHttpRequest =
            "INSERT INTO http_requests (`user`, `ip`, `method`, `url`)" +
            "VALUES (?, ?, ?, ?)";
          const connection = await pool.promise().getConnection();
          await connection.query(sqlInsertHttpRequest, [
            user,
            req.ip,
            req.method,
            req.originalUrl,
          ]);
          connection.release();
          next();
        } catch (err) {
          console.error(err);
          next(err);
        }
      };
    },

    checkTable: async function (tableName) {
      const sqlCreateTable =
        "CREATE TABLE IF NOT EXISTS " +
        tableName +
        " (" +
        " `id` int(11) NOT NULL AUTO_INCREMENT," +
        " `user_id` int(11) NOT NULL," +
        " `datetime` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP," +
        " `object` varchar(50) NOT NULL," +
        " `action` enum('LINK', 'READ','CREATE','UPDATE','DELETE') NOT NULL," +
        " `content` longtext NOT NULL," +
        " PRIMARY KEY (id) " +
        ") ENGINE=InnoDB DEFAULT CHARSET=utf8;";
      try {
        await executeQuery(sqlCreateTable, []);
        debug("Verify if table %s exists", tableName);
      } catch (err) {
        debug("Error checking/creating table %s", err);
        throw err;
      }
    },

    _getLastLogDetails: function (sequelizeInstance) {
      return new Promise(function (resolve, reject) {
        var tableName = sequelizeInstance._modelOptions.log.tableName;
        var modelName = sequelizeInstance._modelOptions.name.singular;
        var sqlGetLogDetails =
          "SELECT t.id, t.datetime, t.action, u.firstname, u.lastname" +
          " FROM " +
          tableName +
          " t" +
          " INNER JOIN users u" +
          " ON t.user_id=u.id" +
          " WHERE t.object LIKE ?" +
          " AND JSON_EXTRACT(content, '$.id') = " +
          sequelizeInstance.getDataValue("id") +
          " ORDER BY t.datetime" +
          " DESC LIMIT 1";
        pool.getConnection(function (err, connection) {
          if (err) throw err;
          connection.query(sqlGetLogDetails, [modelName], function (err, rows) {
            if (err) {
              debug("Error in logger process %s", err);
              reject(err);
            } else {
              debug(
                "Registered last logs in %s for object %s",
                tableName,
                modelName
              );
              resolve(rows[0]);
            }
            connection.release();
          });
        });
      });
    },

    _executeInsertRequest: async function (
      sequelizeInstance,
      action,
      userId,
      content
    ) {
      var tableName = sequelizeInstance.constructor.tableName + "_audit";
      var modelName = sequelizeInstance.constructor.name;
      var sqlInsertData =
        "INSERT INTO " +
        tableName +
        " (`user_id`, `action`, `object`, `content`)" +
        "VALUES " +
        " (? ,? ,?, ? )";

      try {
        await this.checkTable(tableName);
        await executeQuery(sqlInsertData, [userId, action, modelName, content]);
        debug(
          "Registered action %s for user %s on object %s",
          action,
          userId,
          modelName
        );
      } catch (err) {
        debug("Error in logger process %s", err);
        throw err;
      }
    },
    logModelLoad: function (modelName) {
      console.log(`Model ${modelName} loaded`);
    },

    logAssociation: function (sequelizeInstance, assoc, action, userId) {
      this._executeInsertRequest(
        sequelizeInstance,
        action,
        userId,
        JSON.stringify(assoc)
      );
    },

    logSequelizeObject: function (sequelizeInstance, action, userId) {
      console.log(
        "Received sequelizeInstance in logSequelizeObject:",
        sequelizeInstance
      );
      console.log("Received action:", action);
      console.log("Received userId:", userId);

      // Add a check to see if sequelizeInstance and _modelOptions are defined
      if (!sequelizeInstance || !sequelizeInstance.dataValues) {
        console.error("Invalid sequelizeInstance:", sequelizeInstance);
        return;
      }

      var jsonObject = {};
      var excludeFields = ["deleted_at", "updated_at"];
      for (var attribute in sequelizeInstance.dataValues) {
        if (excludeFields.indexOf(attribute) === -1) {
          jsonObject[attribute] = sequelizeInstance.get(attribute);
        }
      }

      this._executeInsertRequest(
        sequelizeInstance,
        action,
        userId,
        JSON.stringify(jsonObject)
      );
    },
  };

  module.exports = AuditLogger;
})();
