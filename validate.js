// Simple validation script to check if all required files exist and have basic structure

const fs = require('fs');
const path = require('path');

const requiredFiles = [
    'package.json',
    'server.js',
    'config/database.js',
    'models/User.js',
    'models/Expense.js',
    'models/index.js',
    'middleware/auth.js',
    'routes/auth.js',
    'routes/expenses.js',
    'public/index.html',
    'public/script.js',
    'public/styles.css',
    'README.md',
    'config.env'
];

const requiredDirs = [
    'config',
    'models',
    'middleware',
    'routes',
    'public',
    'scripts',
    'temp'
];

console.log('🔍 Validating Expense Tracker Project Structure...\n');

let allValid = true;

// Check required directories
console.log('📁 Checking directories...');
requiredDirs.forEach(dir => {
    if (fs.existsSync(dir)) {
        console.log(`✅ ${dir}/`);
    } else {
        console.log(`❌ ${dir}/ - Missing`);
        allValid = false;
    }
});

console.log('\n📄 Checking files...');
requiredFiles.forEach(file => {
    if (fs.existsSync(file)) {
        const stats = fs.statSync(file);
        if (stats.size > 0) {
            console.log(`✅ ${file} (${stats.size} bytes)`);
        } else {
            console.log(`⚠️  ${file} - Empty file`);
        }
    } else {
        console.log(`❌ ${file} - Missing`);
        allValid = false;
    }
});

// Check package.json structure
console.log('\n📦 Checking package.json...');
try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const requiredFields = ['name', 'version', 'main', 'scripts', 'dependencies'];
    
    requiredFields.forEach(field => {
        if (packageJson[field]) {
            console.log(`✅ package.json has ${field}`);
        } else {
            console.log(`❌ package.json missing ${field}`);
            allValid = false;
        }
    });
    
    // Check for required dependencies
    const requiredDeps = ['express', 'mysql2', 'sequelize', 'bcryptjs', 'jsonwebtoken', 'cors', 'dotenv'];
    requiredDeps.forEach(dep => {
        if (packageJson.dependencies && packageJson.dependencies[dep]) {
            console.log(`✅ Dependency ${dep} found`);
        } else {
            console.log(`❌ Missing dependency ${dep}`);
            allValid = false;
        }
    });
} catch (error) {
    console.log(`❌ Error reading package.json: ${error.message}`);
    allValid = false;
}

console.log('\n' + '='.repeat(50));
if (allValid) {
    console.log('🎉 Project structure validation PASSED!');
    console.log('✅ All required files and directories are present');
    console.log('✅ Package.json is properly configured');
    console.log('\nNext steps:');
    console.log('1. Install Node.js from https://nodejs.org/');
    console.log('2. Run: npm install');
    console.log('3. Set up MySQL database');
    console.log('4. Update config.env with database credentials');
    console.log('5. Run: npm start');
} else {
    console.log('❌ Project structure validation FAILED!');
    console.log('Please check the missing files and dependencies above.');
}
console.log('='.repeat(50));
