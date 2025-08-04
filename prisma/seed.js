<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
  // prisma/seed.js
  const { PrismaClient } = require('@prisma/client');
  const bcrypt = require('bcryptjs');

  const prisma = new PrismaClient();

  async function main() {
    console.log('🌱 Iniciando seed de la base de datos...');

    try {
      // Crear roles primero
      console.log('👥 Creando roles...');
      const adminRole = await prisma.role.upsert({
        where: { name: 'Admin' },
        update: {},
        create: { name: 'Admin' },
      });

      const operadorRole = await prisma.role.upsert({
        where: { name: 'Operador' },
        update: {},
        create: { name: 'Operador' },
      });

      // Hashear contraseñas
      const adminPassword = await bcrypt.hash('admin123', 12);
      const operadorPassword = await bcrypt.hash('operador123', 12);

      // Crear usuarios
      console.log('👤 Creando usuarios...');
      await prisma.user.upsert({
        where: { username: 'admin' },
        update: {
          password: adminPassword,
=======
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
// prisma/seed.js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  try {
    // Crear roles primero
    console.log('👥 Creando roles...');
    const adminRole = await prisma.role.upsert({
      where: { name: 'Admin' },
      update: {},
      create: { name: 'Admin' },
    });

    const operadorRole = await prisma.role.upsert({
      where: { name: 'Operador' },
      update: {},
      create: { name: 'Operador' },
    });

    // Hashear contraseñas
    const adminPassword = await bcrypt.hash('admin123', 12);
    const operadorPassword = await bcrypt.hash('operador123', 12);

    // Crear usuarios
    console.log('👤 Creando usuarios...');
    await prisma.user.upsert({
      where: { username: 'admin' },
      update: {
        password: adminPassword,
        activo: true,
        eliminado: false,
      },
      create: {
        username: 'admin',
        nombreCompleto: 'Administrador del Sistema',
        codigo: 'ADM001',
        email: 'admin@horometro.com',
        password: adminPassword,
        activo: true,
        eliminado: false,
        roleId: adminRole.id,
      },
    });

    // OPERADORES
    const operadores = [
      {
        username: 'operador',
        nombreCompleto: 'Operador de Campo',
        codigo: 'OPR001',
        email: 'operador@horometro.com',
      },
      {
        username: 'douglas',
        nombreCompleto: 'Douglas Armando Ruíz Hernández',
        codigo: '2182',
        email: 'douglas@horometro.com',
      },
      {
        username: 'darwin',
        nombreCompleto: 'Darwin Edenilson Aguilar López',
        codigo: '1477',
        email: 'darwin@horometro.com',
      },
      {
        username: 'jesus',
        nombreCompleto: 'Jesús Hernández Rivas',
        codigo: '105',
        email: 'jesus@horometro.com',
      },
      {
        username: 'luis',
        nombreCompleto: 'Luis Alonso Guerra',
        codigo: '1428',
        email: 'luis@horometro.com',
      },
      {
        username: 'wilver',
        nombreCompleto: 'Wilver Pérez',
        codigo: '9999',
        email: 'wilver@horometro.com',
      },
      // Puedes agregar más operadores aquí si los necesitas
    ];

    for (const op of operadores) {
      await prisma.user.upsert({
        where: { username: op.username },
        update: {
          password: operadorPassword,
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
          activo: true,
          eliminado: false,
        },
        create: {
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
          username: 'admin',
          nombreCompleto: 'Administrador del Sistema',
          codigo: 'ADM001',
          email: 'admin@horometro.com',
          password: adminPassword,
          activo: true,
          eliminado: false,
          roleId: adminRole.id,
        },
      });

      // OPERADORES
      const operadores = [
        {
          username: 'operador',
          nombreCompleto: 'Operador de Campo',
          codigo: 'OPR001',
          email: 'operador@horometro.com',
        },
        {
          username: 'douglas',
          nombreCompleto: 'Douglas Armando Ruíz Hernández',
          codigo: '2182',
          email: 'douglas@horometro.com',
        },
        {
          username: 'darwin',
          nombreCompleto: 'Darwin Edenilson Aguilar López',
          codigo: '1477',
          email: 'darwin@horometro.com',
        },
        {
          username: 'jesus',
          nombreCompleto: 'Jesús Hernández Rivas',
          codigo: '105',
          email: 'jesus@horometro.com',
        },
        {
          username: 'luis',
          nombreCompleto: 'Luis Alonso Guerra',
          codigo: '1428',
          email: 'luis@horometro.com',
        },
        {
          username: 'wilver',
          nombreCompleto: 'Wilver Pérez',
          codigo: '9999',
          email: 'wilver@horometro.com',
        },
      ];

      for (const op of operadores) {
        await prisma.user.upsert({
          where: { username: op.username },
          update: {
            password: operadorPassword,
            activo: true,
            eliminado: false,
          },
          create: {
            ...op,
            password: operadorPassword,
            activo: true,
            eliminado: false,
            roleId: operadorRole.id,
          },
        });
      }

      console.log('✅ Usuarios y roles creados correctamente.');
      const totalUsers = await prisma.user.count();
      const totalRoles = await prisma.role.count();
      console.log(`   - Total Roles: ${totalRoles}`);
      console.log(`   - Total Usuarios: ${totalUsers}`);
      console.log('🎉 Seed completado exitosamente!');
    } catch (error) {
      console.error('❌ Error durante el seed:', error);
      throw error;
    }
  }

  main()
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (e) => {
      console.error('💥 Error fatal en seed:', e);
      await prisma.$disconnect();
      process.exit(1);
    });
=======
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
          ...op,
          password: operadorPassword,
          activo: true,
          eliminado: false,
          roleId: operadorRole.id,
        },
      });
    }

    console.log('✅ Usuarios y roles creados correctamente.');
    const totalUsers = await prisma.user.count();
    const totalRoles = await prisma.role.count();
    console.log(`   - Total Roles: ${totalRoles}`);
    console.log(`   - Total Usuarios: ${totalUsers}`);
    console.log('🎉 Seed completado exitosamente!');
  } catch (error) {
    console.error('❌ Error durante el seed:', error);
    throw error;
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('💥 Error fatal en seed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
