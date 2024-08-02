const XLSX = require("xlsx");
const config = require("../config/config.json");
const ModelsAutoloader = require("../lib/ModelAutoloader");
const autoloader = new ModelsAutoloader(config);
autoloader.load();

const Center = autoloader.getModels().Center;
const Order = autoloader.getModels().Order;
const Material = autoloader.getModels().Material;
const Supply = autoloader.getModels().Supply;
const Shipment = autoloader.getModels().Shipment;
const Production = autoloader.getModels().Production;
// CHANGE STUDY ID & userId
const studyId = 59;
const userId = 15;

function excelDateToJSDate(serial) {
  return new Date(Math.round((serial - (25567 + 2)) * 86400) * 1000);
}

async function importData() {
  // Create a Set to store Airwaybill values
  const airWayBills = new Set();

  try {
    const workbook = XLSX.readFile("./imports/orders.xlsx");
    const sheet_name_list = workbook.SheetNames;
    let data = XLSX.utils.sheet_to_json(workbook.Sheets[sheet_name_list[0]]);

    data = await Promise.all(
      data.map(async (item) => {
        // if empty skip row
        if (!item["AirWay Bill"]) {
          return null;
        }

        let center = await Center.findOne({
          where: { centerNumber: item["Center"], studyId: studyId },
        });

        const orderDate = item["Order date"]
          ? excelDateToJSDate(item["Order date"])
          : excelDateToJSDate(item["Sending date"]);
        const material = await Material.findOne({
          where: { name: item["Type of kit"], studyId: studyId },
        });

        const formattedOrderDate = orderDate
          .toLocaleDateString("en-GB", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          })
          .replace(/[^0-9]/g, "");

        const orderData = {
          orderDate: orderDate,
          confirmationDate: orderDate,
          centerId: center.id,
          materialId: material.id,
          status: item["Date of validation by center"]
            ? "received"
            : "delivered",
          UserId: userId,
          confirmedById: userId,
          shippingAddress: item["Town"] + "," + item["Country"],
          contactPhone: "NP",
          orderNumber: formattedOrderDate + studyId + item["Center"],
          comment: item["Comments"],
        };

        let order;
        if (!airWayBills.has(item["AirWay Bill"])) {
          // Add value to Set
          airWayBills.add(item["AirWay Bill"]);

          const existingOrder = await Order.findOne({
            where: { orderNumber: orderData.orderNumber },
          });

          if (!existingOrder) {
            order = await Order.create(orderData);
          } else {
            order = existingOrder;
          }
          // Create a Shipment
          const shipmentData = {
            packingSlip: item["AirWay Bill"],
            sendingDate: excelDateToJSDate(item["Sending date"]),
            carrier: item["Carrier"],
            status: item["Date of validation by center"]
              ? "received"
              : "delivered",
            deliveryDate: item["Receipt date"]
              ? excelDateToJSDate(item["Receipt date"])
              : null,
            carrierOrderDate: excelDateToJSDate(item["Sending date"]),
            preparationDate: excelDateToJSDate(item["Sending date"]),
            packageDetails: "Not specified",
            shippedQuantity: item["supplies"] ? parseInt(item["supplies"]) : 0,
            shippedById: userId,
          };
          const existingShipment = await Shipment.findOne({
            where: { packingSlip: shipmentData.packingSlip },
          });

          if (!existingShipment) {
            try {
              const shipment = await Shipment.create(shipmentData);
              await shipment.addOrder(order);
            } catch (error) {
              console.error("Error creating shipment", error);
            }
          } else {
            console.log("Shipment with the same packing slip already exists");
          }
        }

        order = await Order.findOne({
          where: {
            orderNumber: orderData.orderNumber,
            centerId: orderData.centerId,
          },
        });
        if (item["supplies"]) {
          const existingSupply = await Supply.findOne({
            where: { orderId: order.id, materialId: material.id },
          });
          if (!existingSupply) {
            await Supply.create({
              orderId: order.id,
              quantity: item["supplies"],
              materialId: material.id,
            });
          }
        }
        if (item["Kit number"]) {
          try {
            const existingShipment = await Shipment.findOne({
              where: { packingSlip: item["AirWay Bill"] },
            });

            if (!existingShipment) {
              console.log("ERROR FOR THE REST No matching shipment found");
              return;
            }

            let whereClause = {
              reference: item["Kit number"],
              batchNumber: item["Batch nb"],
              materialId: material.id,
              productionDate: excelDateToJSDate(item["Production date"]),
            };
             
            const matchingProductions = await Production.findAll({
              where: whereClause,
            });

            let productionUpdated = false;

            for (let production of matchingProductions) {
              if (!production.shipmentId) {
                production.shipmentId = existingShipment.id;
                production.centerId = center.id;
                await production.save();

                console.log(
                  `Updated production with shipmentId: ${existingShipment.id} and centerId: ${center.id}`
                );
                productionUpdated = true;
                break;
              }
            }

            if (!productionUpdated) {
              console.log("No matching production found");
            }
          } catch (error) {
            console.error(`An error occurred: ${error.message}`);
          }
        }
        return order;
      })
    );
    console.log("AirWay Bills", Array.from(airWayBills));
    console.log("Count of AirWay Bills", airWayBills.size);
    
    // Filter out null values
    data = data.filter((item) => item !== null);

    return data;
  } catch (error) {
    console.error("An error occurred:", error);
  }
}

importData();
