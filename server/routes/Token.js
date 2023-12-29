const config = require("../config/config.json");
const jwt = require("jsonwebtoken");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const boom = require("@hapi/boom");
const express = require("express");
const crypto = require("crypto");

const ACCESS_EXPIRATION = "30m";
const REFRESH_EXPIRATION = "7d";
module.exports = class Route {
  constructor(models) {
    this.models = models;
    this.includes = {
      user: [],
      token: {
        model: this.models.User,
      },
    };
  }

  public() {
    let router = express.Router();

    // DEV TOKEN TO TEST API
    // TODO: REMOVE BEFORE PRODUCTION
    router.get("/dev-token", async (req, res) => {
      const user = await this.models.User.findOne();
      const devToken = jwt.sign(
        { id: user.id, email: user.email },
        config.secret,
        { expiresIn: "1y" }
      );
      res.json({ devToken });
    });

    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let hash = crypto.createHash("sha512");
        let data = hash.update(req.body.password, "utf-8");
        let gen_hash = data.digest("hex");
        let user = await this.models.User.findOne({
          where: { email: req.body.email, password: gen_hash },
          include: this.includes.user,
        });
        if (!user) throw boom.unauthorized();
        let accessToken = jwt.sign(
          { id: user.dataValues.id, email: user.dataValues.email },
          config.secret,
          { expiresIn: ACCESS_EXPIRATION }
        );
        let refreshToken = jwt.sign(
          { id: user.dataValues.id, email: user.dataValues.email },
          config.secret,
          { expiresIn: REFRESH_EXPIRATION }
        );
        this.models.Token.user_id = user.dataValues.id;
        let [token, created] = await this.models.Token.findOrCreate({
          where: { user_id: user.dataValues.id },
          defaults: {
            tokenRefresh: refreshToken,
            user_id: user.dataValues.id,
          },
        });
        if (!created) token.update({ tokenRefresh: refreshToken });
        token.dataValues.User = user;
        token.dataValues.tokenAccess = accessToken;
        res.json(token);
      })
    );

    router.post(
      "/refresh",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let token = await this.models.Token.findOne({
          where: { user_id: req.body.user_id },
          include: this.includes.token,
        });
        if (
          !jwt.verify(token.tokenRefresh, config.secret, {
            algorithms: ["HS256"],
          })
        )
          throw boom.unauthorized();
        let accessToken = jwt.sign(
          { id: token.User.id, email: token.User.email },
          config.secret,
          { expiresIn: ACCESS_EXPIRATION }
        );
        res.json(accessToken);
      })
    );
    return router;
  }
};
