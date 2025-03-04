import { formatSciptWarning, setUpErrorHandling } from "../../../helpers/ErrorMessages.js";

const teacherChange = document.querySelector("#teacher__change");
const teacherAdd = document.querySelector("#teacher__add");
const teacherDelete = document.querySelector("#teacher__delete");

async function getFile(form){
    let input = form.querySelector("input");
    return await input.files[0];
}

function checkFile(file){
    let supportedFile = "application/vnd.ms-excel";
    console.log(file.type)
    if(file.type != supportedFile){
        throw formatSciptWarning("Вибачте, такий формат не підтримується. Завантажте файл у форматі excel!")
    }
    return true;
}

function formatData(file){
    checkFile(file)
    let XLSX = window.xlsx;

}
function sendRequest(data,type){}


async function executeTeacherChange(event){
    event.preventDefault()
    let file = await getFile(teacherChange);
    formatData(file);
}

teacherChange.addEventListener("submit",executeTeacherChange)

setUpErrorHandling(window)