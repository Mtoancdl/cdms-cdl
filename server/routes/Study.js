const errorMiddleware = require("../lib/ErrorMiddleware.js");
const isAdminMiddleware = require("../lib/isAdminMiddleware");
const express = require("express");
const AuditLogger = require("../lib/AuditLogger.js");
const Sequelize = require("sequelize");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      study: [],
    };
  }

  private() {
    let router = express.Router();

    // Get all studies
    router.get(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let listStudies = await this.models.Study.findAll({
          include: [
            {
              model: this.models.Sponsor,
              as: "sponsor",
              attributes: ["name"],
            },
          ],
          order: [["id", "DESC"]],
        });
        res.status(200).json(listStudies);
      })
    );

    //Get all studies by sponsor
    router.get(
      "/sponsor/:sponsorId",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let sponsorId = req.params.sponsorId;
          let studies = await this.models.Study.findAll({
            where: { sponsorId: sponsorId },
            order: [["id", "DESC"]],
          });
          res.status(200).json(studies);
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );

    // Get all studies of a VELA employee
    router.get(
      "/employee/:userId",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let userId = req.params.userId;
          let userWithStudies = await this.models.User.findOne({
            where: { id: userId },
            include: [
              {
                model: this.models.Study,
                as: "employeeStudies",
                include: [
                  {
                    model: this.models.Sponsor,
                    as: "sponsor",
                    attributes: ["name"],
                  },
                ],
              },
            ],
          });
          if (userWithStudies) {
            res.status(200).json(userWithStudies.employeeStudies);
          } else {
            res.status(404).json({ message: "User not found" });
          }
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );



    // Create a study
    router.post(
      "/",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        let studyCreated = await this.models.Study.create(req.body);

        // Create a protocol 'initial' for the newly created study
        let protocolInitial = await this.models.Protocol.create({
          studyId: studyCreated.id,
          reference: "initial",
          startDate: new Date(),
        });

        // Log the creation of the study - audit trail
        AuditLogger.logInstanceCreate(studyCreated, req.user.id);

        res.status(200).json({
          study: studyCreated,
          protocol: protocolInitial,
        });
      })
    );

    // Get a study
    router.get(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        let study = await this.models.Study.findOne({
          where: { id: req.params.id },
          include: this.includes.study,
        });
        res.status(200).json(study);
      })
    );

        // Get all studies of a sponsor manager
    router.get(
      "/sponsor-user/:userId",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let userId = req.params.userId;
          let userWithStudies = await this.models.User.findOne({
            where: { id: userId },
            include: [{ model: this.models.Study, as: "sponsorStudies" }],
          });
          if (userWithStudies) {
            res.status(200).json(userWithStudies.sponsorStudies);
          } else {
            res.status(404).json({ message: "User not found" });
          }
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );

    // Get a study, its sponsor managers and monitors, its protocols
    router.get(
      "/:studyId/info",
      global.jsonParser,
      errorMiddleware(async (req, res, next) => {
        try {
          let studyId = req.params.studyId;
          let study = await this.models.Study.findOne({
            where: { id: studyId },
            include: [
              {
                model: this.models.User,
                as: "sponsors",
                through: {
                  model: this.models.sponsor_studies,
                  attributes: [], // Exclude all attributes from the join table
                },
                required: false,
                attributes: [
                  "id",
                  "name",
                  "firstname",
                  "email",
                  "phoneNumber",
                  "role",
                ], // Only include these fields
              },
              {
                model: this.models.Sponsor,
                as: "sponsor",
                attributes: ["name"],
              },
              {
                model: this.models.Protocol,
                as: "protocols",
                required: false,
              },
              {
                model: this.models.Center,
                as: "Centers",
                where: { studyId: studyId },
                required: false,
                attributes: ["id", "centerNumber"],
                include: [
                  {
                    model: this.models.User,
                    as: "monitors",
                    through: {
                      model: this.models.MonitorCenter,
                      attributes: [],
                    },
                    required: true,
                    attributes: [
                      "id",
                      "name",
                      "firstname",
                      "email",
                      "phoneNumber",
                    ],
                  },
                ],
              },
            ],
          });
          res.status(200).json(study);
        } catch (error) {
          console.log(error);
          next(error);
        }
      })
    );

    // Update a study
    router.put(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        await this.models.Study.update(
          {
            cdlStudyCode: req.body.cdlStudyCode,
            sponsorStudyCode: req.body.sponsorStudyCode,
            status: req.body.status,
            sponsorId: req.body.sponsorId,
          },
          { where: { id: req.params.id } }
        );

        // Get the updated study
        let studyUpdated = await this.models.Study.findByPk(req.params.id);

        // Log the update of the study - audit trail
        AuditLogger.logInstanceUpdate(studyUpdated, req.user.id);

        res.status(200).json(studyUpdated);
      })
    );

    // Delete a study
    router.delete(
      "/:id",
      global.jsonParser,
      isAdminMiddleware,
      errorMiddleware(async (req, res) => {
        // Find the study to delete
        let studyToDelete = await this.models.Study.findByPk(req.params.id);

        if (!studyToDelete) {
          return res.status(404).json({ message: "Study not found" });
        }

        // Delete associated protocols
        await this.models.Protocol.destroy({
          where: { study_id: req.params.id },
        });

        // Log the deletion of the study - audit trail
        AuditLogger.logInstanceDelete(studyToDelete, req.user.id);

        // Delete the study
        let studyDeleted = await this.models.Study.destroy({
          where: { id: req.params.id },
        });

        res.status(200).json(studyDeleted);
      })
    );

    router.put(
      "/configure-exports/:studyId",
      global.jsonParser, 
      isAdminMiddleware, 
      errorMiddleware(async (req, res) => {
        const { studyId } = req.params;
        const { hasExports, exportPath } = req.body;

        try {
          const study = await this.models.Study.findByPk(studyId);

          if (!study) {
            return res.status(404).json({ error: "Study not found" });
          }

          study.hasExports = hasExports;
          study.exportPath = exportPath;
          await study.save();

          res
            .status(200)
            .json({
              message: "Study export configuration updated successfully.",
            });
        } catch (error) {
          console.error(`Error updating study: ${error.message}`);
          res.status(500).json({ error: error.message });
        }
      })
    );

        router.get(
      "/:studyId/has-exports",
      global.jsonParser, 
      errorMiddleware(async (req, res) => {
        const { studyId } = req.params;
    
        try {
          const study = await this.models.Study.findByPk(studyId);
    
          if (!study) {
            return res.status(404).json({ error: "Study not found" });
          }
    
          res.status(200).json({ hasExports: study.hasExports });
        } catch (error) {
          console.error("Error checking study exports:", error);
          res.status(500).json({ error: "Internal server error" });
        }
      })
    );

    return router;
  }
};
