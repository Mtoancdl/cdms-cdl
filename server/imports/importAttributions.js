const XLSX = require("xlsx");
const config = require("../config/config.json");
const ModelsAutoloader = require("../lib/ModelAutoloader");
const autoloader = new ModelsAutoloader(config);
autoloader.load();

const Production = autoloader.getModels().Production;

function excelDateToJSDate(serial) {
  return new Date(Math.round((serial - (25567 + 2)) * 86400) * 1000);
}

async function importData() {
  // CHANGE STUDY ID
  const studyId = 59;

  try {
    const workbook = XLSX.readFile("./imports/attributions.xlsx");
    const sheet_name_list = workbook.SheetNames;
    let data = XLSX.utils.sheet_to_json(workbook.Sheets[sheet_name_list[0]]);

    data = data
      .map((item) => {
        if (!item["Kit number"]) return null;
        return item;
      })
      .filter((item) => item !== null);

    for (let item of data) {
      const production = await Production.findOne({
        where: {
          reference: item["Kit number"],
          productionDate: excelDateToJSDate(item["Production date"]),
          batchNumber: item["Batch nb"],
        },
      });
      console.log("production found");

      if (production) {
        if (item["Statut"] === "ATTRIBUTED TO A PATIENT") {
          production.status = "Attributed to patient";
          production.attributionDate = excelDateToJSDate(
            item["Allocation date to patient"]
          );
          if (item["Patient Code"]) {
            production.patientNumber = item["Patient Code"];
          }
        } else if (item["Statut"] === "DESTRUCTION") {
          production.status = "destroyed";
          production.destructionDate = item["Destruction date"]
            ? excelDateToJSDate(item["Destruction date"])
            : null;
        }

        await production.save();
      }
    }
  } catch (error) {
    console.error("An error occurred:", error);
  }
}

importData();
