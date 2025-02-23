class Helpers{
    static async request(data,type) {
        let options = {
            method:type,
            body:data,
            credentials:"include",
            
        }

        if(type=="DELETE"){
            options.headers = {
                "Content-Type":"application/json;charset=utf-8"
            }
        }

        let response = await fetch("/control/ingridients",options);
        if(response.status != 200){
            throw new Error(await response.text())
        }
        return await response.json();

    }
    static renderInputs(name){
        return `
            <form class="ingridient__inputs">
                <input type="file" name="img" id="form__img">
                <input type="text" name="name" value="${name}">
            </form>
        `
}
}

class IngridientData{
    constructor(id,_name,photo){
        this.id = id;
        this._name = _name;
        this.photo = photo;

        this.view = null
        
    }
    createView(){
        this.view = new IngridientView(this)
    }

}

class IngridientView{
    constructor(dataObj){
        this.dataObj = dataObj;
        this.container = document.createElement("div").classList.add("ingridient");
        this.editorState = false;
    }

    changeEditorState(){
        if(this.editorState == true){
            this.editorState = false
        }else if(this.editorState == false){
            this.editorState = true;
        }
    }

    render(){
        this.container.innerHTML = "";
        let ingrBody = `
                <div class="ingridient__container">
                    <img class="ingridient__img" src="../${this.photo}" alt="">
                    <p class="ingridient__name">${this._name}</p>
                </div>
                <div class="ingridient__control">
                    <button onclick="deleteButton(event)" class="ingridient__delete">Видалити</button>
                    <button onclick="changeButton(event)" class="ingridient__change">Змінити</button>
                </div>
        `
        this.container.insertAdjacentHTML("beforeend",ingrBody);
        this.container.querySelector(".ingridient__delete").addEventListener("click",(event)=>{
            this.delete(event,this)
        })
    }
    async delete(event,obj) {
        if(!confirm("Ви дійсно бажаєте видалити даний інгдієнт? Його видалення призведе до зміни всіх меню, де він задіяний.")){
            return;
        }
    
        let id = obj.dataObj.id;
        let imagePath = obj.dataObj.photo;

        let data = await Helpers.request(JSON.stringify({id:id,img:imagePath}),"DELETE");
        obj.container.remove();
    
    }
    
    async change(event,obj){
        obj.changeEditorState();

        obj.container.classList.toggle("hidden");
        
        let id = obj.dataObj.id
        let target = event.target;

        let ingrContainer = obj.container.querySelector(".ingridient__container");


        if(obj.editorState == true){
            ingrContainer.insertAdjacentHTML("afterend",Helpers.renderInputs(obj.dataObj._name))
            target.innerText = "Завершити зміни"
        }else if(obj.editorState == false){
            let ingrInputs = obj.container.querySelector(".ingridient__inputs");

            let formData = new FormData(ingrInputs);
            formData.append("id",id);
            formData.append("prevImg",obj.dataObj.photo);

            if(formData.get("name") != obj.dataObj._name ||
                formData.get("img").size != 0){
                    let data = await Helpers.request(formData,"POST");
                    obj.dataObj.photo = data.photo
                    obj.dataObj._name = data.name;
                }

            ingrInputs.remove()
            target.innerText = "Змінити"
        }
    }

}





document.addEventListener("DOMContentLoaded",(event)=>{
    const newIngridient = document.querySelector("#new-ingridient__form");
    const nameInput = document.querySelector("#form__name")
    const file = document.querySelector("#form__img")
    const ingridients = document.querySelector("#ingridients__body")
    let {startIngridients} = window.serverData;

    

    newIngridient.addEventListener("submit",async (event)=>{
        event.preventDefault();
        let formData = new FormData();
        formData.append("img",file.files[0]);
        formData.append("name",nameInput.value);
    
        let resp = await request(formData,"PUT")
        
        if(resp.status == 200){
            ingridients.insertAdjacentHTML("beforeend",createIngr(await resp.json()))
        }else{
            alert(await resp.text())
        }
    })
})





// /**
//  * Creating new ingridients based on user input and immediately rendering them to the page. Data is sent from server.
//  */






// /**
//  * Deleting ingridients while also removing them from page.
//  */






// /**
//  * Changing ingridients this way:
//  * 1) Render inputs for every field accordingly 
//  * 2) Hide current info 
//  * 3) Make a request if something has changed 
//  * 4) Get new field values from request (image photo and stuff)
//  */




