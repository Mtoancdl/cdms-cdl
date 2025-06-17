const AuditLogger = require("../lib/AuditLogger.js");
const errorMiddleware = require("../lib/ErrorMiddleware.js");
const express = require("express");

module.exports = class RouteUser {
  constructor(models) {
    this.models = models;
    this.includes = {
      sampleShipments: [],
    };
  }

  private() {
    let router = express.Router();

    //get all sampleShipments
    router.get(
      "/",
      errorMiddleware(async (req, res) => {
        try {
          let sampleShipments = await this.models.SampleShipment.findAll({
            include: [
              {
                model: this.models.Sample,
                as: "samples",
                include: [
                  {
                    model: this.models.Patient,
                    as: "patient",
                    attributes: ["number"],
                  },
                  {
                    model: this.models.Analysis,
                    as: "analysis",
                    attributes: ["id"],
                    include: [
                      {
                        model: this.models.Temperature,
                        as: "Temperature",
                        attributes: ["name"],
                      },
                    ],
                  },
                ],
              },
              {
                model: this.models.SampleShipmentOrder,
                as: "sampleShipmentOrders",
                required: false,
                include: [
                  {
                    model: this.models.Sample,
                    as: "samples",
                  },
                ],
              },
            ],
          });

          res.status(200).json(sampleShipments);
        } catch (error) {
          console.error("Error fetching sample shipments:", error);
          res.status(500).json({ message: "Failed to fetch sample shipments" });
        }
      })
    );

    // get sampleShipments by studyId
    router.get(
      "/study/:studyId",
      errorMiddleware(async (req, res) => {
        let sampleShipments = await this.models.SampleShipment.findAll({
          include: [
            {
              model: this.models.Center,
              as: "Center",
              attributes: ["studyId"],
              where: { studyId: req.params.studyId },
            },
            {
              model: this.models.Sample,
              as: "samples",
              include: [
                {
                  model: this.models.Patient,
                  as: "patient",
                  attributes: ["number"],
                },
                {
                  model: this.models.Analysis,
                  as: "analysis",
                  attributes: ["id"],
                  include: [
                    {
                      model: this.models.Temperature,
                      as: "Temperature",
                      attributes: ["name"],
                    },
                  ],
                },
              ],
            },
            {
              model: this.models.SampleShipmentOrder,
              as: "sampleShipmentOrders",
              required: false,
              include: [
                {
                  model: this.models.Sample,
                  as: "samples",
                },
              ],
            },
          ],
        });
        res.status(200).json(sampleShipments);
      })
    );

    // get sampleShipments by centerId
    router.get(
      "/center/:centerId",
      errorMiddleware(async (req, res) => {
        try {
          let sampleShipments = await this.models.SampleShipment.findAll({
            where: { centerId: req.params.centerId },
            include: [
              {
                model: this.models.Sample,
                as: "samples",
                include: [
                  {
                    model: this.models.Patient,
                    as: "patient",
                    attributes: ["number"],
                  },
                  {
                    model: this.models.Analysis,
                    as: "analysis",
                    attributes: ["id"],
                    include: [
                      {
                        model: this.models.Temperature,
                        as: "Temperature",
                        attributes: ["name"],
                      },
                    ],
                  },
                ],
              },
              {
                model: this.models.SampleShipmentOrder,
                as: "sampleShipmentOrders",
                required: false,
              },
            ],
          });

          res.status(200).json(sampleShipments);
        } catch (error) {
          console.error("Error fetching sample shipments by centerId:", error);
          res.status(500).json({ message: "Failed to fetch sample shipments" });
        }
      })
    );

    // create a sampleShipment
    router.post(
      "/",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        const { shipmentId, ...sampleShipmentData } = req.body;

        // Create the sampleShipment
        let sampleShipmentCreated = await this.models.SampleShipment.create(
          sampleShipmentData
        );

        // Audit trail
        AuditLogger.logInstanceCreate(sampleShipmentCreated, req.user.id);

        res.status(200).json(sampleShipmentCreated);
      })
    );

    // get a sampleShipment
    router.get(
      "/:id",
      errorMiddleware(async (req, res) => {
        try {
          // Fetch the sample shipment, its samples, and its orders
          let sampleShipment = await this.models.SampleShipment.findByPk(
            req.params.id,
            {
              include: [
                {
                  model: this.models.Sample,
                  as: "samples",
                  include: [
                    {
                      model: this.models.Patient,
                      as: "patient",
                    },
                    {
                      model: this.models.Analysis,
                      as: "analysis",
                      include: [
                        {
                          model: this.models.Temperature,
                          as: "Temperature",
                          attributes: ["name"],
                        },
                      ],
                    },
                    {
                      model: this.models.Visit,
                      as: "visits",
                      attributes: ["id", "name"],
                      through: { attributes: [] },
                    },
                  ],
                },
                {
                  model: this.models.User,
                  as: "User",
                  attributes: ["firstname", "name", "email"],
                },
                {
                  model: this.models.SampleShipmentOrder,
                  as: "sampleShipmentOrders",
                  required: false,
                },
              ],
            }
          );

          if (!sampleShipment) {
            return res
              .status(404)
              .json({ message: "Sample shipment not found" });
          }
          const patientsMap = {};

          sampleShipment.samples.forEach((sample) => {
            const patientId = sample.patient.id;

            // If the patient is not already in the map, add them
            if (!patientsMap[patientId]) {
              patientsMap[patientId] = {
                ...sample.patient.toJSON(),
                samples: [],
              };
            }

            // Add the sample to the patient's samples array
            patientsMap[patientId].samples.push({
              id: sample.id,
              primary: sample.primary,
              quantitySent: sample.quantitySent,
              quantityReceived: sample.quantityReceived,
              analysis: {
                id: sample.analysis.id,
                name: sample.analysis.name,
                description: sample.analysis.description,
                temperature: sample.analysis.Temperature,
              },
              visits: sample.visits.map((visit) => ({
                id: visit.id,
                name: visit.name,
              })),
            });
          });

          // Convert the patients map to an array
          const patients = Object.values(patientsMap);

          const transformedSampleShipment = {
            id: sampleShipment.id,
            centerId: sampleShipment.centerId,
            reference: sampleShipment.reference,
            status: sampleShipment.status,
            sendingDate: sampleShipment.sendingDate,
            expectedShippingDate: sampleShipment.expectedShippingDate,
            pickupStart: sampleShipment.pickupStart,
            pickupEnd: sampleShipment.pickupEnd,
            address: sampleShipment.address
              ? JSON.parse(sampleShipment.address)
              : null,
            user: sampleShipment.User,
            patients,
            sampleShipmentOrders: sampleShipment.sampleShipmentOrders || [],
          };

          res.status(200).json(transformedSampleShipment);
        } catch (error) {
          console.error("Error fetching sample shipment:", error);
          res.status(500).json({ message: "Failed to fetch sample shipment" });
        }
      })
    );

    // update a sampleShipment
    router.put(
      "/:id",
      global.jsonParser,
      errorMiddleware(async (req, res) => {
        const sampleShipmentData = req.body;

        // Validate request body
        if (
          !sampleShipmentData ||
          Object.keys(sampleShipmentData).length === 0
        ) {
          return res
            .status(400)
            .json({ message: "No data provided for update" });
        }

        const sampleShipmentUpdated = await this.models.SampleShipment.update(
          sampleShipmentData,
          {
            where: { id: req.params.id },
            returning: true,
          }
        );

        if (
          !sampleShipmentUpdated[1] ||
          sampleShipmentUpdated[1].length === 0
        ) {
          return res.status(404).json({ message: "Sample shipment not found" });
        }

        AuditLogger.logInstanceUpdate(sampleShipmentUpdated[1][0], req.user.id);

        res.status(200).json(sampleShipmentUpdated[1][0]);
      })
    );

    return router;
  }
};
