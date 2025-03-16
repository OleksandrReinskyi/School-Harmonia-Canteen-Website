import { setUpErrorHandling } from "../../../helpers/ErrorMessages.js";
import { handleMonthExport, handleWeekExport } from "../ExportLogic.js";



const weekSelect = document.querySelector("#week__select");
const week__export = document.querySelector("#week__export");

const monthInput = document.querySelector("#month__select");
const monthExportButton = document.querySelector("#month__export");

monthExportButton.addEventListener("click",(event)=>{
    handleMonthExport(event,)
})
week__export.addEventListener("click",(event)=>{
    handleWeekExport(event,)
})

setUpErrorHandling(window)