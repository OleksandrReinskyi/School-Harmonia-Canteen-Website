import { setUpErrorHandling } from "../../../helpers/ErrorMessages.js";
import { adminRange,Range } from "../ExportLogic.js";

document.addEventListener("DOMContentLoaded",(event)=>{
    let data = window.serverData;
    let tables = document.querySelector("#export__tables");
    let tablesControls = document.querySelector("#tables__controls");
    let range = new adminRange(new Range(tables,tablesControls,[],data.currentPrivileges,false),data.classes)

})

setUpErrorHandling(window);