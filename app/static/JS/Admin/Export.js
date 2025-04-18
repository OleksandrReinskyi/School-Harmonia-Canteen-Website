import { setUpErrorHandling } from "../../../helpers/ErrorMessages.js";
import { handleMonthExport, handleWeekExport } from "../ExportLogic.js";

const week__export = document.querySelector("#week__export");

const monthExportButton = document.querySelector("#month__export");

const classesItems = document.querySelectorAll(".classes__item");
const allClassesButton = document.querySelector("#classes__all");

let allChosen = false;

function handleClassClick(event){
    let target = event.target;
    target.classList.toggle("chosen");
}

function handleAllClassesClick(event){
    classesItems.forEach(item=>{
        if(item.classList.contains("chosen") ){
            if(allChosen){
                item.classList.remove("chosen");
            }else{
                
            }

        }else{
            if(allChosen){

            }else{
                item.classList.add("chosen");
            }

        }
    })
    allChosen = !allChosen
}

function collectChosenClasses(){
    let chosenClasses = [];
    classesItems.forEach((item)=>{
        if(item.classList.contains("chosen")){
            chosenClasses.push(item.getAttribute("data-classId"));
        }
    })
    return chosenClasses;
}


classesItems.forEach((item)=>{
    item.addEventListener("click",handleClassClick)
})
allClassesButton.addEventListener("click",handleAllClassesClick);


monthExportButton.addEventListener("click",(event)=>{
    handleMonthExport(event,collectChosenClasses(),true)
})
week__export.addEventListener("click",(event)=>{
    handleWeekExport(event,collectChosenClasses(),true)
})



setUpErrorHandling(window)