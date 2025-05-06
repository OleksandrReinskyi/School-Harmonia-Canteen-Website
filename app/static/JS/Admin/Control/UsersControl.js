import { checkForRedirect, formatErrors, formatSciptWarning, setUpErrorHandling } from "../../../../helpers/ErrorMessages.js";


const supportedFiles = ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.ms-excel"];

let startRow = 1;

/**
 * Gets the first file in form
 * @param {Element} form 
 * @returns {File}
 */
function getFile(form){
    let input = form.querySelector("input");
    console.log(input.files[0])
    return input.files[0];
}

/**
 * Checks if the file has a valid extension and if it exists 
 * @param {File} file 
 * @returns 
 */

function checkFile(file){
    if (!file){
        throw formatSciptWarning("Для початку роботи завантажте файл!")
    }else if(!supportedFiles.includes(file.type)){
        throw formatSciptWarning("Вибачте, такий формат не підтримується. Завантажте файл у форматі excel!")
    }
    return true;
}


/**
 * Sorts classes firstly by their number, then by their letter and returns an array with only class names
 */
function sortClasses(data){
    return Object.keys(data).sort((a,b)=>{
        let numberDifference = Number(a.replace(/\-.+/,"")) - Number(b.replace(/\-.+/,""))
        let classDifference = a.replace(/\d+\-/g,"").localeCompare(b.replace(/\d+\-/g,""))
        
        if(numberDifference){
            return numberDifference;
        }else{
            return classDifference;
        }
    });
}

/**
 * Sorts users by name and returns an array containing only names
 */

function sortUsers(data){
    return Object.keys(data).sort((a,b)=>{
        return a.localeCompare(b)
    })
}

/**
 * Extracts text from report of logins and passwords and sorts it appropriately
 * @param {Object} data 
 * @returns 
 */

function extractText(data){
    let str = ""
    let sortedClasses = sortClasses(data);

    for(let clsName of sortedClasses){ 
        str +=`\n\n\n=============${clsName}=============`

        let clsObj = data[clsName]
        let sortedUsers = sortUsers(clsObj)

        for(let userName of sortedUsers){
            str += `\n\n ${userName}\n`;
            for(let info in clsObj[userName]){
                str+=`${info}: ${clsObj[userName][info]}\n`
            }
        }

    }
    return str
}

/**
 * Downloads report containing logins and passwords of users that were just added  
 * @param {Object} report 
 */

async function downloadFile(text,fileName) {
    const file = new File([text], { type: 'text/plain' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = `${fileName}.txt`;
    link.click();
}

/**
 * Reads .xlsx file and makes a JS object out of it
 * @param {*} file 
 * @param {*} formatFunc - function that extracts data from file into object
 * @param {*} requestType 
 * @param {*} requestURL 
 */

function readAndRequest(file,formatFunc,requestType,requestURL){
    let XLSX = window.xlsx;
    let fileReader = new FileReader();

    fileReader.readAsArrayBuffer(file);
    fileReader.onload = async function(){
        let workbook = XLSX.read(fileReader.result,{type:"array"});
        let sheet = workbook.Sheets[workbook.SheetNames[0]];

        let rows = XLSX.utils.sheet_to_json(sheet,{header:1});

        let data = formatFunc(rows)

        let response = await sendRequest(data,requestType,requestURL)
        if(requestType == "PUT"){
            downloadFile(extractText(await response.json()), "Логіни та паролі")
        }else{
            downloadFile(await response.text(), "Зміни");
        }
    }

}


/**
 * Sends a plain request
 * @param {*} data 
 * @param {*} type 
 * @param {*} url 
 * @returns 
 */

async function sendRequest(data,type,url){
    let response = await fetch("/control/users"+url,{
        credentials:"include",
        method:type,
        body: JSON.stringify(data),
        headers:{
            "Content-Type":"application/json"
        }
    })
    checkForRedirect(response,window);

    if(!response.ok){
        throw await formatErrors(response);
    }else{
        return response;
    }

}



/**
 * Teacher manipulation handling
 */

const teacherUpdate = document.querySelector("#teacher__change");
const teacherAdd = document.querySelector("#teacher__add");
const teacherDelete = document.querySelector("#teacher__delete");

/**
 * Object with columns indexes that indicates what data needs to be extracted 
 * rows: [["Name","Class"],["Teacher","HisClass"]]
 */

let teacherColumns = {
    name:0,
    class: 1
}

/**
 * Extracts data from rows with teachers this way  [{name,class:"[Number]-[Letter]"}]
 * @param {Array} rows 
 * @returns 
 */

function formatTeachers(rows){
    let data = [];
    for(let i = startRow; i<rows.length; i++){
        let item = rows[i];
        if(!item[teacherColumns.class]){ //skip if teacher is not a class tutor
            continue;
        }
        let teacherClass = Number((item[teacherColumns.class].trim()).replace(/\-.+$/,""));
        if(teacherClass<5){ // skip if teacher's class belongs to primary school
            continue;
        }
        let teacher  = {
            name: item[teacherColumns.name],
            class: item[teacherColumns.class].trim()
        }
        data.push(teacher)
    }
    return data;
}

async function executeTeacherActions(event,requestType,requestURL) {
    event.preventDefault()
    let file = getFile(event.target);
    checkFile(file)
    readAndRequest(file,formatTeachers,requestType,requestURL);
}

teacherAdd.addEventListener("submit",(event)=>{
    executeTeacherActions(event,"PUT","/teachers")
})
teacherDelete.addEventListener("submit",(event)=>{
    executeTeacherActions(event,"DELETE","/teachers")
})
teacherUpdate.addEventListener("submit",(event)=>{
    executeTeacherActions(event,"POST","/teachers")
})


/**
 * Pupil manipulation handling
 */

const pupilUpdate = document.querySelector("#pupil__change");
const pupilAdd = document.querySelector("#pupil__add");
const pupilDelete = document.querySelector("#pupil__delete");
const pupilPrivilege = document.querySelector("#pupil__privilege");

let pupilColumns = {
    id:0,
    name:1, 
    class:2
}

function formatStudents(rows){
    let data = [];
    for(let i = startRow; i<rows.length; i++){
        let item = rows[i];
        if(item.length == 0) continue

        let pupilClass = Number((item[pupilColumns.class].trim()).replace(/\-.+$/,""));
        
        if(pupilClass<5){ // skip if pupil belongs to primary school
            continue;
        }
        let pupil  = {
            id: item[pupilColumns.id] , 
            name: item[pupilColumns.name],
            class: item[pupilColumns.class].trim()
        }
        data.push(pupil)
        
    }
    return data;
}

async function executePupilActions(event,requestType,requestURL){
    event.preventDefault()
    let file = getFile(event.target);
    checkFile(file)
    readAndRequest(file,formatStudents,requestType,requestURL);
}

async function changePupilPrivilege(){
    let data = new FormData(pupilPrivilege);
    let formattedData = {id:data.get("pupil_id"),privilege:data.get("pupil_privilege")}

    let response = await sendRequest(formattedData,"POST","/studentsPrivilege")
    downloadFile(await response.text(),"Зміна пільги")
}

pupilAdd.addEventListener("submit",(event)=>{
    executePupilActions(event,"PUT","/students")
})
pupilDelete.addEventListener("submit",(event)=>{
    executePupilActions(event,"DELETE","/students")
})
pupilUpdate.addEventListener("submit",(event)=>{
    executePupilActions(event,"POST","/students")
})  

pupilPrivilege.addEventListener("submit",(event)=>{
    event.preventDefault()
    changePupilPrivilege()
})

setUpErrorHandling(window)

