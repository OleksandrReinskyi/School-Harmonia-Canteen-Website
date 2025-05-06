import { checkForRedirect, displaySuccess, formatErrors, setUpErrorHandling } from "../../helpers/ErrorMessages.js";

const formReset = document.getElementById("reset__form");
const oldInput = document.getElementById("oldPassword");
const newInput = document.getElementById("newPassword");

let url = "/profile"



setUpErrorHandling(window);


formReset.addEventListener("submit",async (event)=>{
    event.preventDefault();
    let response = await fetch(url,{
        method:"POST",
        body:JSON.stringify({
            oldPassword:oldInput.value.trim(),
            newPassword: newInput.value.trim()
        }),
        credentials:"include",
        headers:{"Content-Type":"application/json"}
    })
    checkForRedirect(response,window);

    if(!response.ok){
        throw await formatErrors(response);
    }

    displaySuccess(await response.text(),document)

})

