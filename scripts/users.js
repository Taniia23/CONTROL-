// scripts/generate-hashes.js
const bcrypt = require("bcryptjs");

const passwords = [
  { name: "admin", password: "admin123" },
  { name: "operador", password: "operador123" },
  { name: "douglas", password: "operador123" },
  { name: "wilver", password: "operador123" },
  { name: "jesus", password: "operador123" },
  { name: "luis", password: "operador123" },
  { name: "darwin", password: "operador123" },
  { name: "TPCARABANTES", password: "operador123" },
];

async function generateHashes() {
  console.log("🔐 Generando hashes de contraseñas...\n");
  
  for (const item of passwords) {
    const hash = await bcrypt.hash(item.password, 12);
    console.log(`Usuario: ${item.name}`);
    console.log(`Contraseña: ${item.password}`);
    console.log(`Hash: ${hash}`);
    console.log("---");
  }
}

generateHashes();
