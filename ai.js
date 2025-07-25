import axios from "axios";
import "dotenv/config";
import {OpenAI} from 'openai';
import * as fs from 'fs/promises';
import { writeFile } from 'fs/promises';
import {exec} from "child_process"
import readline from 'readline';
import { stdin as input, stdout as output } from 'node:process';

const rl = readline.createInterface({ input, output });
const client = new OpenAI();

// cursor 
// async function readFolder(path) {
//   return await fs.readdir(path,{recursive:true})
// }
function runCommand(command='') {
  return new Promise ((res)=>{
    exec(command,(err,stdout)=>{
       if(err){
        res(`Error:(${err.code}):${err.message}`)
       }else{
        res(`Stdout:${stdout}`)
       }
    })
  })
}
async function createFolder(path) {
  try {
    await fs.mkdir(path, { recursive: true }); // this won't throw if folder exists
    return `Folder "${path}" created or already exists.`;
  } catch (error) {
    return `Error creating folder: ${error.message}`;
  }
}
async function getWeatherData(city=''){
    const url=`https://wttr.in/${city.toLowerCase()}?format=%C+%t`
    const result=await axios.get(url,{responseType:'text'})
    console.log(result.data)
    return `The weather of ${city} is ${result.data}`
}
async function createFile({ path, content }) {
  try {
    await writeFile(path, content);
    return `File "${path}" created successfully.`;
  } catch (error) {
    return `Error creating file: ${error.message}`;
  }
}
const availableFunctions = {
  // readFolder:{
  //    functionName:'readFolder',
  //   fn:readFolder,
  //   description:'Take path as string and creates a folder',
  // },
    createFile: {
    functionName: 'createFile',
    fn: createFile,
    description: 'Takes an object with "path" and "content", creates file at the path with given content',
  },
  runCommand:{
     functionName:'runCommand',
    fn:runCommand,
    description:'Take command as string and executes the command on user device and return the result',
  },
  createFolder:{
    functionName:'createFolder',
    fn:createFolder,
    description:'Take path as string and creates a folder',
  },
  getWeatherData: {
    functionName: "getWeatherData",
    fn:getWeatherData,
    description:
      "Takes city a string an input and returns the weather data of the city",
  },
};

const SYSTEM_PROMPT = `You are an helpfull Ai Assisant who is specialized in resolving query.
You work on start, plan, action, and observe mode.
FOr the given user query and available tools, plan the step by step execution, based on the planning,
select the relevant tool from the available tool, and based on the tool selection you perform an action.
Wait for the observation and based on the observation from the tool call resp;ve the user query.

Rules:
-Follow the Output JSON Format.
-Always perform one step at a time nd wait for the next input
-Carefully analyze the user query

Output JSOn Format:
{{
"step":"string",
"content":"string",
"tool":"The name of the function the step is action",
"input":"The input parameter for the function" 

}}
Availble Tools:
${Object.values(availableFunctions)
  .map(({ functionName, description }) => `- ${functionName}: ${description} `)
  .join("\n")}

Example:
User Query:What is the weather of New York?
Output:{"step":"plan","content":"The user is interested in weather data of New York"}
Output:{"step":"plan","content":"From the available tools I should call getWeather function"}
Output:{"step":"action","function":"getWeather" "input":"New York"}
Output:{"step":"observe", "output":"12 Degree Cel"}
Output:{"step":"output","content":"The weather for New York seems to be 12 degrees"}




`;
const messagesDB=[]
messagesDB.push({role:'system',content:SYSTEM_PROMPT})
const query='Create file weather.txt and write the down the weather of Sargodha and Lahore in file'
// messagesDB.push({role:'user',content:query})

async function getUserInput(question){
return new Promise ((res)=>{
  rl.question(question,(ans)=>res(ans))
})
}
async function startAgent(){
  while(true){
    const query=await getUserInput("👤 >")
messagesDB.push({role:'user',content:query})
 while(true){
    const result=await client.chat.completions.create({
        model:'gpt-4.1',
        response_format:{type:'json_object'},
        messages:messagesDB
    })
    const response =result.choices[0].message.content
    messagesDB.push({role:'assistant',content:response})
    const parsedResponse=JSON.parse(response)
    const {step}=parsedResponse
    
  if (step === 'plan') {
    console.log(`🧠: ${parsedResponse.content}`);
    continue;
}

if (step === 'action') {
    const { tool, input } = parsedResponse;
    console.log({tool,input})
    const mapping = availableFunctions[tool];
    console.log(`🛠 ${tool}: ${input} \t Result: ${output}`)
   

    if (!mapping) {
        messagesDB.push({ role: 'developer', content: `unsupported tool ${tool}` });
        continue;
    }

    // Call the tool (optional logic you can insert here)
    const output = await mapping.fn(input); // if async
    messagesDB.push({ role: 'developer', content:output });

    continue;
}

if (step === 'output') {
    console.log(`🤖: ${parsedResponse.content}`);
    break;
}
    }


  }
   
}
startAgent()
// (async()=>{
//     const result=await client.chat.completions.create({
//         messages:[
//            { content:"What is the weather in patiala?"},
//          {role:'assistant',
//             contentLJSON.stringify({
//                 step
//             })
//          }  
//         ]
//     })
// })