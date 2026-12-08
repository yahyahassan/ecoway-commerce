import { useMemo, useState } from 'react';
import productsData from '../data/products.json';
import { getCatalogGroup } from '../utils/catalog';

const OWNER = 'yahyahassan';
const REPO = 'ecoway-commerce';
const BRANCH = 'main';
const API = 'https://api.github.com';
const GROUPS = [
  { value: 'general-cleaning', label: 'النظافة العامة' },
  { value: 'personal-care', label: 'العناية الشخصية' },
  { value: 'gifts', label: 'الهدايا' },
];

function decodeBase64(value: string) {
  const binary = atob(value.replace(/\n/g, ''));
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
function encodeBase64(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach(byte => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}
async function fileToBase64(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  bytes.forEach(byte => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

export default function AdminPage() {
  const [token, setToken] = useState('');
  const [connected, setConnected] = useState(false);
  const [products, setProducts] = useState<any[]>(productsData.products.map((p: any, index: number) => ({
    ...p,
    __adminId: p.folder || `product-${index}`,
    catalogGroup: getCatalogGroup(p),
    images: (p.images || []).map((image: any) => ({ enabled: true, ...image })),
  })));
  const [selectedId, setSelectedId] = useState(productsData.products[0]?.folder || (productsData.products.length ? 'product-0' : ''));
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<any | null>(null);

  const selected = isCreating ? draft : products.find(p => p.__adminId === selectedId);
  const filtered = useMemo(() => products.filter(p =>
    (p.name_ar || '').includes(search) ||
    (p.name_en || '').toLowerCase().includes(search.toLowerCase()) ||
    String(p.sku).includes(search)
  ), [products, search]);

  const api = async (path: string, options: RequestInit = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token.trim()}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || `GitHub API error: ${response.status}`);
    return data;
  };

  const connect = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setStatus('جارٍ التحقق من صلاحية الاتصال بالمستودع...');
    try {
      const data = await api(`/repos/${OWNER}/${REPO}/contents/src/data/products.json?ref=${BRANCH}`);
      const parsed = JSON.parse(decodeBase64(data.content));
      setProducts(parsed.products.map((p: any, index: number) => ({
        ...p,
        __adminId: p.folder || `product-${index}`,
        catalogGroup: (p.catalogGroup || (['perfume', 'acupressure', 'device'].includes(p.category) ? 'personal-care' : p.category === 'bag' ? 'gifts' : 'general-cleaning')),
        images: (p.images || []).map((image: any) => ({ enabled: true, ...image })),
      })));
      setConnected(true);
      setStatus('تم الاتصال بالمستودع وتحميل أحدث بيانات المنتجات.');
    } catch (error: any) {
      setStatus(`تعذر الاتصال: ${error.message}. تأكد من صلاحية Contents: Read and write.`);
    } finally {
      setBusy(false);
    }
  };

  const updateSelected = (patch: Record<string, any>) => {
    if (isCreating) {
      setDraft((current: any) => current ? { ...current, ...patch } : current);
      return;
    }
    setProducts(current => current.map(p => p.__adminId === selectedId ? { ...p, ...patch } : p));
  };

  const startNewProduct = () => {
    const nextDraft = {
      __adminId: `new-${Date.now()}`,
      name_ar: '', name_en: '', sku: '', price: '', pv: '', cu: '', gft: '',
      description_ar: '', description_en: '', areas_ar: '', areas_en: '',
      details_ar: '', details_en: '', care_ar: '', care_en: '',
      images: [], folder: `Product_${Date.now()}`, category: 'other',
      catalogGroup: 'general-cleaning', isActive: true,
    };
    setDraft(nextDraft);
    setIsCreating(true);
    setIsEditing(true);
    setNewImageUrl('');
    setStatus('أدخل بيانات المنتج الجديد، ويمكنك إضافة الصور قبل الحفظ.');
  };

  const updateImage = (index: number, patch: Record<string, any>) => {
    if (!selected) return;
    updateSelected({ images: selected.images.map((image: any, i: number) => i === index ? { ...image, ...patch } : image) });
  };

  const addImageByUrl = () => {
    if (!selected || !newImageUrl.trim()) return;
    updateSelected({ images: [...selected.images, { url: newImageUrl.trim(), alt: selected.name_en || selected.name_ar, enabled: true }] });
    setNewImageUrl('');
  };

  const uploadImage = async (file?: File) => {
    if (!selected || !file) return;
    if (!file.type.startsWith('image/')) {
      setStatus('الملف المحدد ليس صورة.');
      return;
    }
    setBusy(true);
    try {
      const extension = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.[^.]+$/, '');
      const filename = `admin_${Date.now()}_${safeName}.${extension}`;
      const relativePath = `assets/products/${selected.folder}/images/${filename}`;
      const content = await fileToBase64(file);
      await api(`/repos/${OWNER}/${REPO}/contents/public/${relativePath}`, {
        method: 'PUT',
        body: JSON.stringify({
          message: `content: add image for product ${selected.sku}`,
          branch: BRANCH,
          content,
        }),
      });
      updateSelected({ images: [...selected.images, { url: relativePath, alt: selected.name_en || selected.name_ar, enabled: true }] });
      setStatus('تم رفع الصورة إلى مجلد المنتج داخل المستودع. اضغط «حفظ ونشر» لتحديث بيانات المعرض.');
    } catch (error: any) {
      setStatus(`فشل رفع الصورة: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  const saveAll = async () => {
    if (!connected) return;
    const productsToSave = isCreating && draft ? [...products, draft] : products;
    if (isCreating && draft) {
      if (!draft.name_ar?.trim() || !draft.name_en?.trim() || !String(draft.sku || '').trim() || !String(draft.price || '').trim()) {
        setStatus('يرجى إدخال اسم المنتج بالعربية والإنجليزية وكود SKU والسعر قبل الحفظ.');
        return;
      }
      if (products.some(p => String(p.sku).toLowerCase() === String(draft.sku).trim().toLowerCase())) {
        setStatus('كود SKU مستخدم بالفعل. اختر كودًا فريدًا لهذا المنتج.');
        return;
      }
    }
    setBusy(true);
    setStatus('جارٍ حفظ بيانات المنتجات في GitHub...');
    try {
      const latest = await api(`/repos/${OWNER}/${REPO}/contents/src/data/products.json?ref=${BRANCH}`);
      const duplicateSkus = productsToSave.reduce((acc: Record<string, number>, p: any) => {
        const sku = String(p.sku || '').trim().toLowerCase();
        if (sku) acc[sku] = (acc[sku] || 0) + 1;
        return acc;
      }, {});
      const duplicated = Object.entries(duplicateSkus).filter(([, count]) => count > 1).map(([sku]) => sku);
      if (duplicated.length) {
        setStatus(`لا يمكن الحفظ لوجود أكواد SKU مكررة: ${duplicated.join('، ')}. صحّح كل كود قبل النشر.`);
        setBusy(false);
        return;
      }
      const payload = {
        ...productsData,
        total: productsToSave.length,
        products: productsToSave.map(({ __adminId, ...p }: any) => ({
          ...p,
          images: p.images.map(({ url, alt, enabled }: any) => ({ url, alt, enabled: enabled !== false })),
        })),
      };
      await api(`/repos/${OWNER}/${REPO}/contents/src/data/products.json`, {
        method: 'PUT',
        body: JSON.stringify({
          message: 'content: update Ecoway catalog from admin panel',
          branch: BRANCH,
          sha: latest.sha,
          content: encodeBase64(JSON.stringify(payload, null, 2)),
        }),
      });
      setProducts(productsToSave);
      if (isCreating && draft) {
        setSelectedId(String(draft.__adminId));
        setDraft(null);
        setIsCreating(false);
      }
      setStatus('تم حفظ بيانات المنتجات والصور بنجاح في المستودع. سيبدأ GitHub Actions بناء الموقع ونشره تلقائيًا.');
    } catch (error: any) {
      setStatus(`لم يتم الحفظ: ${error.message}. لم يتم حذف بياناتك من الشاشة؛ أعد المحاولة.`);
    } finally {
      setBusy(false);
    }
  };

  const activeCount = products.filter(p => p.isActive !== false).length;
  const imageCount = products.reduce((sum, p) => sum + p.images.filter((image: any) => image.enabled !== false).length, 0);

  if (!connected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-eco-dark via-eco-main to-emerald-800 px-4 py-12 flex items-center justify-center">
        <div className="w-full max-w-xl rounded-3xl bg-white p-7 md:p-10 shadow-2xl">
          <div className="text-center mb-7">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-3xl">🌿</div>
            <p className="text-sm font-semibold text-eco-main">ECOWAY • CONTENT STUDIO</p>
            <h1 className="mt-2 text-2xl md:text-3xl font-extrabold text-gray-900">لوحة إدارة منتجات أسماء</h1>
            <p className="mt-3 text-gray-600 leading-7">إدارة بيانات المنتجات والصور وظهورها في الكتالوج، مع حفظ التغييرات مباشرة في مستودع GitHub.</p>
          </div>
          <form onSubmit={connect} className="space-y-4">
            <label className="block text-sm font-bold text-gray-700">GitHub Fine-grained Personal Access Token</label>
            <input
              type="password"
              value={token}
              onChange={e => setToken(e.target.value)}
              placeholder="أدخل رمز GitHub الخاص بك"
              autoComplete="off"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-left"
              dir="ltr"
              required
            />
            <p className="text-xs leading-6 text-gray-500">يلزم منح الرمز صلاحية Contents: Read and write لهذا المستودع فقط. يُستخدم داخل جلسة الصفحة الحالية ولا يُحفظ في الملفات أو Local Storage.</p>
            <button disabled={busy || !token.trim()} className="w-full rounded-xl bg-eco-main px-5 py-3 font-bold text-white disabled:opacity-50">
              {busy ? 'جارٍ الاتصال...' : 'الاتصال بالمستودع'}
            </button>
          </form>
          {status && <p className="mt-4 rounded-xl bg-gray-50 p-3 text-sm text-gray-700" role="status">{status}</p>}
          <p className="mt-6 text-center text-xs text-gray-400">Ecoway • Asmaa — مسؤولة البيع والتسويق</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 px-3 py-5 md:px-6 md:py-8" dir="rtl">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-emerald-700">ECOWAY • ADMIN WORKSPACE</p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">إدارة الكتالوج والصور</h1>
            <p className="mt-1 text-sm text-slate-500">أسماء — مسؤولة البيع والتسويق لمنتجات Ecoway</p>
          </div>
          <div className="flex w-full flex-wrap gap-2 md:w-auto">
            <button onClick={startNewProduct} disabled={busy} className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 font-bold text-rose-800 hover:bg-rose-100 disabled:opacity-50">+ إضافة منتج جديد</button>
            <button onClick={saveAll} disabled={busy} className="rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white disabled:opacity-50">{busy ? 'جارٍ التنفيذ...' : 'حفظ ونشر التغييرات'}</button>
            <button onClick={() => { setConnected(false); setToken(''); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600">إنهاء الجلسة</button>
          </div>
        </header>

        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[['إجمالي المنتجات', products.length], ['المنتجات الظاهرة', activeCount], ['الصور المفعلة', imageCount], ['الفئات الرئيسية', 3]].map(([label, value]) => (
            <div key={String(label)} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-2xl font-extrabold text-emerald-800">{value}</div>
              <div className="mt-1 text-xs text-slate-500">{label}</div>
            </div>
          ))}
        </div>

        {status && <div className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900" role="status">{status}</div>}

        <div className="grid min-w-0 gap-5">
          {!isEditing && <aside className="h-fit min-w-0 rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="mb-3 font-bold text-slate-800">قائمة المنتجات</h2>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحث بالاسم أو الكود..." className="mb-3 w-full rounded-xl border border-slate-200 px-3 py-2.5" />
            <div className="max-h-[65vh] space-y-2 overflow-y-auto">
              {filtered.map(p => (
                <div key={p.__adminId} className={`flex w-full items-center gap-2 rounded-xl border p-2 ${selectedId === p.__adminId ? 'border-emerald-600 bg-emerald-50' : 'border-slate-100 bg-white hover:bg-slate-50'}`}>
                  <button type="button" onClick={() => { setIsCreating(false); setDraft(null); setSelectedId(p.__adminId); setIsEditing(true); }} className="flex min-w-0 flex-1 items-center gap-3 text-right">
                    <img src={p.images.find((image: any) => image.enabled !== false)?.url || ''} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-slate-100 object-contain" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-slate-800">{p.name_ar || p.name_en}</span>
                      <span className="block text-xs text-slate-500">SKU: {p.sku} • {p.price}</span>
                      {products.filter(item => String(item.sku).toLowerCase() === String(p.sku).toLowerCase()).length > 1 && <span className="mt-1 inline-block rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">كود مكرر</span>}
                    </span>
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${p.isActive === false ? 'bg-slate-300' : 'bg-emerald-500'}`} />
                  </button>
                  <button type="button" disabled={busy} onClick={() => {
                    const label = p.name_ar || p.name_en || p.sku;
                    if (!window.confirm(`هل تريد إزالة المنتج «${label}» من قائمة المنتجات؟ لن يُحذف من GitHub إلا بعد الضغط على حفظ ونشر التغييرات.`)) return;
                    setProducts(current => current.filter(item => item.__adminId !== p.__adminId));
                    if (selectedId === p.__adminId) { setSelectedId(''); setIsEditing(false); }
                    setStatus(`تمت إزالة «${label}» من قائمة التعديلات فقط. لن يتغير الموقع حتى تضغط حفظ ونشر التغييرات.`);
                  }} className="shrink-0 rounded-lg border border-rose-200 px-2.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50">حذف</button>
                </div>
              ))}
            </div>
          </aside>}

          {isEditing && selected && (
            <section className="min-w-0 space-y-5">
              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3"><button type="button" onClick={() => { setIsEditing(false); setIsCreating(false); setDraft(null); }} className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50">← قائمة المنتجات</button><div className="min-w-0"><h2 className="break-words text-xl font-extrabold text-slate-900">{isCreating ? 'إضافة منتج جديد' : (selected.name_ar || selected.name_en)}</h2><p className="text-xs text-slate-500">SKU: {selected.sku || 'سيتم تحديده'}</p></div></div>
                  <label className="flex max-w-full items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm font-semibold">
                    <input type="checkbox" checked={selected.isActive !== false} onChange={e => updateSelected({ isActive: e.target.checked })} />
                    إظهار المنتج في المتجر
                  </label>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {[
                    ['name_ar', 'اسم المنتج بالعربية'], ['name_en', 'اسم المنتج بالإنجليزية'],
                    ['price', 'السعر'], ['sku', 'كود المنتج (SKU)'], ['pv', 'PV'], ['cu', 'CU'], ['gft', 'GFT'],
                  ].map(([key, label]) => (
                    <label key={key} className="block text-sm font-semibold text-slate-700">{label}
                      <input value={selected[key] || ''} onChange={e => updateSelected({ [key]: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" />
                    </label>
                  ))}
                  <label className="block text-sm font-semibold text-slate-700">التصنيف الرئيسي
                    <select value={selected.catalogGroup} onChange={e => updateSelected({ catalogGroup: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5">
                      {GROUPS.map(group => <option key={group.value} value={group.value}>{group.label}</option>)}
                    </select>
                  </label>
                  <label className="block text-sm font-semibold text-slate-700">التصنيف التفصيلي
                    <input value={selected.category || ''} onChange={e => updateSelected({ category: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" />
                  </label>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {[
                    ['description_ar', 'الوصف بالعربية'], ['description_en', 'الوصف بالإنجليزية'],
                    ['areas_ar', 'مناطق الاستخدام بالعربية'], ['areas_en', 'مناطق الاستخدام بالإنجليزية'],
                    ['details_ar', 'التفاصيل والمكونات بالعربية'], ['details_en', 'التفاصيل والمكونات بالإنجليزية'],
                    ['care_ar', 'تعليمات الاستخدام والعناية بالعربية'], ['care_en', 'تعليمات الاستخدام والعناية بالإنجليزية'],
                  ].map(([key, label]) => (
                    <label key={key} className="block text-sm font-semibold text-slate-700">{label}
                      <textarea rows={4} value={selected[key] || ''} onChange={e => updateSelected({ [key]: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-normal leading-6" />
                    </label>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div><h2 className="text-lg font-extrabold text-slate-900">معرض صور المنتج</h2><p className="text-sm text-slate-500">فعّل أو عطّل أي صورة، وأضف صورًا جديدة إلى مجلد المنتج في GitHub.</p></div>
                  <label className="cursor-pointer rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white">
                    رفع صورة إلى GitHub
                    <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={e => uploadImage(e.target.files?.[0])} />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                  {selected.images.map((image: any, index: number) => (
                    <div key={image.url + index} className={`overflow-hidden rounded-xl border ${image.enabled === false ? 'border-slate-200 opacity-50' : 'border-emerald-100'}`}>
                      <div className="aspect-square bg-slate-50"><img src={image.url} alt={image.alt || ''} className="h-full w-full object-contain p-2" /></div>
                      <div className="space-y-2 p-2">
                        <p className="truncate text-[11px] text-slate-500" title={image.url}>{image.url.split('/').pop()}</p>
                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <input type="checkbox" checked={image.enabled !== false} onChange={e => updateImage(index, { enabled: e.target.checked })} />
                          عرض الصورة في المتجر
                        </label>
                        <div className="flex items-center justify-between gap-2"><button type="button" onClick={() => updateImage(index, { enabled: image.enabled === false })} className="text-xs font-semibold text-emerald-700">{image.enabled === false ? 'تفعيل الصورة' : 'تعطيل الصورة'}</button><button type="button" onClick={() => { if (window.confirm('هل تريد حذف هذه الصورة من معرض المنتج؟ سيتم تطبيق الحذف عند حفظ ونشر التعديلات.')) updateSelected({ images: selected.images.filter((_: any, imageIndex: number) => imageIndex !== index) }); }} className="text-xs font-semibold text-rose-600">حذف الصورة</button></div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <input value={newImageUrl} onChange={e => setNewImageUrl(e.target.value)} placeholder="أضف رابط صورة موجودة..." dir="ltr" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-left" />
                  <button onClick={addImageByUrl} className="rounded-xl border border-emerald-700 px-4 py-2.5 text-sm font-bold text-emerald-800">إضافة الرابط للمعرض</button>
                </div>
              </div>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                {isCreating && <button onClick={() => { setIsCreating(false); setDraft(null); setIsEditing(false); setStatus('تم إلغاء إنشاء المنتج الجديد دون حفظ.'); }} className="rounded-xl border border-slate-200 px-5 py-3 font-bold text-slate-600">إلغاء</button>}
                <button onClick={saveAll} disabled={busy} className="rounded-xl bg-emerald-700 px-7 py-3 font-bold text-white disabled:opacity-50">{busy ? 'جارٍ الحفظ...' : 'حفظ جميع التعديلات في GitHub'}</button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
