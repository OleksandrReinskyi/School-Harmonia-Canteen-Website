const privilegeBody = document.querySelector("#privilege__body");

/**
 * class PrivilegeData
 * - Id 
 * - Name
 * - Color 
 * - price 
 * - privilegeView
 * - 
 * 
 * class PrivilegeView
 * - privilegeData 
 * - privilegeRow
 * 
 * - renderRow 
 * -- privilegeRow = ""
 * -- privilegeRow.insert....
 * -- addEventListener
 * 
 * - deleteRow
 * - updateData
 * 
 * class PrivilegedTable
 * - privilegedDataArr
 * - privilegedBody
 * - insertArr 
 * - deleteArr 
 * - updateArr 
 * 
 * - addRow
 * - deleteRow
 * 
 */
const privileges = window.serverData.privileges;
console.log(privileges);

class PrivilegeView{
    constructor(privilegeData){
        this.data = privilegeData;
        this.row = document.createElement("tr")
    }

    render(){
        this.row.innerHTML = "";
        let elem = `           
        <tr>
            <th>${this.data.id}</th>
            <th><input name="_name" class="row__name" value="${this.data._name}"></th>
            <th><input name="color" class="row__color" value="${this.data.color}"></th>
            <th><input name="price" class="row__price" value="${this.data.price}"></th>
            <th><button>Видалити</button></th>
        </tr>`



    }

    changeData(name,value){ // events learn.js read 

        this.data[name] = value;
    }
}
class PrivilegeTable{
    constructor(body){
        this.currentPrivilege = [],
        this.privilegedBody = body,

        this.insertArr = [],
        this.updateArr = [],
        this.deleteArr = []
    }

    handleEvent(){

    }
}

class PrivilegeData{
    constructor({id,_name,color,price}){
        this.id = id,
        this._name = _name,
        this.price = price,
        this.color = color,
        
        this.view = null;
    }

    createView(){
        this.view = new PrivilegeView(this)
    }
}