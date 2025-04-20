import { checkForRedirect, displaySuccess,formatErrors } from "../../../helpers/ErrorMessages.js";

const pupilsForm = document.querySelector("#reset-pupils__form");


async function prepareReq(event) {
    event.preventDefault();
    let formData = new FormData(event.target);
    
    let response = await fetch("/profile/pupilsPass",{
        credentials:"include",
        method:"POST",
        body: JSON.stringify(Object.fromEntries(formData)),
        headers:{
            "Content-Type":"application/json"
        }
    })
    checkForRedirect(response,window);

    if(!response.ok){
        throw await formatErrors(response);
    }else{
        displaySuccess(await response.text(),document);
    }
}

pupilsForm.addEventListener("submit",prepareReq);
