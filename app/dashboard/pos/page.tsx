'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { ShoppingCart, Search, Plus, Minus, Trash2, Loader2, CheckCircle, Check, Printer } from 'lucide-react';
import { useToast } from '../../components/Toast';

interface Kategori {
  id: string;
  name: string;
}

interface StokPerCabang {
  quantity: number;
  minStock: number;
  cabangId: string;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  hargaJual: number;
  kategoriId: string | null;
  kategori: Kategori | null;
  stokEntries: StokPerCabang[];
}

interface CartItem {
  product: Product;
  quantity: number;
  availableStock: number;
}

export default function POSPage() {
  const { data: session } = useSession();
  const currentBranchId = (session?.user as any)?.cabangId;
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Kategori[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'EWALLET'>('CASH');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const [receiptData, setReceiptData] = useState<any>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  const fetchProductsAndMetadata = async () => {
    setIsLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/kategori'),
      ]);
      const prodData = await prodRes.json();
      const catData = await catRes.json();

      if (Array.isArray(prodData)) setProducts(prodData);
      if (Array.isArray(catData)) setCategories(catData);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProductsAndMetadata();
  }, []);

  const filteredProducts = products.filter((p) => {
    const branchStock = p.stokEntries.find((se) => se.cabangId === currentBranchId);
    if (!branchStock) return false;

    const matchesCategory = selectedCategory === '' || p.kategoriId === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  const getBranchStockQty = (product: Product) => {
    const entry = product.stokEntries.find((se) => se.cabangId === currentBranchId);
    return entry ? entry.quantity : 0;
  };

  const addToCart = (product: Product) => {
    const availableStock = getBranchStockQty(product);
    if (availableStock <= 0) {
      showToast('Stok produk habis', 'error');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= availableStock) {
          showToast(`Stok terbatas, hanya tersedia ${availableStock} unit`, 'warning');
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1, availableStock }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const nextQty = item.quantity + delta;
            if (nextQty > item.availableStock) {
              showToast(`Stok terbatas, hanya tersedia ${item.availableStock} unit`, 'warning');
              return item;
            }
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const calculateSubtotal = () => {
    return cart.reduce((acc, item) => acc + item.product.hargaJual * item.quantity, 0);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsCheckingOut(true);
    setCheckoutError('');

    try {
      const itemsPayload = cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      }));

      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: itemsPayload,
          metodeBayar: paymentMethod,
        }),
      });

      const data = await res.json();

      if (res.ok && !data.error) {
        showToast('Transaksi Berhasil!', 'success');
        setReceiptData(data);
        setIsReceiptOpen(true);
        setCart([]);
        fetchProductsAndMetadata();
      } else {
        setCheckoutError(data.error || 'Checkout gagal.');
        showToast(data.error || 'Checkout gagal.', 'error');
      }
    } catch (err) {
      setCheckoutError('Koneksi bermasalah. Gagal checkout.');
      showToast('Koneksi bermasalah. Gagal checkout.', 'error');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col xl:flex-row gap-6 font-sans antialiased text-gray-800 h-[calc(100vh-140px)]">
      <div className="flex-1 flex flex-col h-full bg-white rounded-2xl p-6 shadow-sm border border-gray-100 min-w-0 overflow-hidden">
        <div className="space-y-4 shrink-0">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Kasir POS</h1>
            <span className="text-xs font-semibold px-3 py-1 bg-maroon/10 text-maroon rounded-full border border-maroon/20">
              Kasir Aktif
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Search size={18} />
              </span>
              <input
                type="text"
                placeholder="Cari produk berdasarkan SKU atau Nama..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm focus:border-maroon focus:ring-maroon"
              />
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-gray-200 py-2.5 px-4 text-sm focus:border-maroon focus:ring-maroon sm:w-48"
            >
              <option value="">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto mt-6 pr-1">
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-maroon" />
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((p) => {
                const stock = getBranchStockQty(p);
                const isOutOfStock = stock <= 0;
                
                return (
                  <button
                    key={p.id}
                    onClick={() => addToCart(p)}
                    disabled={isOutOfStock}
                    className={`flex flex-col text-left justify-between rounded-xl border p-4 transition-all hover:shadow-md ${
                      isOutOfStock 
                        ? 'bg-gray-50 border-gray-100 opacity-60 pointer-events-none' 
                        : 'bg-white border-gray-100 hover:border-maroon/40 active:scale-[0.98]'
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block">SKU: {p.sku}</span>
                      <h3 className="mt-1 font-bold text-gray-900 leading-tight line-clamp-2">{p.name}</h3>
                      <span className="mt-0.5 text-xs text-gray-400 block">{p.kategori?.name || '-'}</span>
                    </div>

                    <div className="mt-4 flex items-center justify-between w-full border-t border-gray-50 pt-3">
                      <div>
                        <span className="text-[10px] text-gray-400 block">Harga Jual</span>
                        <span className="text-sm font-extrabold text-maroon">Rp {p.hargaJual.toLocaleString('id-ID')}</span>
                      </div>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        isOutOfStock 
                          ? 'bg-red-50 text-red-600' 
                          : stock <= 10 
                          ? 'bg-amber-50 text-amber-600' 
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {isOutOfStock ? 'Habis' : `Stok: ${stock}`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col h-64 items-center justify-center text-center text-gray-400">
              <p className="text-sm">Tidak ada produk yang cocok dengan pencarian / cabang Anda.</p>
            </div>
          )}
        </div>
      </div>

      <div className="w-full xl:w-96 flex flex-col h-full bg-white rounded-2xl p-6 shadow-sm border border-gray-100 shrink-0 overflow-hidden">
        <h2 className="text-xl font-bold text-gray-950 border-b border-gray-100 pb-4 shrink-0 flex items-center gap-2">
          <ShoppingCart size={20} className="text-maroon" />
          Detail Keranjang
        </h2>

        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {cart.length > 0 ? (
            cart.map((item) => (
              <div key={item.product.id} className="flex gap-3 rounded-xl border border-slate-50 p-3 bg-slate-50/30">
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-gray-900 truncate leading-tight">{item.product.name}</h4>
                  <span className="text-[10px] text-gray-400">Rp {item.product.hargaJual.toLocaleString('id-ID')}</span>
                  <div className="text-[10px] font-bold text-maroon mt-1">
                    Total: Rp {(item.product.hargaJual * item.quantity).toLocaleString('id-ID')}
                  </div>
                </div>

                <div className="flex flex-col items-end justify-between shrink-0">
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>

                  <div className="flex items-center gap-2 border border-gray-100 rounded-lg bg-white p-0.5 mt-2">
                    <button
                      onClick={() => updateQuantity(item.product.id, -1)}
                      className="p-1 hover:bg-slate-50 text-gray-500 rounded"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-xs font-mono font-bold w-5 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, 1)}
                      className="p-1 hover:bg-slate-50 text-gray-500 rounded"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col h-48 items-center justify-center text-center text-gray-400">
              <p className="text-xs">Keranjang kosong. Pilih barang di sebelah kiri.</p>
            </div>
          )}
        </div>

        <div className="border-t border-gray-100 pt-4 shrink-0 space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-gray-500">Subtotal Belanja</span>
            <span className="font-extrabold text-gray-950 text-lg">Rp {calculateSubtotal().toLocaleString('id-ID')}</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Metode Pembayaran</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['CASH', 'CARD', 'EWALLET'] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`py-2 px-1 text-xs font-semibold rounded-lg border text-center transition-all ${
                    paymentMethod === method
                      ? 'bg-maroon/10 border-maroon text-maroon'
                      : 'bg-white border-gray-200 text-gray-500 hover:bg-slate-50'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          {checkoutError && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs font-semibold text-red-600">
              {checkoutError}
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || isCheckingOut}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-maroon py-3.5 text-sm font-bold text-white shadow-lg shadow-maroon/20 hover:bg-maroon-light active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
          >
            {isCheckingOut ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Memproses...</span>
              </>
            ) : (
              <>
                <Check size={16} />
                <span>Selesaikan Transaksi</span>
              </>
            )}
          </button>
        </div>
      </div>

      {isReceiptOpen && receiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100 p-6 flex flex-col items-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 mb-3 print:hidden">
              <CheckCircle size={24} />
            </div>
            
            <h3 className="text-lg font-bold text-gray-900 print:hidden">Pembayaran Berhasil!</h3>
            <p className="text-xs text-gray-500 mb-6 print:hidden">Detail transaksi penjualan terbit di bawah.</p>

            <div id="thermal-receipt" className="w-full font-mono text-xs text-slate-850 p-4 border border-slate-200 rounded-lg bg-stone-50/50 print:border-0 print:bg-white print:p-0">
              <div className="text-center space-y-1 mb-4 border-b border-dashed border-slate-300 pb-3">
                <h4 className="text-sm font-black uppercase tracking-widest text-slate-950">
                  {receiptData.toko?.name || 'INVENTRA'}
                </h4>
                <p className="text-[10px] text-slate-500 leading-tight">
                  {receiptData.cabang?.name}<br />
                  {receiptData.cabang?.address || ''}
                </p>
              </div>

              <div className="space-y-0.5 text-[10px] text-slate-600 mb-4 pb-2 border-b border-dashed border-slate-300">
                <div className="flex justify-between">
                  <span>No Invoice:</span>
                  <span className="font-bold text-slate-900">#{receiptData.id.substring(receiptData.id.length - 8).toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tanggal:</span>
                  <span>{new Date(receiptData.createdAt).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kasir:</span>
                  <span>{receiptData.user?.name || receiptData.user?.username}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bayar via:</span>
                  <span className="font-bold text-slate-950">{receiptData.metodeBayar}</span>
                </div>
              </div>

              <div className="space-y-2 mb-4 border-b border-dashed border-slate-300 pb-3">
                {receiptData.items?.map((item: any) => (
                  <div key={item.id} className="space-y-0.5">
                    <div className="flex justify-between font-bold text-slate-900 text-[11px]">
                      <span>{item.product?.name}</span>
                      <span>Rp {(item.hargaJual * item.quantity).toLocaleString('id-ID')}</span>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {item.quantity} x Rp {item.hargaJual.toLocaleString('id-ID')}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-slate-900 text-[11px] font-bold">
                <div className="flex justify-between text-sm font-black border-t border-double border-slate-900 pt-2 text-maroon">
                  <span>TOTAL BELANJA</span>
                  <span>Rp {receiptData.total.toLocaleString('id-ID')}</span>
                </div>
              </div>
              
              <div className="text-center text-[9px] text-slate-400 mt-6 border-t border-dashed border-slate-300 pt-3">
                Terima Kasih atas Kunjungan Anda!
              </div>
            </div>

            <div className="mt-6 flex gap-3 w-full print:hidden">
              <button
                onClick={handlePrint}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 py-3 text-xs font-semibold text-gray-700 hover:bg-slate-50 active:scale-[0.98]"
              >
                <Printer size={14} />
                Cetak Struk
              </button>
              <button
                onClick={() => setIsReceiptOpen(false)}
                className="flex-1 inline-flex items-center justify-center rounded-xl bg-maroon py-3 text-xs font-semibold text-white shadow-lg shadow-maroon/20 hover:bg-maroon-light active:scale-[0.98]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
