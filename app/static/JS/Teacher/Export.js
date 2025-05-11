import { setUpErrorHandling } from "../../../helpers/ErrorMessages.js";
import { Range } from "../ExportLogic.js";

document.addEventListener("DOMContentLoaded",(event)=>{
    let data = window.serverData;
    let tables = document.querySelector("#export__tables");
    let tablesControls = document.querySelector("#tables__controls")
    let range = new Range(tables,tablesControls,[data.class_tutor],data.currentPrivileges,false)
})

setUpErrorHandling(window);