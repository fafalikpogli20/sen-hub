const fs = require('fs');
const readline = require('readline');

async function findNav() {
  const fileStream = fs.createReadStream('C:/Users/FAFALI/.gemini/antigravity/brain/bb5465fc-3376-4bad-9b74-d8044ff9a278/.system_generated/logs/transcript.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });
  
  for await (const line of rl) {
    if (line.includes('8950:       <button class=\\"m-nav-tab active\\"')) {
      console.log(line);
      break;
    }
  }
}
findNav();
