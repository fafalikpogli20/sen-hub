const fs = require('fs');
const readline = require('readline');

async function checkTask5788() {
  const fileStream = fs.createReadStream('C:/Users/FAFALI/.gemini/antigravity/brain/bb5465fc-3376-4bad-9b74-d8044ff9a278/.system_generated/logs/transcript.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });
  for await (const line of rl) {
    if (line.includes('"step_index":5787') || line.includes('"step_index":5788')) {
      console.log(line);
    }
  }
}
checkTask5788();
