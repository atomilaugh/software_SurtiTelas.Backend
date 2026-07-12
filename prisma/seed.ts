import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const PERMISSIONS: { code: string; description: string; module: string }[] = [
  { code: 'catalog:read', description: 'Ver catálogo', module: 'catalog' },
  { code: 'catalog:create', description: 'Crear productos', module: 'catalog' },
  { code: 'catalog:update', description: 'Editar productos', module: 'catalog' },
  { code: 'catalog:delete', description: 'Eliminar productos', module: 'catalog' },
  { code: 'catalog:publish', description: 'Publicar/despublicar', module: 'catalog' },
  { code: 'customers:read', description: 'Ver clientes', module: 'customers' },
  { code: 'customers:create', description: 'Crear clientes', module: 'customers' },
  { code: 'customers:update', description: 'Editar clientes', module: 'customers' },
  { code: 'orders:read', description: 'Ver pedidos', module: 'orders' },
  { code: 'orders:create', description: 'Crear pedidos', module: 'orders' },
  { code: 'orders:update', description: 'Cambiar estado de pedidos', module: 'orders' },
  { code: 'stock:read', description: 'Ver inventario', module: 'stock' },
  { code: 'stock:create', description: 'Gestionar insumos/proveedores', module: 'stock' },
  { code: 'stock:move', description: 'Registrar movimientos', module: 'stock' },
  { code: 'production:read', description: 'Ver producción', module: 'production' },
  { code: 'production:create', description: 'Crear órdenes de producción', module: 'production' },
  { code: 'production:update', description: 'Actualizar avance', module: 'production' },
  { code: 'auth:manage', description: 'Gestionar usuarios y roles', module: 'auth' },
];

const ROLE_PERMISSIONS: Record<Role, string[]> = {
  ADMIN: PERMISSIONS.map((p) => p.code),
  ASESOR: [
    'catalog:read', 'catalog:create', 'catalog:update', 'catalog:publish',
    'customers:read', 'customers:create', 'customers:update',
    'orders:read', 'orders:create', 'orders:update',
    'stock:read', 'production:read',
  ],
  DOMICILIARIO: ['orders:read', 'orders:update'],
  CLIENTE: ['catalog:read', 'orders:read', 'orders:create'],
};

async function main() {
  console.log('🌱 Sembrando base de datos SurtiTelas…');

  await prisma.rolePermission.deleteMany();
  await prisma.permission.deleteMany();

  for (const p of PERMISSIONS) {
    await prisma.permission.create({ data: p });
  }

  for (const role of Object.keys(ROLE_PERMISSIONS) as Role[]) {
    const codes = ROLE_PERMISSIONS[role];
    for (const code of codes) {
      const permission = await prisma.permission.findUnique({ where: { code } });
      if (permission) {
        await prisma.rolePermission.create({
          data: { role, permissionId: permission.id },
        });
      }
    }
  }
  console.log('✓ Roles y permisos creados');

  const adminEmail = 'admin@surtitelas.com';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('SurtiTelas2025*', 12);
    await prisma.user.create({
      data: {
        email: adminEmail,
        nombre: 'Administrador SurtiTelas',
        passwordHash,
        role: Role.ADMIN,
      },
    });
    console.log('✓ Usuario admin creado (admin@surtitelas.com / SurtiTelas2025*)');
  }

  const categories = [
    { nombre: 'Camisetas', slug: 'camisetas' },
    { nombre: 'Blusas', slug: 'blusas' },
    { nombre: 'Vestidos', slug: 'vestidos' },
    { nombre: 'Pantalones', slug: 'pantalones' },
    { nombre: 'Faldas', slug: 'faldas' },
    { nombre: 'Chaquetas', slug: 'chaquetas' },
    { nombre: 'Accesorios', slug: 'accesorios' },
  ];
  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
  }
  console.log('✓ Categorías creadas');

  const camisetas = await prisma.category.findUnique({ where: { slug: 'camisetas' } });
  const existingProduct = await prisma.product.findUnique({ where: { ref: 'REF-001' } });
  if (camisetas && !existingProduct) {
    await prisma.product.create({
      data: {
        ref: 'REF-001',
        codigo: 'PROD-001',
        nombre: 'Camiseta básica de algodón',
        descripcion: 'Camiseta de algodón 100%',
        categoriaId: camisetas.id,
        subcategoria: 'manga-corta',
        marca: 'SurtiTelas',
        precio: 25000,
        cantidadStock: 120,
        stockStatus: 'OK',
        estado: 'ACTIVO',
        tela: 'Algodón',
        colores: ['Blanco', 'Negro'],
        tallas: ['S', 'M', 'L', 'XL'],
        imagenes: [],
        publicado: true,
        destacado: true,
        nuevo: true,
      },
    });
  }
  console.log('✓ Producto de ejemplo creado (REF-001)');

  const adminUser = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (adminUser) {
    const existingCustomer = await prisma.customer.findFirst({ where: { nit: '900123456-7' } });
    if (!existingCustomer) {
      await prisma.customer.create({
        data: {
          nombre: 'Juan Pérez',
          ciudad: 'Bogotá',
          telefono: '3001234567',
          nit: '900123456-7',
          asesorId: adminUser.id,
          cupoTotal: 1000000,
          cupoUsado: 0,
          deudaVencida: 0,
          isTrustedCustomer: true,
          estado: 'ACTIVO',
        },
      });
      console.log('✓ Cliente demo creado (Juan Pérez)');
    }
  }

  console.log('🎉 Seed completado');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
