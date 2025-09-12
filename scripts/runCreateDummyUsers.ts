// scripts/runCreateDummyUsers.ts
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

async function runCreateDummyUsers() {
  try {
    // Compile TypeScript to JavaScript
    console.log('Compiling TypeScript...');
    await execPromise('npx tsc scripts/createDummyUsers.ts --outDir dist/scripts');
    
    // Run the compiled JavaScript
    console.log('Running create dummy users script...');
    const { stdout, stderr } = await execPromise('node dist/scripts/createDummyUsers.js');
    
    if (stdout) {
      console.log(stdout);
    }
    
    if (stderr) {
      console.error(stderr);
    }
    
    console.log('Dummy users creation completed!');
  } catch (error) {
    console.error('Error running create dummy users script:', error);
  }
}

runCreateDummyUsers();