const XLSX = require("xlsx");
const config = require("../config/config.json");
const ModelsAutoloader = require("../lib/ModelAutoloader");
const autoloader = new ModelsAutoloader(config);
autoloader.load();

const Center = autoloader.getModels().Center;

async function importData() {
  // CHANGE STUDY ID
  const studyId = 59;

  try {
    const workbook = XLSX.readFile("./imports/centers.xlsx");
    const sheet_name_list = workbook.SheetNames;
    let data = XLSX.utils.sheet_to_json(workbook.Sheets[sheet_name_list[0]]);

    data = data
      .map((item) => {
        if (item["Center"] === "") {
          return null;
        }
        return {
          centerNumber: String(item["Center"]),
          country: item["Country"],
          city: item["Town"],
          contactName: `${item["Investigator Last Name"]}, ${item["Investigator First name"]}`,
          status: item["Center Status"],
          studyId: studyId,
        };
      })
      .filter((item) => item !== null);

    for (const item of data) {
      await Center.create(item);
    }
  } catch (error) {
    console.error("An error occurred:", error);
  }
}

importData();
