const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  await prisma.transactionItem.deleteMany({});
  await prisma.transaction.deleteMany({});
  await prisma.stokPerCabang.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.supplier.deleteMany({});
  await prisma.kategori.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.cabang.deleteMany({});
  await prisma.toko.deleteMany({});

  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const kasirPasswordHash = await bcrypt.hash('kasir123', 10);

  const toko = await prisma.toko.create({
    data: {
      name: 'Inventra',
      address: 'Jl. Jenderal Sudirman No. 21, Jakarta Selatan',
      phone: '021-5550199',
    },
  });

  const cabangJakarta = await prisma.cabang.create({
    data: {
      name: 'Cabang Jakarta Pusat',
      address: 'Jl. H.R. Rasuna Said No. 10, Jakarta Selatan',
      tokoId: toko.id,
    },
  });

  const cabangBandung = await prisma.cabang.create({
    data: {
      name: 'Cabang Bandung Dago',
      address: 'Jl. Ir. H. Juanda No. 84, Bandung',
      tokoId: toko.id,
    },
  });

  const owner = await prisma.user.create({
    data: {
      username: 'owner',
      name: 'Hendra Wijaya',
      password: adminPasswordHash,
      role: 'ADMIN',
      email: 'owner@inventra.com',
      tokoId: toko.id,
    },
  });

  const kasirJakarta = await prisma.user.create({
    data: {
      username: 'kasir_jakarta',
      name: 'Budi Santoso',
      password: kasirPasswordHash,
      role: 'STAFF',
      email: 'budi@inventra.com',
      cabangId: cabangJakarta.id,
      tokoId: toko.id,
    },
  });

  const kasirBandung = await prisma.user.create({
    data: {
      username: 'kasir_bandung',
      name: 'Ani Lestari',
      password: kasirPasswordHash,
      role: 'STAFF',
      email: 'ani@inventra.com',
      cabangId: cabangBandung.id,
      tokoId: toko.id,
    },
  });

  const katFrozen = await prisma.kategori.create({
    data: { name: 'Frozen Food', tokoId: toko.id }
  });

  const katSnack = await prisma.kategori.create({
    data: { name: 'Snack & Makanan Ringan', tokoId: toko.id }
  });

  const supCP = await prisma.supplier.create({
    data: { name: 'PT Charoen Pokphand Indonesia', contact: '021-6912501', tokoId: toko.id }
  });

  const supIndofood = await prisma.supplier.create({
    data: { name: 'PT Indofood CBP Sukses Makmur', contact: '0811-1933-400', tokoId: toko.id }
  });

  const supMacro = await prisma.supplier.create({
    data: { name: 'PT Macroprima Panganutama', contact: '021-5795099', tokoId: toko.id }
  });

  const supCedea = await prisma.supplier.create({
    data: { name: 'PT Cedea Seafood Indonesia', contact: '021-5437890', tokoId: toko.id }
  });

  const frozenBrands = ['Fiesta', 'Champ', 'So Good', 'Belfoods', 'Kanzler', 'Cedea', 'Bernardi', 'Golden Farm'];
  const frozenItems = ['Chicken Nugget', 'Chicken Karage', 'Spicy Wing', 'Sosis Sapi', 'Sosis Ayam', 'Bakso Sapi', 'Bakso Ikan', 'Fish Roll', 'Crab Stick', 'French Fries', 'Otak-Otak'];
  const frozenSizes = ['250g', '500g', '1kg'];

  const snackBrands = ['Chitato', 'Qtela', 'Taro', 'Kusuka', 'Bengbeng', 'Silverqueen', 'Nabati', 'Oreo', 'Roma', 'Nextar', 'Pringles', 'Chiki'];
  const snackItems = ['Keripik Singkong', 'Keripik Kentang', 'Cokelat Bar', 'Wafer Cokelat', 'Biskuit Vanilla', 'Roll Cokelat', 'Ekstrudat Jagung', 'Snack Rumput Laut'];
  const snackSizes = ['40g', '95g', '150g', '200g'];

  const productsList = [];

  for (let i = 1; i <= 65; i++) {
    const brand = frozenBrands[i % frozenBrands.length];
    const item = frozenItems[i % frozenItems.length];
    const size = frozenSizes[i % frozenSizes.length];
    const name = `${brand} ${item} ${size} v${i}`;
    const sku = `FRZ-${brand.substring(0, 3).toUpperCase()}-${i.toString().padStart(3, '0')}`;
    
    let supplierId = supCP.id;
    if (brand === 'Kanzler') supplierId = supMacro.id;
    else if (brand === 'Cedea') supplierId = supCedea.id;

    const basePrice = 15000 + (i * 450);
    const hargaBeli = Math.round(basePrice / 500) * 500;
    const hargaJual = Math.round((hargaBeli * 1.3) / 500) * 500;

    productsList.push({
      name,
      sku,
      hargaBeli,
      hargaJual,
      kategoriId: katFrozen.id,
      supplierId,
      tokoId: toko.id,
    });
  }

  for (let i = 1; i <= 65; i++) {
    const brand = snackBrands[i % snackBrands.length];
    const item = snackItems[i % snackItems.length];
    const size = snackSizes[i % snackSizes.length];
    const name = `${brand} ${item} ${size} v${i}`;
    const sku = `SNK-${brand.substring(0, 3).toUpperCase()}-${i.toString().padStart(3, '0')}`;

    const basePrice = 4000 + (i * 200);
    const hargaBeli = Math.round(basePrice / 100) * 100;
    const hargaJual = Math.round((hargaBeli * 1.25) / 100) * 100;

    productsList.push({
      name,
      sku,
      hargaBeli,
      hargaJual,
      kategoriId: katSnack.id,
      supplierId: supIndofood.id,
      tokoId: toko.id,
    });
  }

  const createdProducts = [];
  for (const prodData of productsList) {
    const p = await prisma.product.create({
      data: prodData,
    });
    createdProducts.push(p);
  }

  for (const prod of createdProducts) {
    const qtyJkt = 10 + Math.floor(Math.random() * 90);
    const minJkt = 5 + Math.floor(Math.random() * 10);
    await prisma.stokPerCabang.create({
      data: {
        productId: prod.id,
        cabangId: cabangJakarta.id,
        quantity: qtyJkt,
        minStock: minJkt,
      },
    });

    const qtyBdg = 10 + Math.floor(Math.random() * 90);
    const minBdg = 5 + Math.floor(Math.random() * 10);
    await prisma.stokPerCabang.create({
      data: {
        productId: prod.id,
        cabangId: cabangBandung.id,
        quantity: qtyBdg,
        minStock: minBdg,
      },
    });
  }

  const now = new Date();
  const txList = [];

  for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
    const count = 5 + Math.floor(Math.random() * 6);
    
    for (let t = 0; t < count; t++) {
      const day = 1 + Math.floor(Math.random() * 27);
      const hour = 8 + Math.floor(Math.random() * 12);
      const minute = Math.floor(Math.random() * 60);
      const date = new Date(now.getFullYear(), now.getMonth() - monthOffset, day, hour, minute);

      const isJakarta = Math.random() > 0.5;
      const branchId = isJakarta ? cabangJakarta.id : cabangBandung.id;
      const uId = isJakarta ? kasirJakarta.id : kasirBandung.id;

      const itemCount = 1 + Math.floor(Math.random() * 3);
      const itemsData = [];
      let totalAmount = 0;

      for (let k = 0; k < itemCount; k++) {
        const prod = createdProducts[Math.floor(Math.random() * createdProducts.length)];
        const qty = 1 + Math.floor(Math.random() * 4);
        
        itemsData.push({
          productId: prod.id,
          quantity: qty,
          hargaJual: prod.hargaJual,
          hargaBeli: prod.hargaBeli,
        });

        totalAmount += qty * prod.hargaJual;
      }

      const paymentMethods = ['CASH', 'CARD', 'EWALLET'];
      const metodeBayar = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];

      await prisma.transaction.create({
        data: {
          createdAt: date,
          total: totalAmount,
          metodeBayar,
          userId: uId,
          cabangId: branchId,
          tokoId: toko.id,
          items: {
            create: itemsData,
          },
        },
      });
    }
  }

  console.log(`Database seeded with 130 SKUs and 6 months of history.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
