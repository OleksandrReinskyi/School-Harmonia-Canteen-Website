import { setUpErrorHandling,formatErrors } from "../../../helpers/ErrorMessages.js";



class PupilsTable{
    constructor(table,pupils){
        this.table = table, 

        this.table.addEventListener("click",this.handleClick.bind(this))

        this.startPupils = pupils,
        this.deleteOrders = [],
        this.insertOrders = [],
        this.startOrders = []

    }

    renderTable(){
        this.startPupils.sort((a,b)=>{
            return a._name.localeCompare(b._name);
        })
        
        let tbody = this.table.querySelector("tbody");
    
        for(let i in this.startPupils){
            tbody.insertAdjacentHTML("beforeend",this.createTableRow(this.startPupils[i],i))
            if(this.startPupils[i].ordered){
                this.startOrders.push(this.startPupils[i].user_id)
            }
        }
    }

    createTableRow(pupil,index){
        return `
            <tr data-id="${pupil.user_id}">
                <td>${Number(index)+1}</td>
                <td><label for="${pupil.user_id}">${pupil._name}</label></td>
                <td><input data-name="OrderForOne" type="checkbox" id="${pupil.user_id}" class="orders_checkbox" value="true" ${pupil.ordered ? "checked" : ""}></td>
            </tr>
        `
    }

    changeCheckBox(target){
        let parentId = target.closest("tr").getAttribute("data-id")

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
        if(dataName == "OrderForAll"){
            event.preventDefault()
            this.changeAllCheckBoxes(target)
        }
        if(dataName == "SubmitRequest"){
            event.preventDefault()
            await this.sendAllRequests()
        }
    }

    async sendRequest(obj,type) {
        obj.day = menu.info.day;
        obj.month = menu.info.month;
        obj.year = menu.info.year;
    
        let response = await fetch("/order",{
            method:type,
            body:JSON.stringify(obj),
            headers:{
                "Content-Type":"application/json;charset=utf-8"
            }
        })
        if(!response.ok){
            throw await formatErrors(response);
        }
        alert(await response.text())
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




const {pupils,menu} = window.serverData;

const table = document.querySelector("#orders_table");



function setUpDocument(){
    let pupilsTable = new PupilsTable(table,pupils);
    pupilsTable.renderTable()
    
}

setUpErrorHandling(window)

document.addEventListener("DOMContentLoaded",setUpDocument)