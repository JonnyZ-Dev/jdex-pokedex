const fs = require('fs');
const path = require('path');

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'JDEX-win32-x64') continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log("Montando o executável standalone JDEX.exe...");

const rootDir = __dirname;
const electronDist = path.join(rootDir, 'node_modules', 'electron', 'dist');
const outDir = path.join(rootDir, 'dist', 'JDEX-v2.0-Windows-x64');

if (!fs.existsSync(electronDist)) {
  console.error("Erro: Diretório do Electron dist não encontrado em", electronDist);
  process.exit(1);
}

// 1. Limpa e recria outDir
if (fs.existsSync(outDir)) {
  fs.rmSync(outDir, { recursive: true, force: true });
}
fs.mkdirSync(outDir, { recursive: true });

// 2. Copia todo o runtime do Electron
console.log("Copiando binários do Electron runtime...");
copyDirRecursive(electronDist, outDir);

// 3. Renomeia electron.exe para JDEX.exe
const oldExe = path.join(outDir, 'electron.exe');
const newExe = path.join(outDir, 'JDEX.exe');
if (fs.existsSync(oldExe)) {
  if (fs.existsSync(newExe)) fs.unlinkSync(newExe);
  fs.renameSync(oldExe, newExe);
  console.log("Binário renomeado com sucesso para JDEX.exe!");
}

// 4. Copia os arquivos do aplicativo para resources/app
const appDir = path.join(outDir, 'resources', 'app');
if (!fs.existsSync(appDir)) {
  fs.mkdirSync(appDir, { recursive: true });
}

console.log("Empacotando arquivos de código, interface e banco de dados...");
fs.copyFileSync(path.join(rootDir, 'package.json'), path.join(appDir, 'package.json'));
fs.copyFileSync(path.join(rootDir, 'main.js'), path.join(appDir, 'main.js'));
fs.copyFileSync(path.join(rootDir, 'preload.js'), path.join(appDir, 'preload.js'));

copyDirRecursive(path.join(rootDir, 'src'), path.join(appDir, 'src'));

console.log("==================================================================");
console.log("SUCESSO TOTAL! O executável JDEX.exe foi gerado com sucesso em:");
console.log(newExe);
console.log("Tamanho do executável:", (fs.statSync(newExe).size / (1024 * 1024)).toFixed(2) + " MB");
console.log("==================================================================");
