import { setUpErrorHandling } from "../../../helpers/ErrorMessages.js";
import { handleMonthExport, handleWeekExport } from "../ExportLogic.js";




const week__export = document.querySelector("#week__export");


const monthExportButton = document.querySelector("#month__export");

monthExportButton.addEventListener("click",handleMonthExport)
week__export.addEventListener("click",handleWeekExport)

setUpErrorHandling(window)