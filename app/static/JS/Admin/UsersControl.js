import { formatErrors, formatSciptWarning, setUpErrorHandling } from "../../../helpers/ErrorMessages.js";

const teacherChange = document.querySelector("#teacher__change");
const teacherAdd = document.querySelector("#teacher__add");
const teacherDelete = document.querySelector("#teacher__delete");

async function getFile(form){
    let input = form.querySelector("input");
    return await input.files[0];
}

function checkFile(file){
    let supportedFile = "application/vnd.ms-excel";
    if(file.type != supportedFile){
        throw formatSciptWarning("Вибачте, такий формат не підтримується. Завантажте файл у форматі excel!")
    }
    return true;
}

let teacherRows = {
    name:0,
    class: 1
}

let studentRows = {}

async function formatTeachers(rows){
    let data = [];
    for(let i = 2; i<rows.length; i++){
        let item = rows[i];
        if(!item[teacherRows.class]){
            continue;
        }
        let teacherClass = Number((item[teacherRows.class].trim()).replace(/\-.+$/,""));
        if(teacherClass<5){
            continue;
        }
        let teacher  = {
            name: item[teacherRows.name],
            class: item[teacherRows.class].trim()
        }
        data.push(teacher)
    }
    let report = await sendRequest(data,"POST","/teachers");

}

function readData(file,func){
    checkFile(file)
    let XLSX = window.xlsx;
    let fileReader = new FileReader();

    fileReader.readAsArrayBuffer(file);
    fileReader.onload = function(){
        let workbook = XLSX.read(fileReader.result,{type:"array"});
        let sheet = workbook.Sheets[workbook.SheetNames[0]];

        let rows = XLSX.utils.sheet_to_json(sheet,{header:1});

        func(rows)

    }

}
async function sendRequest(data,type,url){
    let response = await fetch("/control/users"+url,{
        credentials:"include",
        method:type,
        body: JSON.stringify(data),
        headers:{
            "Content-Type":"application/json"
        }
    })
    if(!response.ok){
        throw await formatErrors(response);
    }else{
        return response.json();
    }

}


async function executeTeacherAdd(event){
    event.preventDefault()
    let file = await getFile(teacherChange);
    readData(file,formatTeachers);
}

teacherAdd.addEventListener("submit",executeTeacherAdd)

setUpErrorHandling(window)