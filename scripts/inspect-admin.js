const fs = require('fs');
const path = require('path');

const ADMIN_SRC = '/home/islom/WebstormProjects/miniapp-admin/src';

function readFileSafe(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (err) {
    return `ERROR: ${err.message}`;
  }
}

function listDirSafe(dirPath) {
  try {
    return fs.readdirSync(dirPath);
  } catch (err) {
    return [`ERROR: ${err.message}`];
  }
}

const report = {
  apiFiles: listDirSafe(path.join(ADMIN_SRC, 'api')),
  posComponents: listDirSafe(path.join(ADMIN_SRC, 'components/pos')),
  appJsx: readFileSafe(path.join(ADMIN_SRC, 'App.jsx')),
  sidebarJsx: readFileSafe(path.join(ADMIN_SRC, 'components/Sidebar.jsx')),
};

fs.writeFileSync(
  path.join(__dirname, 'admin-inspect-result.json'),
  JSON.stringify(report, null, 2),
);
console.log('Inspection complete! Result saved to scripts/admin-inspect-result.json');
