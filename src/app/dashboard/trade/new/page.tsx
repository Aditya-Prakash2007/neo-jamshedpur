'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PostTradePage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Hardware',
    condition: 'new',
    price: '',
  });
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/trades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, images }),
      });

      if (res.ok) {
        // Successful post redirects back to the grid (which handles the socket updates)
        router.push('/dashboard/trade');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6, color: 'var(--cyan)' }}>
        List Resource
      </h1>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
        Broadcast items for trade on the Exchange Network.
      </p>

      <form onSubmit={handleSubmit} className="cyber-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
        
        <div>
          <label style={labelStyle}>ITEM TITLE</label>
          <input required type="text" className="dash-input" placeholder="e.g. Cyberdeck Model 4" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>DESCRIPTION</label>
          <textarea required className="dash-input" rows={4} placeholder="Hardware specs and history..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} style={{...inputStyle, resize: 'vertical'}} />
        </div>

        <div>
          <label style={labelStyle}>IMAGES (UPLOAD PHOTOS)</label>
          <input type="file" accept="image/*" multiple onChange={handleImageChange} style={{...inputStyle, background: 'rgba(255,255,255,0.05)', color: 'var(--text-dim)', border: '1px dashed var(--border)'}} />
          <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
            {images.map((img, i) => (
              <div key={i} style={{ position: 'relative', width: 80, height: 80, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <button type="button" onClick={() => setImages(images.filter((_, idx) => idx !== i))} style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(0,0,0,0.7)', color: 'white', border: 'none', borderRadius: '50%', width: 20, height: 20, fontSize: 12, cursor: 'pointer' }}>×</button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label style={labelStyle}>CATEGORY</label>
            <select className="dash-input" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} style={inputStyle}>
              <option value="Hardware">Hardware</option>
              <option value="Digital">Digital Goods / Keys</option>
              <option value="Supplies">Supplies / Rations</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>CONDITION</label>
             <select className="dash-input" value={formData.condition} onChange={e => setFormData({...formData, condition: e.target.value})} style={inputStyle}>
              <option value="new">Pristine / New</option>
              <option value="like_new">Like New</option>
              <option value="good">Functional / Good</option>
              <option value="fair">Needs Repair / Fair</option>
              <option value="poor">Scrap / Poor</option>
            </select>
          </div>
        </div>

        <div>
          <label style={labelStyle}>ASKING PRICE (₹)</label>
          <input required type="number" min="0" className="dash-input" placeholder="Price or 0 for direct barter trade" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} style={inputStyle} />
        </div>

        <button type="submit" className="btn-cyber" disabled={loading} style={{ marginTop: 10 }}>
          {loading ? 'Transmitting...' : 'Upload to Exchange'}
        </button>
      </form>
    </div>
  );
}

const labelStyle = { display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '0.06em' };
const inputStyle = { padding: '12px 14px', width: '100%', boxSizing: 'border-box' as any };
