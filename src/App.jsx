import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './App.css'

// ── Formspree endpoint IDs — replace with your own from formspree.io ──
const FORMSPREE_HOST_ID  = 'YOUR_HOST_FORM_ID'   // host inquiry form
const FORMSPREE_ALERT_ID = 'YOUR_ALERT_FORM_ID'  // email alert signup

// Fix leaflet default icon paths broken by bundlers
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// ── Sample Data ──────────────────────────────────────────────
const SALES = [
  {
    id: 1,
    title: 'Elegant Bethesda Estate',
    address: '4821 Elm Street, Bethesda, MD 20814',
    lat: 38.9807, lng: -77.1002,
    distance: 8,
    dates: ['2026-04-18', '2026-04-19'],
    hours: '9:00 AM – 4:00 PM',
    status: 'upcoming',
    description: 'Decades of collected antiques, fine china, Mid-Century furniture, and an impressive art collection from a longtime Bethesda family.',
    categories: ['Furniture', 'Art', 'China', 'Jewelry', 'Books'],
    items: [
      { id:1, name:'Victorian Mahogany Armoire', price:1200, category:'Furniture' },
      { id:2, name:'Sterling Silver Tea Service', price:850, category:'Silver' },
      { id:3, name:'Original Oil on Canvas — Landscape', price:2400, category:'Art' },
      { id:4, name:'Set of 12 Wedgwood Dinner Plates', price:320, category:'China' },
      { id:5, name:'Tiffany & Co. Pearl Necklace', price:1800, category:'Jewelry' },
      { id:6, name:'Mid-Century Eames Lounge Chair', price:3200, category:'Furniture' },
    ]
  },
  {
    id: 2,
    title: 'Annapolis Colonial Home',
    address: '112 Randall Street, Annapolis, MD 21401',
    lat: 38.9784, lng: -76.4922,
    distance: 31,
    dates: ['2026-04-19', '2026-04-20'],
    hours: '8:00 AM – 3:00 PM',
    status: 'upcoming',
    description: 'Beautiful colonial home filled with nautical antiques, maritime art, colonial-era furniture, and a remarkable collection of vintage maps.',
    categories: ['Nautical', 'Maps', 'Furniture', 'Silver', 'Clocks'],
    items: [
      { id:7,  name:"Ship Captain's Desk — Circa 1890", price:2800, category:'Furniture' },
      { id:8,  name:'Framed Vintage Maryland Map — 1843', price:650, category:'Maps' },
      { id:9,  name:"Brass Ship's Compass", price:480, category:'Nautical' },
      { id:10, name:'Grandfather Clock — Howard Miller', price:1600, category:'Clocks' },
      { id:11, name:'Sterling Candelabra Set', price:720, category:'Silver' },
      { id:12, name:"Naval Officer's Portrait — Oil", price:1100, category:'Art' },
    ]
  },
  {
    id: 3,
    title: 'Silver Spring Mid-Century Collection',
    address: '7703 Georgia Avenue, Silver Spring, MD 20910',
    lat: 38.9940, lng: -77.0260,
    distance: 14,
    dates: ['2026-04-25', '2026-04-26', '2026-04-27'],
    hours: '10:00 AM – 5:00 PM',
    status: 'upcoming',
    description: 'A stunning Mid-Century Modern home being cleared — complete furniture sets, vintage electronics, record collections, and designer pieces.',
    categories: ['Mid-Century', 'Vinyl Records', 'Electronics', 'Furniture', 'Ceramics'],
    items: [
      { id:13, name:'Knoll Tulip Dining Table + 6 Chairs', price:4200, category:'Furniture' },
      { id:14, name:'Vintage Marantz Receiver + Turntable', price:890, category:'Electronics' },
      { id:15, name:'Collection of 400+ Vinyl Records', price:1200, category:'Records' },
      { id:16, name:'Bertoia Diamond Chair — Original', price:2100, category:'Furniture' },
      { id:17, name:'McCoy Pottery Collection (18 pieces)', price:540, category:'Ceramics' },
      { id:18, name:'Noguchi Coffee Table', price:1800, category:'Furniture' },
    ]
  },
  {
    id: 4,
    title: 'Rockville Family Estate',
    address: '2209 Veirs Mill Road, Rockville, MD 20851',
    lat: 39.0840, lng: -77.1528,
    distance: 22,
    dates: ['2026-05-02', '2026-05-03'],
    hours: '9:00 AM – 4:00 PM',
    status: 'upcoming',
    description: 'Three generations of belongings — Depression-era glassware to 1980s collectibles, tools, jewelry, and fine bedroom furniture.',
    categories: ['Glassware', 'Tools', 'Jewelry', 'Furniture', 'Collectibles'],
    items: [
      { id:19, name:'Depression Glass Collection — 60 pieces', price:380, category:'Glassware' },
      { id:20, name:'Antique Sewing Machine — Singer', price:290, category:'Collectibles' },
      { id:21, name:'14k Gold Diamond Ring', price:1400, category:'Jewelry' },
      { id:22, name:'Solid Walnut Bedroom Suite', price:2600, category:'Furniture' },
      { id:23, name:'Vintage Stanley Tool Chest', price:340, category:'Tools' },
      { id:24, name:'Hummel Figurine Collection (22 pcs)', price:480, category:'Collectibles' },
    ]
  },
  {
    id: 5,
    title: 'Frederick Victorian Estate',
    address: '118 West Patrick Street, Frederick, MD 21701',
    lat: 39.4143, lng: -77.4105,
    distance: 47,
    dates: ['2026-04-20'],
    hours: '9:00 AM – 2:00 PM',
    status: 'active',
    description: 'Happening now — a stunning Victorian home with period antiques, original architectural pieces, fine silver, and heirloom quilts.',
    categories: ['Victorian', 'Silver', 'Quilts', 'Furniture', 'Architectural'],
    items: [
      { id:25, name:'Victorian Fainting Couch — Velvet', price:1800, category:'Furniture' },
      { id:26, name:'Antique Quilts — Hand Stitched (4)', price:620, category:'Textiles' },
      { id:27, name:'Silverplate Punch Bowl Set', price:390, category:'Silver' },
      { id:28, name:'Carved Marble Fireplace Mantle', price:3800, category:'Architectural' },
      { id:29, name:'Victorian Parlor Mirror — Gilded', price:950, category:'Furniture' },
      { id:30, name:'Hand-painted China Set — 48 piece', price:760, category:'China' },
    ]
  },
]

const fp = p => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(p)
const fd = iso => new Date(iso).toLocaleDateString('en-US',{weekday:'short',month:'long',day:'numeric'})

const ALL_CATEGORIES = [...new Set(SALES.flatMap(s => s.categories))].sort()

// Custom gold map marker
const goldIcon = new L.DivIcon({
  className: '',
  html: `<div style="
    width:32px;height:32px;
    background:linear-gradient(135deg,#9a7228,#c9a84c);
    border:2px solid #f0d880;
    border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);
    box-shadow:0 2px 12px rgba(201,168,76,0.6);
  "></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -36],
})

const activeIcon = new L.DivIcon({
  className: '',
  html: `<div style="
    width:38px;height:38px;
    background:linear-gradient(135deg,#c9a84c,#f0d880);
    border:2px solid #fff;
    border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);
    box-shadow:0 0 0 4px rgba(201,168,76,0.3),0 4px 16px rgba(201,168,76,0.7);
  "></div>`,
  iconSize: [38, 38],
  iconAnchor: [19, 38],
  popupAnchor: [0, -42],
})

// ── Map View ─────────────────────────────────────────────────
function MapView({ sales, onSelect }) {
  return (
    <div className="map-wrap">
      <MapContainer
        center={[39.05, -77.1]}
        zoom={9}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        />
        {sales.map(sale => (
          <Marker
            key={sale.id}
            position={[sale.lat, sale.lng]}
            icon={sale.status === 'active' ? activeIcon : goldIcon}
          >
            <Popup className="map-popup">
              <div className="map-popup-inner">
                {sale.status === 'active' && <span className="map-popup-live">● Live Now</span>}
                <div className="map-popup-title">{sale.title}</div>
                <div className="map-popup-addr">{sale.address}</div>
                <div className="map-popup-dates">{sale.dates.map(d => fd(d)).join(' · ')}</div>
                <button className="map-popup-btn" onClick={() => onSelect(sale)}>View Details →</button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

// ── Calendar View ────────────────────────────────────────────
function CalendarView({ sales, onSelect }) {
  const today = new Date()
  const year  = today.getFullYear()
  const month = today.getMonth()

  // Build a map of iso-date → [sales]
  const byDate = {}
  sales.forEach(sale => {
    sale.dates.forEach(d => {
      if (!byDate[d]) byDate[d] = []
      byDate[d].push(sale)
    })
  })

  // Days in month + offset
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const monthName = today.toLocaleDateString('en-US', { month:'long', year:'numeric' })
  const dayNames  = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const isoFor = d => `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`

  return (
    <div className="cal-wrap">
      <div className="cal-month-title">{monthName}</div>
      <div className="cal-grid">
        {dayNames.map(d => <div key={d} className="cal-day-name">{d}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} className="cal-cell cal-cell--empty"/>
          const iso   = isoFor(d)
          const daySales = byDate[iso] || []
          const isToday  = d === today.getDate()
          return (
            <div key={iso} className={`cal-cell${isToday?' cal-cell--today':''}${daySales.length?' cal-cell--has-sales':''}`}>
              <span className="cal-date-num">{d}</span>
              {daySales.map(s => (
                <button key={s.id} className={`cal-sale-pill${s.status==='active'?' cal-sale-pill--live':''}`} onClick={() => onSelect(s)}>
                  {s.status==='active' && <span className="cal-live-dot"/>}
                  <span className="cal-pill-title">{s.title.split(' ').slice(0,2).join(' ')}</span>
                </button>
              ))}
            </div>
          )
        })}
      </div>
      {Object.keys(byDate).length === 0 && (
        <div className="empty-state" style={{gridColumn:'1/-1'}}>No sales match your filters this month.</div>
      )}
    </div>
  )
}

// ── Email Alert Signup ────────────────────────────────────────
function AlertSignup() {
  const [email, setEmail]         = useState('')
  const [zip, setZip]             = useState('')
  const [cats, setCats]           = useState([])
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')

  const toggleCat = c => setCats(prev => prev.includes(c) ? prev.filter(x=>x!==c) : [...prev, c])
  const POPULAR = ['Furniture','Jewelry','Art','Silver','Collectibles','Books','Mid-Century','Clocks']

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ALERT_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          email,
          zip_code: zip,
          interested_categories: cats.length ? cats.join(', ') : 'All categories',
          _subject: `New Sale Alert Signup — ZIP ${zip}`,
        })
      })
      const data = await res.json()
      if (data.ok) { setSubmitted(true) }
      else { setError('Something went wrong. Please try again.') }
    } catch {
      setError('Could not connect. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) return (
    <div className="alert-success">
      <span className="alert-success-icon">✦</span>
      <div>
        <div className="alert-success-title">You're on the list</div>
        <div className="alert-success-sub">We'll notify {email} when a new sale opens near {zip}.</div>
      </div>
    </div>
  )

  return (
    <form className="alert-form" onSubmit={handleSubmit}>
      <div className="alert-form-fields">
        <input
          className="alert-input"
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input
          className="alert-input alert-input--zip"
          type="text"
          placeholder="ZIP code"
          maxLength={5}
          value={zip}
          onChange={e => setZip(e.target.value.replace(/\D/g,''))}
          required
        />
        <button type="submit" className="alert-btn" disabled={loading}>
          {loading ? 'Sending…' : 'Notify Me'}
        </button>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="alert-cats-label">I'm interested in: <span>(optional)</span></div>
      <div className="alert-cats">
        {POPULAR.map(c => (
          <button
            type="button"
            key={c}
            className={`alert-cat${cats.includes(c)?' alert-cat--on':''}`}
            onClick={() => toggleCat(c)}
          >{c}</button>
        ))}
      </div>
    </form>
  )
}

// ── Sale Card ────────────────────────────────────────────────
function SaleCard({ sale, onClick }) {
  const isActive = sale.status === 'active'
  return (
    <div className={`sale-card${isActive?' sale-card--active':''}`} onClick={() => onClick(sale)}>
      <div className="sale-card-top">
        {isActive
          ? <span className="badge badge--live">● Live Now</span>
          : <span className="badge badge--upcoming">Upcoming</span>
        }
        <span className="sale-distance">{sale.distance} mi away</span>
      </div>
      <h3 className="sale-title">{sale.title}</h3>
      <div className="sale-address">📍 {sale.address}</div>
      <div className="sale-dates">🗓 {sale.dates.map(d => fd(d)).join(' · ')} &nbsp;·&nbsp; {sale.hours}</div>
      <p className="sale-desc">{sale.description}</p>
      <div className="sale-cats">
        {sale.categories.map(c => <span key={c} className="cat-tag">{c}</span>)}
      </div>
      <div className="preview-label">Preview Items</div>
      <div className="preview-row">
        {sale.items.slice(0,3).map(item => (
          <div key={item.id} className="preview-item">
            <div className="preview-img">
              <span className="preview-letter">{item.category.charAt(0)}</span>
            </div>
            <div className="preview-name">{item.name}</div>
            <div className="preview-price">{fp(item.price)}</div>
          </div>
        ))}
      </div>
      <button className="btn-view">View Full Sale →</button>
    </div>
  )
}

// ── Sale Modal ───────────────────────────────────────────────
function SaleModal({ sale, onClose }) {
  useEffect(() => {
    const esc = e => { if (e.key==='Escape') onClose() }
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [])

  return (
    <div className="overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>×</button>
        {sale.status==='active' && <span className="badge badge--live" style={{marginBottom:'12px',display:'inline-block'}}>● Live Now</span>}
        <h2 className="modal-title">{sale.title}</h2>
        <div className="modal-meta">
          <span>📍 {sale.address}</span>
          <span>🗓 {sale.dates.map(d => fd(d)).join(', ')}</span>
          <span>🕐 {sale.hours}</span>
          <span>📍 {sale.distance} miles from you</span>
        </div>
        <p className="modal-desc">{sale.description}</p>
        <h4 className="modal-items-title">All Items For Sale</h4>
        <div className="modal-items">
          {sale.items.map(item => (
            <div key={item.id} className="modal-item">
              <div className="modal-item-img">
                <span className="preview-letter">{item.category.charAt(0)}</span>
              </div>
              <div className="modal-item-info">
                <div className="modal-item-name">{item.name}</div>
                <div className="modal-item-cat">{item.category}</div>
              </div>
              <div className="modal-item-price">{fp(item.price)}</div>
            </div>
          ))}
        </div>
        <a
          href={`https://maps.google.com/?q=${encodeURIComponent(sale.address)}`}
          target="_blank" rel="noopener noreferrer"
          className="btn-directions"
        >Get Directions</a>
      </div>
    </div>
  )
}

// ── Host Form ────────────────────────────────────────────────
function HostForm() {
  const [form, setForm] = useState({name:'',email:'',phone:'',address:'',description:'',timing:''})
  const [sent, setSent]       = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const set = k => e => setForm(f => ({...f,[k]:e.target.value}))

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_HOST_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name:           form.name,
          email:          form.email,
          phone:          form.phone || 'Not provided',
          property:       form.address,
          timing:         form.timing || 'Not specified',
          estate_details: form.description || 'Not provided',
          _subject:       `New Host Inquiry from ${form.name} — ${form.address}`,
          _replyto:       form.email,
        })
      })
      const data = await res.json()
      if (data.ok) { setSent(true) }
      else { setError('Something went wrong. Please try again or call directly.') }
    } catch {
      setError('Could not connect. Please call (301) 555-0000 directly.')
    } finally {
      setLoading(false)
    }
  }

  if (sent) return (
    <div className="form-success">
      <div className="success-check">✓</div>
      <h3>Thank you, {form.name}!</h3>
      <p>Cheryl will be in touch within 24 hours to discuss your estate sale.</p>
    </div>
  )

  return (
    <form className="host-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label>Your Name</label>
          <input type="text" value={form.name} onChange={set('name')} placeholder="Full name" required/>
        </div>
        <div className="form-group">
          <label>Email Address</label>
          <input type="email" value={form.email} onChange={set('email')} placeholder="your@email.com" required/>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Phone Number</label>
          <input type="tel" value={form.phone} onChange={set('phone')} placeholder="(301) 000-0000"/>
        </div>
        <div className="form-group">
          <label>Preferred Timing</label>
          <select value={form.timing} onChange={set('timing')}>
            <option value="">Select timeframe</option>
            <option>Within 2 weeks</option>
            <option>Within a month</option>
            <option>1–3 months out</option>
            <option>Just exploring</option>
          </select>
        </div>
      </div>
      <div className="form-group">
        <label>Property Address</label>
        <input type="text" value={form.address} onChange={set('address')} placeholder="Street, City, MD ZIP" required/>
      </div>
      <div className="form-group">
        <label>Tell us about the estate</label>
        <textarea value={form.description} onChange={set('description')} rows={4}
          placeholder="What types of items are included? Size of the home? Any special considerations?"/>
      </div>
      {error && <div className="form-error" style={{marginBottom:'12px'}}>{error}</div>}
      <button type="submit" className="btn-submit" disabled={loading}>
        {loading ? 'Sending…' : 'Send Inquiry →'}
      </button>
    </form>
  )
}

// ── FAQ ──────────────────────────────────────────────────────
const FAQS = [
  {
    q: 'Do I need a ticket or reservation to attend?',
    a: 'No reservation is needed — estate sales are open to the public. For popular sales, we issue numbered tickets starting 30 minutes before doors open to manage the line fairly. Arrive early for the best selection.'
  },
  {
    q: 'What forms of payment are accepted?',
    a: 'We accept cash, Venmo, Zelle, and all major credit cards. Some items over $500 may require a deposit at time of selection and balance at pickup. ATMs are not always nearby, so come prepared.'
  },
  {
    q: 'Can I preview items before the sale day?',
    a: 'Yes — preview photos of standout items are posted online 3–5 days before each sale. You can browse them right here on this site. We do not offer in-person previews before the sale opens.'
  },
  {
    q: 'Are prices negotiable?',
    a: 'All items are priced to sell fairly from day one. On the final day of a multi-day sale, remaining items are typically discounted 25–50%. We ask that you respect posted prices on opening day.'
  },
  {
    q: 'Can I put items on hold?',
    a: 'We do not hold items unless a deposit is paid. All sales are first-come, first-served. If you see something you want online, plan to arrive early — popular pieces move fast.'
  },
  {
    q: 'What happens to items that don\'t sell?',
    a: 'Unsold items are handled per the seller\'s instructions — typically donated to local charities, offered to auction houses, or arranged for junk removal. Cheryl coordinates all of this so the family doesn\'t have to.'
  },
  {
    q: 'Can you ship items I purchase?',
    a: 'Shipping can be arranged for smaller items. Large furniture must be removed by the buyer within the pickup window (usually 2 days after the sale ends). Cheryl can recommend local movers and shipping services.'
  },
  {
    q: 'Is there parking at the sale?',
    a: 'Parking details are listed on each sale page. Most sales are in residential neighborhoods — please respect neighbors and avoid blocking driveways. Carpooling is encouraged at popular sales.'
  },
]

function FAQ() {
  const [open, setOpen] = useState(null)
  const toggle = i => setOpen(prev => prev === i ? null : i)
  return (
    <div className="faq-list">
      {FAQS.map((item, i) => (
        <div key={i} className={`faq-item${open===i?' faq-item--open':''}`}>
          <button className="faq-question" onClick={() => toggle(i)}>
            <span>{item.q}</span>
            <span className="faq-chevron">{open===i ? '−' : '+'}</span>
          </button>
          <div className="faq-answer">
            <p>{item.a}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── How It Works ─────────────────────────────────────────────
const HOW_BUYER = [
  { step:'01', title:'Find a Sale', body:'Browse active and upcoming sales by distance, status, or category. Filter to what you\'re hunting — furniture, jewelry, art, collectibles.' },
  { step:'02', title:'Preview Online', body:'Review photos and featured items posted 3–5 days before each sale. Plan your route and know exactly what to expect before you arrive.' },
  { step:'03', title:'Arrive & Shop', body:'Doors open on schedule. Arrive early for first pick. All items are tagged with fair prices — no bidding, no games, no buyer\'s premium.' },
  { step:'04', title:'Pay & Take Home', body:'Pay with cash, card, or Venmo. Arrange same-day pickup for large items. Everything you buy is yours to take that day.' },
]
const HOW_SELLER = [
  { step:'01', title:'Free Consultation', body:'Call or fill out the form below. Cheryl visits your property, assesses the inventory, and explains the process — no commitment required.' },
  { step:'02', title:'We Handle Everything', body:'Cheryl and her team sort, price, stage, and photograph every item. We list featured pieces online and advertise the sale to our buyer network.' },
  { step:'03', title:'The Sale Runs Itself', body:'Cheryl\'s staff manages the sale days — staffing, security, cashiering, and crowd flow. You don\'t need to be present at all.' },
  { step:'04', title:'You Receive Payment', body:'Within 5 business days of the sale closing, you receive your proceeds minus our commission. No upfront costs, no hidden fees — ever.' },
]

function HowItWorks() {
  const [track, setTrack] = useState('buyer')
  const steps = track === 'buyer' ? HOW_BUYER : HOW_SELLER
  return (
    <div className="how-wrap">
      <div className="how-tabs">
        <button className={`how-tab${track==='buyer'?' how-tab--active':''}`} onClick={() => setTrack('buyer')}>
          For Buyers
        </button>
        <button className={`how-tab${track==='seller'?' how-tab--active':''}`} onClick={() => setTrack('seller')}>
          For Sellers
        </button>
      </div>
      <div className="how-steps">
        {steps.map((s, i) => (
          <div key={i} className="how-step">
            <div className="how-step-num">{s.step}</div>
            <div className="how-step-connector">{i < steps.length-1 && <span className="how-connector-line"/>}</div>
            <div className="how-step-body">
              <h4 className="how-step-title">{s.title}</h4>
              <p className="how-step-text">{s.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── App ──────────────────────────────────────────────────────
export default function App() {
  const [selectedSale, setSelectedSale] = useState(null)
  const [distanceFilter, setDistanceFilter] = useState(100)
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [viewMode, setViewMode] = useState('grid')
  const [scrolled, setScrolled] = useState(false)
  const browseRef = useRef(null)
  const hostRef   = useRef(null)
  const aboutRef  = useRef(null)
  const faqRef    = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Inject Event schema for each sale into <head> for Google rich results
  useEffect(() => {
    const existing = document.getElementById('event-schema')
    if (existing) existing.remove()
    const events = SALES.map(s => ({
      '@context': 'https://schema.org',
      '@type': 'Event',
      'name': s.title,
      'description': s.description,
      'startDate': s.dates[0],
      'endDate': s.dates[s.dates.length - 1],
      'eventStatus': s.status === 'active'
        ? 'https://schema.org/EventScheduled'
        : 'https://schema.org/EventScheduled',
      'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
      'location': {
        '@type': 'Place',
        'name': s.title,
        'address': { '@type': 'PostalAddress', 'streetAddress': s.address }
      },
      'organizer': {
        '@type': 'Organization',
        'name': 'Estate Sales by Cheryl',
        'url': 'https://cheryl-estate-sales.vercel.app'
      },
      'isAccessibleForFree': true,
      'typicalAgeRange': '18+'
    }))
    const script = document.createElement('script')
    script.id   = 'event-schema'
    script.type = 'application/ld+json'
    script.text = JSON.stringify(events)
    document.head.appendChild(script)
    return () => { const s = document.getElementById('event-schema'); if (s) s.remove() }
  }, [])

  const scrollTo = ref => ref.current?.scrollIntoView({ behavior:'smooth', block:'start' })

  const filtered = SALES
    .filter(s => s.distance <= distanceFilter)
    .filter(s => statusFilter==='all' || s.status===statusFilter)
    .filter(s => categoryFilter==='all' || s.categories.includes(categoryFilter))
    .sort((a,b) => {
      if (a.status==='active' && b.status!=='active') return -1
      if (b.status==='active' && a.status!=='active') return 1
      return a.distance - b.distance
    })

  return (
    <div className="app">
      {/* Header */}
      <header className={`header${scrolled?' header--scrolled':''}`}>
        <div className="header-inner">
          <div className="brand" onClick={() => scrollTo(browseRef)}>
            <div className="brand-name">Estate Sales by Cheryl</div>
            <div className="brand-sub">Mid Atlantic's Premier Estate Sale Service</div>
          </div>
          <nav className="nav">
            <button className="nav-link" onClick={() => scrollTo(browseRef)}>Browse Sales</button>
            <button className="nav-link" onClick={() => scrollTo(faqRef)}>FAQ</button>
            <button className="nav-link" onClick={() => scrollTo(hostRef)}>Host a Sale</button>
            <button className="nav-link" onClick={() => scrollTo(aboutRef)}>About</button>
            <button className="nav-cta" onClick={() => scrollTo(hostRef)}>Get Started</button>
          </nav>
        </div>
      </header>

      {/* Trust Bar */}
      <div className="trust-bar">
        <div className="trust-bar-inner">
          <div className="trust-item">
            <span className="trust-icon">★</span>
            <span>BBB Accredited — A+ Rating</span>
          </div>
          <div className="trust-divider"/>
          <div className="trust-item">
            <span className="trust-icon">✦</span>
            <span>Licensed &amp; Fully Insured</span>
          </div>
          <div className="trust-divider"/>
          <div className="trust-item">
            <span className="trust-icon">✦</span>
            <span>200+ Sales Completed</span>
          </div>
          <div className="trust-divider"/>
          <div className="trust-item">
            <span className="trust-icon">✦</span>
            <span>Member — ASEL &amp; MAEIA</span>
          </div>
          <div className="trust-divider"/>
          <div className="trust-item">
            <span className="trust-icon">✦</span>
            <span>No Upfront Fees — Ever</span>
          </div>
        </div>
      </div>

      {/* Hero */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-eyebrow">Mid Atlantic Estate Sales</div>
          <h1 className="hero-title">Discover Exceptional<br/><em>Estate Treasures</em></h1>
          <p className="hero-body">Browse active and upcoming estate sales within 100 miles. Preview items before you attend — or let Cheryl run your sale from start to finish.</p>
          <div className="hero-btns">
            <button className="btn-hero-primary" onClick={() => scrollTo(browseRef)}>Browse Active Sales</button>
            <button className="btn-hero-secondary" onClick={() => scrollTo(hostRef)}>Host Your Sale</button>
          </div>
          <div className="hero-stats">
            <div className="hero-stat"><span className="stat-num">5</span><span className="stat-label">Active &amp; Upcoming Sales</span></div>
            <div className="hero-stat-divider"/>
            <div className="hero-stat"><span className="stat-num">200+</span><span className="stat-label">Successful Sales</span></div>
            <div className="hero-stat-divider"/>
            <div className="hero-stat"><span className="stat-num">15+</span><span className="stat-label">Years Experience</span></div>
          </div>
        </div>
      </section>

      {/* Browse */}
      <section className="page-section" ref={browseRef} id="browse">
        <div className="section-inner">
          <div className="section-top">
            <div>
              <div className="section-eyebrow">Browse</div>
              <h2 className="section-heading">Active &amp; Upcoming Sales</h2>
              <p className="section-sub">Live sales shown first · Sorted by distance</p>
            </div>
            <div className="filter-bar">
              <div className="filter-group">
                <label>Within</label>
                <select value={distanceFilter} onChange={e => setDistanceFilter(Number(e.target.value))}>
                  <option value={25}>25 miles</option>
                  <option value={50}>50 miles</option>
                  <option value={75}>75 miles</option>
                  <option value={100}>100 miles</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Status</label>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                  <option value="all">All Sales</option>
                  <option value="active">Live Now</option>
                  <option value="upcoming">Upcoming</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Category</label>
                <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                  <option value="all">All Categories</option>
                  {ALL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="view-toggle">
                <button
                  className={`view-btn${viewMode==='grid'?' view-btn--active':''}`}
                  onClick={() => setViewMode('grid')}
                >⊞ Grid</button>
                <button
                  className={`view-btn${viewMode==='map'?' view-btn--active':''}`}
                  onClick={() => setViewMode('map')}
                >⊙ Map</button>
                <button
                  className={`view-btn${viewMode==='calendar'?' view-btn--active':''}`}
                  onClick={() => setViewMode('calendar')}
                >▦ Calendar</button>
              </div>
            </div>
          </div>

          {viewMode === 'map'
            ? <MapView sales={filtered} onSelect={setSelectedSale}/>
            : viewMode === 'calendar'
            ? <CalendarView sales={filtered} onSelect={setSelectedSale}/>
            : <div className="sales-grid">
                {filtered.length===0
                  ? <div className="empty-state">No sales found matching your filters.</div>
                  : filtered.map(sale => <SaleCard key={sale.id} sale={sale} onClick={setSelectedSale}/>)
                }
              </div>
          }
        </div>
      </section>

      {/* Email Alert Banner */}
      <section className="alert-banner">
        <div className="alert-banner-inner">
          <div className="alert-banner-text">
            <div className="alert-banner-title">Never Miss a Sale Near You</div>
            <div className="alert-banner-sub">Get notified by email when new estate sales open in your area</div>
          </div>
          <AlertSignup/>
        </div>
      </section>

      {/* How It Works */}
      <section className="page-section page-section--warm">
        <div className="section-inner">
          <div className="section-eyebrow" style={{textAlign:'center'}}>The Process</div>
          <h2 className="section-heading section-heading--centered">How It <em>Works</em></h2>
          <p className="section-sub section-sub--centered">Whether you're buying or selling — here's exactly what to expect</p>
          <HowItWorks/>
        </div>
      </section>

      {/* FAQ */}
      <section className="page-section" ref={faqRef} id="faq">
        <div className="section-inner section-inner--narrow">
          <div className="section-eyebrow" style={{textAlign:'center'}}>First Time?</div>
          <h2 className="section-heading section-heading--centered">Common <em>Questions</em></h2>
          <p className="section-sub section-sub--centered" style={{marginBottom:'36px'}}>Everything you need to know before attending your first estate sale</p>
          <FAQ/>
        </div>
      </section>

      {/* Host */}
      <section className="page-section page-section--warm" ref={hostRef} id="host">
        <div className="section-inner section-inner--narrow">
          <div className="section-eyebrow" style={{textAlign:'center'}}>Get Started</div>
          <h2 className="section-heading section-heading--centered">Host Your <em>Estate Sale</em></h2>
          <p className="section-sub section-sub--centered">No upfront fees. Commission-only. Cheryl handles everything start to finish.</p>
          <HostForm/>
        </div>
      </section>

      {/* About */}
      <section className="page-section" ref={aboutRef} id="about">
        <div className="section-inner section-inner--narrow">
          <div className="about-layout">
            <div className="about-portrait">
              <div className="portrait-placeholder">C</div>
            </div>
            <div className="about-text">
              <div className="section-eyebrow">About Cheryl</div>
              <h2 className="section-heading">The Mid Atlantic's Trusted<br/><em>Estate Sale Expert</em></h2>
              <p>Cheryl has been serving Mid Atlantic families for over 15 years, conducting estate sales throughout Maryland, Virginia, Delaware, and Washington D.C.</p>
              <p>Every sale is handled with care and discretion. From a single-room clearance to a full estate, we bring professionalism, warmth, and results.</p>
              <div className="contact-links">
                <a href="tel:3015550000" className="contact-link">📞 (301) 555-0000</a>
                <a href="mailto:cheryl@estatesalesbycheryl.com" className="contact-link">✉ cheryl@estatesalesbycheryl.com</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="page-section page-section--warm">
        <div className="section-inner">
          <div className="section-eyebrow" style={{textAlign:'center'}}>Kind Words</div>
          <h2 className="section-heading section-heading--centered">Families We've <em>Served</em></h2>
          <p className="section-sub section-sub--centered">Trusted by families across Maryland, Virginia, Delaware &amp; D.C.</p>
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-body">"Cheryl handled our mother's estate with such grace and professionalism. She priced everything fairly, brought in serious buyers, and the house was spotless afterward. We were overwhelmed — she made it effortless."</p>
              <div className="testimonial-author">
                <div className="testimonial-name">Margaret &amp; James T.</div>
                <div className="testimonial-location">Bethesda, MD</div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-body">"I attended one of Cheryl's sales and ended up buying a beautiful Victorian secretary desk for a fraction of what it would cost at auction. The preview photos online were exactly what I saw in person — no surprises."</p>
              <div className="testimonial-author">
                <div className="testimonial-name">Robert A.</div>
                <div className="testimonial-location">Annapolis, MD</div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-body">"We netted 40% more than a competing estate sale company had quoted us. Cheryl knows what things are actually worth. She found a buyer for my father's coin collection within 48 hours of listing."</p>
              <div className="testimonial-author">
                <div className="testimonial-name">Patricia L.</div>
                <div className="testimonial-location">McLean, VA</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">Estate Sales by Cheryl</div>
          <div className="footer-copy">Serving the Mid Atlantic since 2009 · Licensed &amp; Insured · Member ASEL</div>
          <div className="footer-nav">
            <button onClick={() => scrollTo(browseRef)}>Browse Sales</button>
            <button onClick={() => scrollTo(hostRef)}>Host a Sale</button>
            <button onClick={() => scrollTo(aboutRef)}>About</button>
          </div>
        </div>
      </footer>

      {selectedSale && <SaleModal sale={selectedSale} onClose={() => setSelectedSale(null)}/>}
    </div>
  )
}
