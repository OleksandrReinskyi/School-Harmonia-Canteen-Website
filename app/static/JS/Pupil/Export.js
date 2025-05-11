import { setUpErrorHandling } from "../../../helpers/ErrorMessages.js";
import { Range, pupilRange } from "../ExportLogic.js";

document.addEventListener("DOMContentLoaded",(event)=>{
    let data = window.serverData;
    let tables = document.querySelector("#export__tables");
    let tablesControls = document.querySelector("#tables__controls")
    let range = new pupilRange(new Range(tables,tablesControls,[data.class],data.currentPrivileges,true))
})

setUpErrorHandling(window);