export function dataSort(data){
    let sortedObj = {}
    for(let i of data){
        let name = i.class.replace(/-.*/g,"");
        if(!sortedObj[name]){
            sortedObj[name] = {}
        }
        sortedObj[name][i.class] = i.orders;
    }
    return sortedObj;
}