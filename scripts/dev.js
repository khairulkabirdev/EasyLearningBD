import { spawn } from "child_process";

const args = process.argv.slice(2);
const cleanedArgs = ["dev"];

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--host") {
    cleanedArgs.push("-H");
  } else {
    cleanedArgs.push(args[i]);
  }
}

console.log("Starting Next.js dev server with arguments:", cleanedArgs);

const proc = spawn("npx", ["next", ...cleanedArgs], {
  stdio: "inherit",
  shell: true,
});

proc.on("exit", (code) => {
  process.exit(code || 0);
});
