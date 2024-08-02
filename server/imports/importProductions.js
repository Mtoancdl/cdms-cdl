const XLSX = require("xlsx");
const config = require("../config/config.json");
const ModelsAutoloader = require("../lib/ModelAutoloader");
const autoloader = new ModelsAutoloader(config);
autoloader.load();

const Material = autoloader.getModels().Material;
const Production = autoloader.getModels().Production;

function excelDateToJSDate(serial) {
  return new Date(Math.round((serial - (25567 + 2)) * 86400) * 1000);
}

async function importData() {
  // CHANGE STUDY ID
  const studyId = 59;

  try {
    const workbook = XLSX.readFile("./imports/productions.xlsx");
    const sheet_name_list = workbook.SheetNames;
    let data = XLSX.utils.sheet_to_json(workbook.Sheets[sheet_name_list[0]]);
    data = data
      .map((item) => {
        if (!item["Type of kit"]) return null;

        let status;
        switch (item["Statut"]) {
            case "AT INVESTIGATOR'S":
                status = 'at center';
                break;
            case 'DESTRUCTION':
                status = 'destroyed';
                break;
            case 'BACK TO CDL PHARMA':
            case 'READY FOR SENDING':
                status = 'produced';
                break;
            default:
                status = item["Statut"];
                break;
        }

        return {
          reference: item["Kit number"],
          batchNumber: item["Batch nb"],
          materialId: item["Type of kit"],
          productionDate: excelDateToJSDate(item["Production date"]),
          expirationDate: excelDateToJSDate(item["Use-by date"]),
          sendingAuthorization: excelDateToJSDate(
            item["Sending authorization"]
          ),
          status: status,
          comment: item["Comments"],
        };
      })
      .filter((item) => item !== null);
    for (const item of data) {
      let material = await Material.findOne({
        where: { name: item.materialId, studyId: studyId },
      });

      if (!material) {
      const type = item.materialId.includes('Kit') ? 'material' : 
             (item.materialId === 'Document' || item.materialId === 'Documents') ? 'document' : 'supply';
        material = await Material.create({
          name: item.materialId,
          studyId: studyId,
          type: type,
        });
      }
      item.materialId = material.id;

      await Production.create(item);
    }
  } catch (error) {
    console.error("An error occurred:", error);
  }
}

importData();
