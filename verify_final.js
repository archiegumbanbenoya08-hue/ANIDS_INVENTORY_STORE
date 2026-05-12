const fs = require('fs');
const path = require('path');

const baseDir = 'c:\\Users\\user\\Desktop\\ANIDS_Inventory_Store';

const filesToCheck = [
    'client\\welcome.html',
    'client\\dashboard.html',
    'client\\js\\app.js',
    'client\\js\\auth.js',
    'client\\css\\style.css',
    'client\\css\\premium.css',
    'server\\server.js',
    'RESOLUTION_REPORT.md'
];

console.log('--- File Existence Check ---');
filesToCheck.forEach(f => {
    const fullPath = path.join(baseDir, f);
    if (fs.existsSync(fullPath)) {
        console.log(`[OK] ${f}`);
    } else {
        console.log(`[FAIL] ${f} NOT FOUND`);
    }
});

console.log('\n--- Content Verification ---');

// 1. Check server.js for root redirect
const serverJs = fs.readFileSync(path.join(baseDir, 'server\\server.js'), 'utf8');
if (serverJs.includes("res.redirect('/welcome.html')") && serverJs.indexOf("app.get('/',") < serverJs.indexOf("express.static")) {
    console.log('[OK] server.js root redirect found and correctly ordered');
} else {
    console.log('[FAIL] server.js root redirect logic missing or out of order');
}

// 2. Check app.js for welcome redirect
const appJs = fs.readFileSync(path.join(baseDir, 'client\\js\\app.js'), 'utf8');
if (appJs.includes("window.location.href = 'welcome.html'")) {
    console.log('[OK] app.js welcome redirect found');
} else {
    console.log('[FAIL] app.js welcome redirect missing');
}

// 3. Check dashboard.html for premium.css
const dashboardHtml = fs.readFileSync(path.join(baseDir, 'client\\dashboard.html'), 'utf8');
if (dashboardHtml.includes('css/premium.css')) {
    console.log('[OK] dashboard.html links premium.css');
} else {
    console.log('[FAIL] dashboard.html links premium.css missing');
}

// 4. Check server.js size (sanity check for duplication)
const stats = fs.statSync(path.join(baseDir, 'server\\server.js'));
if (stats.size < 5000) {
    console.log(`[OK] server.js size is reasonable (${stats.size} bytes)`);
} else {
    console.log(`[FAIL] server.js size is suspicious (${stats.size} bytes)`);
}
