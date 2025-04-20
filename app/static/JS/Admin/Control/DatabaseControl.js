import { checkForRedirect, formatErrors, setUpErrorHandling } from "../../../../helpers/ErrorMessages.js";

let dataDir = window.serverData;
let backupForm = document.querySelector("#backup__form");

/**
 * Sends request from user to restore a chosen version of a database backup.
 */

async function restoreBackup(event){
    if(!confirm("Ви точно хочете відновити попередню версію бази даних? Це займе чимало часу.")){
        return;
    }
    event.preventDefault();

    let formData = new FormData(backupForm);
    let response = await fetch("/control/database",{
        method:"POST",
        credentials:"include",
        headers:{
            "Content-Type":"application/json"
        },
        body: JSON.stringify({filename:dataDir[Number(formData.get("backup"))]})
    })

    checkForRedirect(response,window);

    if(!response.ok){
        throw formatErrors(response);
    }
    alert(await response.text());
    
}


setUpErrorHandling(window)
backupForm.addEventListener("submit",restoreBackup)


