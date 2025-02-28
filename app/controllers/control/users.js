import schedule from "node-schedule"
import {exec} from "child_process"

export function setUpBackuping(){
    const time = "00 22 * * *"; // min hour day month weekday
    schedule.scheduleJob(time,()=>{
        console.log("Backuping DB...");
    })
}

export function test(req,res){
    exec("dir",(err,stdout,stderr)=>{
        console.log(`Output: \n ${stdout}`)
    })
}