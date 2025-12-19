// remove-bom.js
const fs = require('fs');
const path = require('path');

const filesToFix = [
    'App.jsx',
    'components/Catalog.jsx',
    'components/Footer.jsx',
    'components/Header.jsx',
    'components/Login.jsx',
    'components/ProductCard.jsx',
    'components/Profile.jsx',
    'context/CartContext.js',
    'index.jsx',
    'pages/Cart.jsx',
    'pages/Checkout.js',
    'pages/Home.jsx',
    'pages/ProductDetail.jsx',
    'services/api.js'
];

filesToFix.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        // Удаляем BOM если есть
        if (content.charCodeAt(0) === 0xFEFF) {
            content = content.slice(1);
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`✅ Исправлен BOM в ${file}`);
        } else {
            console.log(`✓ BOM не найден в ${file}`);
        }
    } else {
        console.log(`❌ Файл не найден: ${file}`);
    }
});