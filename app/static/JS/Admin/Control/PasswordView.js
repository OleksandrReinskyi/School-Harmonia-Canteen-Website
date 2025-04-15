import { displaySuccess,formatErrors } from "../../../../helpers/ErrorMessages.js";

const teacherPassForm = document.querySelector("#teacher__password");
const pupilPassForm = document.querySelector("#pupil__password");

async function prepareReq(event) {
    event.preventDefault();
    let type = event.target.getAttribute("data-name");
    let formData = new FormData(event.target);
    formData.append("type",type);
    console.log(formData)
    let response = await fetch("/control/viewPass",{
        credentials:"include",
        method:"POST",
        body: JSON.stringify(Object.fromEntries(formData)),
        headers:{
            "Content-Type":"application/json"
        }
    })
    if(!response.ok){
        throw await formatErrors(response);
    }else{
        displaySuccess(await response.text());
    }
}

teacherPassForm.addEventListener("submit",prepareReq);
pupilPassForm.addEventListener("submit",prepareReq);