export function dataSort(data){
    let sortedObj = {}
    for(let i of data){
        let name = i.class.replace(/-.*/g,"");
        if(!sortedObj[name]){
            sortedObj[name] = {}
        }
        sortedObj[name][i.class] = {
            privileged: Number(i.privilegedOrders),
            normal: Number(i.allOrders - i.privilegedOrders)
        };
    }
    return sortedObj;
}