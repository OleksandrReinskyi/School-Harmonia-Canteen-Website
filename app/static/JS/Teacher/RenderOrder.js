import { setUpErrorHandling,formatErrors, displaySuccess, checkForRedirect } from "../../../helpers/ErrorMessages.js";
import { timeCheck } from "../../../helpers/Helpers.js";



class PupilsTable{
    constructor(table,pupils,menu,privilegesInfo){
        this.table = table, 

        this.table.addEventListener("click",this.handleClick.bind(this))

        this.startPupils = pupils,
        this.menu = menu,
        this.deleteOrders = [],
        this.insertOrders = [],
        this.startOrders = []
        this.privileges = privilegesInfo;
    }

    renderTable(){
        this.startPupils.sort((a,b)=>{
            return a._name.localeCompare(b._name,"uk");
        })
        
        let tbody = this.table.querySelector(".table__body");
    
        for(let i in this.startPupils){
            tbody.insertAdjacentHTML("beforeend",this.createTableRow(this.startPupils[i],i))
            if(this.startPupils[i].ordered){
                this.startOrders.push(this.startPupils[i].user_id)
            }
        }
    }

    createTableRow(pupil,index){
        let colorPrivilege = this.privileges.find(elem => elem.id == pupil.privileged)?.color;
        return `
            <div class="table__row" data-id="${pupil.user_id}" data-name="SimulateOrder" style="background-color:${colorPrivilege}">
                <div class="table__cell cell__number" data-name="SimulateOrder">${Number(index)+1}</div>
                <div class="table__cell cell__name" data-name="SimulateOrder"><label for="${pupil.user_id}">${pupil._name}</label></div>
                <div class="table__cell cell__button" data-name="SimulateOrder">
                <input  type="checkbox" id="${pupil.user_id}" class="orders__checkbox " value="true" ${pupil.ordered ? "checked" : ""} data-name="OrderForOne">
                </div>
            </div>
        `
    }

    changeCheckBox(target){

        let parent = target.closest(".table__row");
        let parentId = parent.getAttribute("data-id");

        let startIndex = this.startOrders.findIndex((elem)=>elem==parentId);
        let insertIndex = this.insertOrders.findIndex((elem)=>elem==parentId);
        let deleteIndex = this.deleteOrders.findIndex((elem)=>elem==parentId);

        if(!target.checked){
            if(insertIndex == -1){
                this.deleteOrders.push(parentId)
            }
            if(insertIndex != -1){
                this.insertOrders.splice(insertIndex,1);
            }
        }else{
            if(startIndex == -1){
                this.insertOrders.push(parentId)
            }
            if(deleteIndex != -1){
                this.deleteOrders.splice(deleteIndex,1);
            }
        }



    }   

    /**
     * Function made for convenience. Triggers checkbox click when other row elements with appropriate data attribute are clicked
     */

    simulateCheckBoxClick(target){
        let parent;

        if(target.classList.contains("table__row")){
            parent = target;
        }else{
            parent = target.closest(".table__row");
        }

        let nestedCheckbox = parent.querySelector(`input[type="checkbox"]`);
        nestedCheckbox.click()
    }


    changeAllCheckBoxes(target){
        let checkBoxes = this.table.querySelectorAll("input[type='checkbox']");
        if(target.getAttribute("data-checkedAll") == "Y"){
            checkBoxes.forEach(element => {                
                element.checked = false;
                this.changeCheckBox(element)
            });
            target.setAttribute("data-checkedAll", "N")
        }else{
            checkBoxes.forEach(element => {                
                element.checked = true;
                this.changeCheckBox(element)
            });
            target.setAttribute("data-checkedAll", "Y")
        }

    }

    async handleClick(event){

        let target = event.target;
        let dataName = target.getAttribute("data-name")
        
        if(dataName == "OrderForOne"){

            this.changeCheckBox(target);
        }
        if(dataName == "SimulateOrder"){
            this.simulateCheckBoxClick(target);
        }
        if(dataName == "OrderForAll"){
            event.preventDefault()
            this.changeAllCheckBoxes(target)
        }
        if(dataName == "SubmitRequest"){
            event.preventDefault()
            if(!timeCheck(this.menu.info.day,this.menu.info.month,this.menu.info.year)){
                if(confirm("Ви вносите зміни у замовлення після 9:15! Продовжити?")){
                    await this.sendAllRequests()
                }
            }else{
                await this.sendAllRequests()
            }
        }
    }

    async sendRequest(obj,type) {
        obj.day = this.menu.info.day;
        obj.month = this.menu.info.month;
        obj.year = this.menu.info.year;
    
        let response = await fetch("/order",{
            method:type,
            body:JSON.stringify(obj),
            headers:{
                "Content-Type":"application/json;charset=utf-8"
            }
        })
        checkForRedirect(response,window);
        if(!response.ok){
            throw await formatErrors(response);
        }
        displaySuccess(await response.text(),document)
    }
    
    async sendAllRequests(){
        if(this.deleteOrders.length != 0){
            await this.sendRequest({pupils:this.deleteOrders},"DELETE")
             this.startOrders = this.startOrders.filter((startElem)=>{
                return this.deleteOrders.findIndex((elem)=> elem==startElem)==-1
            })
            this.deleteOrders.length = 0
        }
        if(this.insertOrders.length!=0){
            await this.sendRequest({pupils:this.insertOrders},"POST")
            this.startOrders.push(...this.insertOrders)
            this.insertOrders.length = 0
        }

    }

    
}





const table = document.querySelector("#orders__table");



function setUpDocument(){
    const {pupils,menu,privilegesInfo} = window.serverData;
    let pupilsTable = new PupilsTable(table,pupils,menu,privilegesInfo);
    pupilsTable.renderTable()
    
}

setUpErrorHandling(window)

document.addEventListener("DOMContentLoaded",setUpDocument)