import { checkForRedirect, displaySuccess, formatErrors, setUpErrorHandling } from "../../../../helpers/ErrorMessages.js";

let dataDir = window.serverData;
let restoreBackupForm = document.querySelector("#restore-backup__form");
let makeBackupForm = document.querySelector("#make-backup__form");


/**
 * Sends request from user to restore a chosen version of a database backup.
 */

async function restoreBackup(event){
    event.preventDefault();
    if(!confirm("Ви точно хочете відновити попередню версію бази даних? Це займе чимало часу.")){
        return;
    }
    event.preventDefault();

    let formData = new FormData(restoreBackupForm);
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
    displaySuccess(await response.text(),document);
    
}

async function sendBackUpRequest(event){
    event.preventDefault();
    if(!confirm("Ви точно хочете зробити резервну копію бази даних? Це займе чимало часу.")){
        return;
    }
    let response = await fetch("/control/database/backup",{
        credentials:'include',
        method:"GET"
    })
    checkForRedirect(response,window);
    if(!response.ok){
        throw await formatErrors(response);
    }
    displaySuccess(await response.text(),document)
}


setUpErrorHandling(window)
restoreBackupForm.addEventListener("submit",restoreBackup)
makeBackupForm.addEventListener("submit",sendBackUpRequest)



