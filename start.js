const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const readline = require('readline');

// Required node packages
const REQUIRED_PACKAGES = ['express', 'js-yaml', 'body-parser'];

// Required item database files
const REQUIRED_ITEM_DBS = [
  'item_db_equip.yml',
  'item_db_etc.yml',
  'item_db_usable.yml'
];

function isPackageInstalled(pkg) {
  try {
    require.resolve(pkg);
    return true;
  } catch (e) {
    return false;
  }
}

function askQuestion(rl, query) {
  return new Promise((resolve) =>
    rl.question(query, (ans) => resolve(ans.trim()))
  );
}

// Prompt and handle missing npm dependencies
async function checkAndInstallDependencies(rl) {
  const missingPackages = REQUIRED_PACKAGES.filter((pkg) => !isPackageInstalled(pkg));

  if (missingPackages.length === 0) {
    console.log('✔ All npm dependencies are installed.');
    return true;
  }

  console.log(`\n⚠️ Missing dependencies detected: ${missingPackages.join(', ')}`);

  for (const pkg of missingPackages) {
    const answer = (await askQuestion(rl, `Would you like to install '${pkg}' now? (y/n): `)).toLowerCase();
    if (answer === 'y' || answer === 'yes') {
      console.log(`⏳ Installing ${pkg}...`);
      try {
        execSync(`npm install ${pkg}`, { stdio: 'inherit' });
        console.log(`✔ Successfully installed ${pkg}.\n`);
      } catch (err) {
        console.error(`❌ Failed to install ${pkg}. Aborting startup.`);
        return false;
      }
    } else {
      console.log(`\n❌ Required dependency '${pkg}' was skipped. Cannot start server.`);
      return false;
    }
  }

  return true;
}

// Prompt and locate missing item database files
async function checkAndLocateItemDBs(rl) {
  for (const fileName of REQUIRED_ITEM_DBS) {
    const localPath = path.join(__dirname, fileName);

    if (!fs.existsSync(localPath)) {
      console.log(`\n⚠️ Missing database file: ${fileName}`);

      let found = false;
      while (!found) {
        let inputPath = await askQuestion(
          rl,
          `Enter the file path (or folder) where '${fileName}' is located: `
        );

        // Remove quotes if user dragged and dropped the file into terminal
        inputPath = inputPath.replace(/^['"]|['"]$/g, '').trim();

        let sourceFile = inputPath;

        // If user entered a directory, append the filename
        if (fs.existsSync(inputPath) && fs.statSync(inputPath).isDirectory()) {
          sourceFile = path.join(inputPath, fileName);
        }

        if (fs.existsSync(sourceFile) && fs.statSync(sourceFile).isFile()) {
          try {
            console.log(`⏳ Copying '${fileName}' into root folder...`);
            fs.copyFileSync(sourceFile, localPath);
            console.log(`✔ Successfully populated '${fileName}'.`);
            found = true;
          } catch (copyErr) {
            console.error(`❌ Failed to copy file: ${copyErr.message}`);
          }
        } else {
          console.log(`❌ Could not find valid file at: ${sourceFile}`);
          const retry = (await askQuestion(rl, `Do you want to try entering the path again? (y/n): `)).toLowerCase();
          if (retry !== 'y' && retry !== 'yes') {
            console.log(`❌ Missing '${fileName}'. Cannot continue.`);
            return false;
          }
        }
      }
    } else {
      console.log(`✔ Database file '${fileName}' found.`);
    }
  }

  return true;
}

(async () => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const depsOk = await checkAndInstallDependencies(rl);
  if (!depsOk) {
    rl.close();
    process.exit(1);
  }

  const dbsOk = await checkAndLocateItemDBs(rl);
  rl.close();

  if (dbsOk) {
    console.log('\n🚀 Starting server.js...\n');
    require('./server.js');
  } else {
    process.exit(1);
  }
})();