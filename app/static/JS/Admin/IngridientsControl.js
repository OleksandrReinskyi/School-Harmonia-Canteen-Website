
async function request(data,type) {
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

    return response;

}





const newIngridient = document.querySelector("#new-ingridient__form");
const nameInput = document.querySelector("#form__name")
const file = document.querySelector("#form__img")
const ingridients = document.querySelector("#ingridients__body")



/**
 * Creating new ingridients based on user input and immediately rendering them to the page. Data is sent from server.
 */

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


function createIngr(data){
    return `
        <div class="ingridient" data-id="${data.id}">
            <div class="ingridient__container">
                <img class="ingridient__img" src="../${data.photo}" alt="">
                <p class="ingridient__name">${data.name}</p>
            </div>
            <div class="ingridient__control">
                <button onclick="deleteButton(event)" class="ingridient__delete">Видалити</button>
                <button onclick="changeButton(event)" class="ingridient__change">Змінити</button>
            </div>
        </div>
    `
}

/**
 * Deleting ingridients while also removing them from page.
 */


async function deleteButton(event) {
    if(!confirm("Ви дійсно бажаєте видалити даний інгдієнт? Його видалення призведе до зміни всіх меню, де він задіяний.")){
        return;
    }

    let parent = event.target.closest(".ingridient");
    let id = parent.getAttribute("data-id");
    let imgPath = parent.querySelector(".ingridient__img").getAttribute("src").replace("../","")
    let response = await request(JSON.stringify({id:id,img:imgPath}),"DELETE");
    if(response.status==200){
        parent.remove()
    }else{
        alert(await response.text());
    }

}



/**
 * Changing ingridients this way:
 * 1) Render inputs for every field accordingly 
 * 2) Hide current info 
 * 3) Make a request if something has changed 
 * 4) Get new field values from request (image photo and stuff)
 */


async function changeButton(event){
    let target = event.target;
    target.classList.toggle("active");
    
    let parent = target.closest(".ingridient");
    let id = parent.getAttribute("data-id");

    let ingrContainer = parent.querySelector(".ingridient__container");

    let img = parent.querySelector(".ingridient__img");
    let name = parent.querySelector(".ingridient__name");




    if(target.classList.contains("active")){
        ingrContainer.style.display = "none";
        ingrContainer.insertAdjacentHTML("afterend",renderInputs(name.innerText))
        target.innerText = "Завершити зміни"
    }else{
        let ingrInputs = parent.querySelector(".ingridient__inputs");

        let formData = new FormData(ingrInputs);
        formData.append("id",id);
        formData.append("prevImg",img.getAttribute("src").replace("../",""));
        if(formData.get("name") != name.innerText ||
            formData.get("img").size != 0){
                let response = await request(formData,"POST");
                
                if(response.status == 200){
                    let data = await response.json()
                
                    img.setAttribute("src","../"+data.photo);
                    name.innerText = data.name;
                }else{
                    alert(await response.text())
                
                }

            }

        ingrContainer.style.display = "block";
        ingrInputs.remove()
        target.innerText = "Змінити"
    }
}


function renderInputs(name){
    return `
        <form class="ingridient__inputs">
            <input type="file" name="img" id="form__img">
            <input type="text" name="name" value="${name}">
        </form>
    `
}