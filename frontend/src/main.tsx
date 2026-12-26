
import { useEffect, useState, FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    useParams,
    useSearchParams
} from 'react-router-dom';
import axios from 'axios';
import './styles.css';

// Backend API configuration
const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
axios.defaults.baseURL = API_BASE_URL;

const SITE_URL = 'https://golden-vista-properties.com';

// Property types
type Project = {
    id: number;
    name: string;
    category: string;
    location: string;
    mapUrl: string | null;
    price: number;
    size: number;
    bedrooms: number | null;
    description: string;
    amenities: string;
    images: string[];
    priceNegotiable: boolean;
};

const CATS: Record<string, string> = {
    LAND: 'Land Plots',
    VILLA: 'Villas',
    FLAT: 'Flats & Apartments',
    COMMERCIAL: 'Commercial Properties'
};

const CATEGORY_IMAGES: Record<string, string> = {
    LAND: 'category-land',
    VILLA: 'category-villa',
    FLAT: 'category-apartments',
    COMMERCIAL: 'category-commercial'
};

type DailyCount = {
    date: string;
    visitors: number;
};

type EnquiryDetails = {
    id: number;
    reference: string;
    customerName: string;
    mobile: string;
    email: string | null;
    project: string;
    visitDate: string;
    visitTime: string;
    message: string | null;
    registeredDate: string;
};

// Dynamic SEO configuration
function setPageSeo(
    title: string,
    description: string,
    path: string,
    noIndex = false
) {
    document.title = title;

    // Update or create meta description
    let meta = document.querySelector(
        'meta[name="description"]'
    ) as HTMLMetaElement | null;

    if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
    }

    meta.content = description;

    // Update canonical URL
    let canonical = document.querySelector(
        'link[rel="canonical"]'
    ) as HTMLLinkElement | null;

    if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
    }

    canonical.href = `${SITE_URL}${path}`;

    // Configure indexing
    let robots = document.querySelector(
        'meta[name="robots"]'
    ) as HTMLMetaElement | null;

    if (!robots) {
        robots = document.createElement('meta');
        robots.name = 'robots';
        document.head.appendChild(robots);
    }

    robots.content = noIndex
        ? 'noindex, nofollow'
        : 'index, follow';

    // Update social sharing metadata
    const updateProperty = (property: string, content: string) => {
        let element = document.querySelector(
            `meta[property="${property}"]`
        ) as HTMLMetaElement | null;

        if (!element) {
            element = document.createElement('meta');
            element.setAttribute('property', property);
            document.head.appendChild(element);
        }

        element.content = content;
    };

    updateProperty('og:title', title);
    updateProperty('og:description', description);
    updateProperty('og:url', `${SITE_URL}${path}`);
    updateProperty('og:type', 'website');
    updateProperty('og:site_name', 'Golden Vista Properties');
}

// Visitor tracking
function recordVisitor() {
    let visitorId: string;

    try {
        visitorId =
            localStorage.getItem('gvp-visitor-id') ||
            crypto.randomUUID();

        localStorage.setItem('gvp-visitor-id', visitorId);
    } catch {
        visitorId = crypto.randomUUID();
    }

    axios.post('/api/visits', { visitorId }).catch(() => {});
}

// Utility functions
const inr = (n: number) =>
    `₹${n.toLocaleString('en-IN')}`;

const amenityItems = (value: string) =>
    value.split(/[\n,]+/).map(item => item.trim()).filter(Boolean);

const priceLabel = (p: Project) =>
    `${p.category === 'LAND'
        ? `${inr(p.price)} per sq ft`
        : p.category === 'COMMERCIAL'
            ? `${inr(Math.round(p.price / Math.max(1, p.size)))} per sq ft`
            : `From ${inr(p.price)}`}${p.priceNegotiable ? ' · Negotiable' : ''}`;

const projectImages = (p: Project) => p.images;

// Property card
function Card({ p }: { p: Project }) {
    const images = projectImages(p);

    return (
        <article className="card">
            <img
                src={images[0]}
                alt={`${p.name} in ${p.location}`}
                loading="lazy"
            />

            <div>
                <div className="card-title-row">
                    <h3>{p.name}</h3>
                    <span className="card-category">
            {CATS[p.category] || p.category}
          </span>
                </div>

                <p className="card-location">{p.location}</p>

                <strong className="card-price">
                    {priceLabel(p)}
                </strong>

                {p.category !== 'LAND' && (
                    <p className="card-meta">
                        {p.size.toLocaleString('en-IN')} sq ft
                        {p.bedrooms ? ` · ${p.bedrooms} bedrooms` : ''}
                    </p>
                )}

                <div className="card-links">
                    <Link className="btn" to={`/property/${p.id}`}>
                        View details
                    </Link>

                    <Link
                        className="btn interest-btn"
                        to={`/property/${p.id}#interest`}
                    >
                        Register interest
                    </Link>
                </div>
            </div>
        </article>
    );
}

// Property grid
const Grid = ({ list }: { list: Project[] }) =>
    list.length ? (
        <div className="grid">
            {list.map(p => (
                <Card key={p.id} p={p} />
            ))}
        </div>
    ) : (
        <p>No properties match. Try widening your filters.</p>
    );

// Homepage
function Home({ all }: { all: Project[] }) {
    useEffect(() => {
        setPageSeo(
            'Golden Vista Properties | Plots, Villas & Flats in Bangalore',
            'Explore residential plots, luxury villas, flats and commercial properties in Bangalore with Golden Vista Properties. Find your ideal property and schedule a site visit.',
            '/'
        );

        if (window.location.hash === '#categories-title') {
            document.getElementById('categories-title')
                ?.scrollIntoView({ behavior: 'smooth' });
        }
    }, []);

    return (
        <>
            <section className="hero">
                <h1>Find Your Perfect Property</h1>
                <p>
                    Discover premium plots, villas, apartments and commercial spaces.
                </p>
            </section>

            <main>
                <section className="categories" aria-labelledby="categories-title">
                    <div className="section-heading">
                        <p className="eyebrow">Explore our collection</p>
                        <h2 id="categories-title">
                            Find a property that fits your life
                        </h2>
                    </div>

                    <div className="category-grid">
                        {Object.entries(CATS).map(([key, name]) => (
                            <Link
                                className="category-card"
                                key={key}
                                to={`/buy?category=${key}`}
                            >
                <span
                    className={`category-image ${CATEGORY_IMAGES[key]}`}
                    role="img"
                    aria-label={name}
                />

                                <span className="category-copy">
                  <strong>{name}</strong>
                  <span>
                    Explore properties <span aria-hidden="true">→</span>
                  </span>
                </span>
                            </Link>
                        ))}
                    </div>
                </section>

                <div className="section-heading latest-heading">
                    <p className="eyebrow">Handpicked opportunities</p>
                    <h2>Latest Projects</h2>
                </div>

                {all.length ? (
                    <Grid list={all} />
                ) : (
                    <p className="visitor-empty">
                        New projects will appear here as they are added.
                    </p>
                )}
            </main>
        </>
    );
}

// Property listing page
function Listing({ all }: { all: Project[] }) {
    const [q] = useSearchParams();

    const category = q.get('category') ?? '';
    const location = q.get('location') ?? '';

    const list = all.filter(p =>
        (!category || p.category === category) &&
        p.location.toLowerCase().includes(location.toLowerCase())
    );

    useEffect(() => {
        const categoryName = CATS[category] || 'Properties';

        setPageSeo(
            `${categoryName} for Sale in Bangalore | Golden Vista Properties`,
            `Explore ${categoryName.toLowerCase()} in Bangalore with Golden Vista Properties. Discover available properties and schedule your site visit.`,
            '/buy'
        );
    }, [category]);

    return (
        <main>
            <h1>
                {CATS[category] ?? 'All properties'}
            </h1>

            {list.length ? (
                <Grid list={list} />
            ) : category ? (
                <section className="category-coming-soon">
                    <p className="eyebrow">{CATS[category]}</p>
                    <h3>New projects coming soon</h3>
                    <p>
                        We’re preparing more properties in this category.
                        Explore our available listings in the meantime.
                    </p>
                    <Link className="btn" to="/buy">
                        Explore available properties
                    </Link>
                </section>
            ) : (
                <p>No properties are available right now. Please check back soon.</p>
            )}
        </main>
    );
}

// Customer enquiry form
function EnquiryForm({
                         all,
                         initial
                     }: {
    all: Project[];
    initial?: Project;
}) {
    const [cat, setCat] = useState(initial?.category ?? '');
    const [msg, setMsg] = useState('');
    const [busy, setBusy] = useState(false);

    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const form = e.currentTarget;
        const data: Record<string, FormDataEntryValue> = {};

        new FormData(form).forEach((value, key) => {
            data[key] = value;
        });

        setBusy(true);

        try {
            const r = await axios.post('/api/enquiries', data);

            setMsg(
                `Thank you for your interest! Your site visit request has been submitted successfully. Our team will contact you shortly. Enquiry ID: ${r.data.reference}`
            );

            form.reset();
        } catch (err: any) {
            setMsg(
                err.response?.data?.message ??
                'Your request was not sent. Please try again.'
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={submit}>
            <input
                name="fullName"
                placeholder="Full name"
                required
                maxLength={100}
            />

            <input
                name="mobile"
                placeholder="Mobile number (10 digits)"
                required
                pattern="[6-9][0-9]{9}"
            />

            <input
                name="email"
                type="email"
                placeholder="Email (optional)"
            />

            <select
                aria-label="Property category"
                required
                value={cat}
                onChange={e => setCat(e.target.value)}
            >
                <option value="">Property category</option>

                {Object.entries(CATS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                ))}
            </select>

            <select
                name="projectId"
                aria-label="Project name"
                required
                defaultValue={initial?.id ?? ''}
            >
                <option value="">Project name</option>

                {all.filter(p => p.category === cat).map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                ))}
            </select>

            <label>
                Visit date
                <input
                    name="visitDate"
                    type="date"
                    required
                    min={new Date().toLocaleDateString('en-CA')}
                />
            </label>

            <label>
                Visit time
                <input name="visitTime" type="time" required />
            </label>

            <textarea
                name="message"
                placeholder="Message (optional)"
                maxLength={1000}
            />

            <button className="btn" disabled={busy}>
                {busy ? 'Sending...' : 'Request site visit'}
            </button>

            <p role="status">{msg}</p>
        </form>
    );
}

// Individual property details
function Details({ all }: { all: Project[] }) {
    const { id } = useParams();

    const p = all.find(x => x.id === Number(id));

    const [shot, setShot] = useState(0);

    useEffect(() => {
        if (window.location.hash) {
            document.getElementById('interest')
                ?.scrollIntoView();
        }
    }, []);

    // Dynamic SEO for each property
    useEffect(() => {
        if (!p) return;

        const categoryName = CATS[p.category] || p.category;

        setPageSeo(
            `${p.name} in ${p.location} | Golden Vista Properties`,
            `Explore ${p.name}, a ${categoryName.toLowerCase()} property in ${p.location}. View pricing, property details, amenities and register for a site visit with Golden Vista Properties.`,
            `/property/${p.id}`
        );
    }, [p]);

    if (!p) {
        return (
            <main>
                <p>This property is not available.</p>
            </main>
        );
    }

    const images = projectImages(p);

    const perSqFt =
        p.category === 'LAND' || p.category === 'COMMERCIAL';

    const displayPrice =
        p.category === 'COMMERCIAL'
            ? Math.round(p.price / Math.max(1, p.size))
            : p.price;

    return (
        <main className="property-detail">
            <Link className="back-link" to="/buy">
                ← Back to properties
            </Link>

            <header className="property-heading">
                <div>
                    <p className="eyebrow">
                        {CATS[p.category]}
                    </p>

                    <h1>{p.name}</h1>

                    <p className="property-location">
                        ⌖ {p.location}
                    </p>
                </div>

                <div className="property-price">
                    {perSqFt
                        ? `${inr(displayPrice)} / sq ft`
                        : `From ${inr(p.price)}`}

                    {p.priceNegotiable && <small>Negotiable</small>}

                    {!perSqFt && (
                        <small>
                            {p.size.toLocaleString('en-IN')} sq ft
                            {p.bedrooms ? ` · ${p.bedrooms} bedrooms` : ''}
                        </small>
                    )}
                </div>
            </header>

            <div className="property-layout">
                <section className="property-gallery">
                    {images.length > 0 && (
                        <>
                            <img
                                className="big"
                                src={images[shot]}
                                alt={`${p.name} property in ${p.location}`}
                            />

                            {images.length > 1 && (
                                <div className="thumbs">
                                    {images.map((s, i) => (
                                        <button
                                            className={shot === i ? 'active' : ''}
                                            key={s + i}
                                            onClick={() => setShot(i)}
                                            aria-label={`View photo ${i + 1}`}
                                        >
                                            <img src={s} alt="" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </section>

                <aside className="property-summary">
                    <p className="eyebrow">About this property</p>

                    <p className="property-description">
                        {p.description}
                    </p>

                    <div className="property-actions">
                        <a
                            className="map-link"
                            href={
                                p.mapUrl ||
                                `https://maps.google.com/?q=${encodeURIComponent(p.location)}`
                            }
                            target="_blank"
                            rel="noreferrer"
                        >
                            View location on map ↗
                        </a>

                        <Link
                            className="btn explore-properties-btn"
                            to="/#categories-title"
                        >
                            Explore other properties
                        </Link>
                    </div>
                </aside>
            </div>

            <section className="amenities-section">
                <p className="eyebrow">Thoughtful details</p>

                <h2>Project amenities</h2>

                {amenityItems(p.amenities).length ? (
                    <div className="amenity-grid">
                        {amenityItems(p.amenities).map((item, i) => (
                            <span
                                className="amenity-chip"
                                key={`${item}-${i}`}
                            >
                <span aria-hidden="true">✓</span>
                                {item}
              </span>
                        ))}
                    </div>
                ) : (
                    <p>Contact us to learn more about the project amenities.</p>
                )}
            </section>

            <section className="interest-section" id="interest">
                <div>
                    <p className="eyebrow">Take the next step</p>

                    <h2>Interested in this property?</h2>

                    <p>
                        Register your interest and our team will get in touch.
                    </p>
                </div>

                <EnquiryForm all={all} initial={p} />
            </section>
        </main>
    );
}

// Admin dashboard
function Admin() {
    const [credentials, setCredentials] =
        useState<{ username: string; password: string } | null>(null);

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const [projects, setProjects] = useState<Project[]>([]);
    const [editing, setEditing] = useState<number | null>(null);

    const [dailyVisits, setDailyVisits] = useState<DailyCount[]>([]);

    const [visitorFrom, setVisitorFrom] = useState('');
    const [visitorTo, setVisitorTo] = useState('');
    const [rangeVisitors, setRangeVisitors] = useState<number | null>(null);

    const [showCustomers, setShowCustomers] = useState(false);
    const [customerFrom, setCustomerFrom] = useState('');
    const [customerTo, setCustomerTo] = useState('');
    const [customers, setCustomers] = useState<EnquiryDetails[]>([]);

    const [message, setMessage] = useState('');

    const [draft, setDraft] = useState({
        name: '',
        category: 'LAND',
        location: '',
        mapUrl: '',
        price: '',
        size: '',
        bedrooms: '',
        description: '',
        amenities: '',
        images: '',
        active: true,
        available: true,
        priceNegotiable: false
    });

    useEffect(() => {
        setPageSeo(
            'Admin Dashboard | Golden Vista Properties',
            'Administrator area.',
            '/admin',
            true
        );
    }, []);

    const api = (auth = credentials) =>
        axios.create({
            auth: auth
                ? { username: auth.username, password: auth.password }
                : undefined
        });

    async function load(auth: { username: string; password: string }) {
        const client = api(auth);

        const [r, v] = await Promise.all([
            client.get('/api/admin/projects'),
            client.get('/api/admin/visits')
        ]);

        setProjects(r.data);
        setDailyVisits(v.data);
        setCredentials(auth);

        if (v.data.length) {
            setVisitorFrom(v.data[v.data.length - 1].date);
            setVisitorTo(v.data[0].date);
            setCustomerFrom(v.data[v.data.length - 1].date);
            setCustomerTo(v.data[0].date);
        }
    }

    async function countVisitors() {
        if (!credentials || !visitorFrom || !visitorTo) return;

        try {
            const r = await api().get('/api/admin/visits/range', {
                params: { from: visitorFrom, to: visitorTo }
            });

            setRangeVisitors(r.data.visitors);
        } catch {
            setRangeVisitors(null);
        }
    }

    async function loadCustomers() {
        if (!credentials || !customerFrom || !customerTo) return;

        try {
            const r = await api().get('/api/admin/enquiries', {
                params: { from: customerFrom, to: customerTo }
            });

            setCustomers(r.data);
            setShowCustomers(true);
        } catch {
            setCustomers([]);
        }
    }

    async function downloadCustomers() {
        if (!credentials || !customerFrom || !customerTo) return;

        const r = await api().get('/api/admin/enquiries/export', {
            params: { from: customerFrom, to: customerTo },
            responseType: 'blob'
        });

        const url = URL.createObjectURL(r.data);
        const a = document.createElement('a');

        a.href = url;
        a.download =
            `customer-registrations-${customerFrom}-to-${customerTo}.xlsx`;

        a.click();
        URL.revokeObjectURL(url);
    }

    async function login(e: FormEvent) {
        e.preventDefault();

        try {
            await load({ username, password });
            setMessage('Signed in.');
        } catch {
            setMessage('Sign-in failed. Check the username and password.');
        }
    }

    function edit(p: Project) {
        setEditing(p.id);

        setDraft({
            ...p,
            mapUrl: p.mapUrl || '',
            price: String(p.price),
            size: p.size === 0 ? '' : String(p.size),
            bedrooms: p.bedrooms == null ? '' : String(p.bedrooms),
            images: p.images.join('\n'),
            active: true,
            available: true
        });

        setMessage('');
    }

    function fresh() {
        setEditing(null);

        setDraft({
            name: '',
            category: 'LAND',
            location: '',
            mapUrl: '',
            price: '',
            size: '',
            bedrooms: '',
            description: '',
            amenities: '',
            images: '',
            active: true,
            available: true,
            priceNegotiable: false
        });
    }

    async function save(e: FormEvent) {
        e.preventDefault();

        if (!credentials) return;

        const payload = {
            ...draft,
            price: Number(draft.price),
            size: Number(draft.size),
            bedrooms: draft.bedrooms
                ? Number(draft.bedrooms)
                : null,
            images: draft.images
                .split('\n')
                .map(s => s.trim())
                .filter(Boolean)
        };

        try {
            if (editing) {
                await api().put(`/api/admin/projects/${editing}`, payload);
            } else {
                await api().post('/api/admin/projects', payload);
            }

            await load(credentials);
            fresh();
            setMessage('Project saved successfully.');
        } catch (err: any) {
            const detail =
                err.response?.data?.message ||
                err.response?.data?.error;

            setMessage(
                detail
                    ? `Could not save project: ${detail}`
                    : `Could not save project (HTTP ${err.response?.status ?? 'network error'}). Check that the backend is running and restart it if the API was recently changed.`
            );
        }
    }

    async function remove(id: number) {
        if (
            !credentials ||
            !window.confirm(
                'Remove this project from the website? Existing customer enquiries will be kept.'
            )
        ) return;

        try {
            await api().delete(`/api/admin/projects/${id}`);
            await load(credentials);
            setMessage('Project removed from public listings.');
        } catch (err: any) {
            const detail =
                err.response?.data?.message ||
                err.response?.data?.error;

            setMessage(
                detail
                    ? `Could not remove project: ${detail}`
                    : `Could not remove project (HTTP ${err.response?.status ?? 'network error'}). Check the backend and try again.`
            );
        }
    }

    async function resetVisits() {
        if (
            !credentials ||
            !window.confirm(
                'Reset all recorded daily visitor counts? This cannot be undone.'
            )
        ) return;

        try {
            await api().delete('/api/admin/visits');
            setDailyVisits([]);
            setRangeVisitors(0);
            setMessage('Daily visitor counts reset.');
        } catch {
            setMessage('Could not reset visitor counts.');
        }
    }

    if (!credentials) {
        return (
            <main className="admin-page">
                <div className="admin-intro">
                    <p className="eyebrow">Golden Vista Properties</p>
                    <h1>Administrator sign in</h1>
                    <p>Sign in to manage property listings.</p>
                </div>

                <form className="admin-form" onSubmit={login}>
                    <label>
                        Email
                        <input
                            type="email"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            required
                            autoComplete="username"
                        />
                    </label>

                    <label>
                        Password
                        <input
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                        />
                    </label>

                    <button className="btn">Sign in</button>
                    <p role="status">{message}</p>
                </form>
            </main>
        );
    }

    return (
        <main className="admin-page">
            <div className="admin-intro">
                <p className="eyebrow">Secure dashboard</p>
                <h1>Admin dashboard</h1>
                <p>
                    Manage property listings and review daily website traffic.
                </p>
            </div>

            <section className="admin-section">
                <div className="admin-section-heading">
                    <div>
                        <p className="eyebrow">Listings</p>
                        <h2>Project management</h2>
                        <p>Add a property or update your current listings.</p>
                    </div>

                    <span className="project-count">
            {projects.length} projects
          </span>
                </div>

                <div className="admin-layout">
                    <form className="admin-form" onSubmit={save}>
                        <h2>{editing ? 'Update project' : 'Add a project'}</h2>

                        <label>
                            Project name
                            <input
                                required
                                value={draft.name}
                                onChange={e => setDraft({ ...draft, name: e.target.value })}
                            />
                        </label>

                        <label>
                            Property type
                            <select
                                value={draft.category}
                                onChange={e => setDraft({ ...draft, category: e.target.value })}
                            >
                                {Object.entries(CATS).map(([k, v]) => (
                                    <option key={k} value={k}>{v}</option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Location
                            <input
                                required
                                value={draft.location}
                                onChange={e => setDraft({ ...draft, location: e.target.value })}
                            />
                        </label>

                        <label>
                            Google Maps link (optional)
                            <span className="field-hint">
                Paste the share link for this project’s exact location.
                Leave blank to search by address.
              </span>
                            <input
                                type="url"
                                placeholder="https://maps.google.com/..."
                                value={draft.mapUrl}
                                onChange={e => setDraft({ ...draft, mapUrl: e.target.value })}
                            />
                        </label>

                        <div className="admin-fields">
                            <label>
                                {draft.category === 'LAND'
                                    ? 'Price per sq ft (₹)'
                                    : 'Total price (₹)'}
                                <input
                                    type="number"
                                    min="0"
                                    required
                                    value={draft.price}
                                    onChange={e => setDraft({ ...draft, price: e.target.value })}
                                />
                            </label>

                            <label>
                                {draft.category === 'LAND'
                                    ? 'Plot area (optional)'
                                    : 'Area (sq ft)'}
                                <input
                                    type="number"
                                    min="0"
                                    required={draft.category !== 'LAND'}
                                    value={draft.size}
                                    onChange={e => setDraft({ ...draft, size: e.target.value })}
                                />
                            </label>
                        </div>

                        <label className="negotiable-toggle">
                            <input
                                type="checkbox"
                                checked={draft.priceNegotiable}
                                onChange={e =>
                                    setDraft({ ...draft, priceNegotiable: e.target.checked })
                                }
                            />
                            Price is negotiable
                        </label>

                        <label>
                            Bedrooms (optional)
                            <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={draft.bedrooms}
                                onChange={e => setDraft({ ...draft, bedrooms: e.target.value })}
                            />
                        </label>

                        <label>
                            Description
                            <textarea
                                maxLength={2000}
                                value={draft.description}
                                onChange={e =>
                                    setDraft({ ...draft, description: e.target.value })
                                }
                            />
                        </label>

                        <label>
                            Amenities
                            <span className="field-hint">
                Separate each amenity with a comma or a new line.
              </span>
                            <textarea
                                className="amenities-input"
                                maxLength={2000}
                                placeholder={'Landscaped gardens\n24/7 security\nChildren’s play area'}
                                value={draft.amenities}
                                onChange={e =>
                                    setDraft({ ...draft, amenities: e.target.value })
                                }
                            />
                        </label>

                        <div className="amenity-preview" aria-label="Amenities preview">
                            {amenityItems(draft.amenities).map((item, i) => (
                                <span className="amenity-chip" key={`${item}-${i}`}>
                  {item}
                                    <button
                                        type="button"
                                        aria-label={`Remove ${item}`}
                                        onClick={() =>
                                            setDraft({
                                                ...draft,
                                                amenities: amenityItems(draft.amenities)
                                                    .filter((_, index) => index !== i)
                                                    .join('\n')
                                            })
                                        }
                                    >
                    ×
                  </button>
                </span>
                            ))}

                            {!amenityItems(draft.amenities).length && (
                                <span className="field-hint">
                  Amenities will appear here as separate boxes.
                </span>
                            )}
                        </div>

                        <label>
                            Image URLs (one per line)
                            <textarea
                                value={draft.images}
                                onChange={e => setDraft({ ...draft, images: e.target.value })}
                            />
                        </label>

                        <div className="admin-actions">
                            <button className="btn">
                                {editing ? 'Save changes' : 'Add project'}
                            </button>

                            {editing && (
                                <button
                                    type="button"
                                    className="secondary-btn"
                                    onClick={fresh}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>

                        <p role="status">{message}</p>
                    </form>

                    <section className="admin-list project-list">
                        <h2>All projects</h2>

                        {projects.length ? (
                            projects.map(p => (
                                <article className="admin-row" key={p.id}>
                                    <div>
                                        <strong>{p.name}</strong>
                                        <p>{CATS[p.category] || p.category} · {p.location}</p>
                                    </div>

                                    <div className="admin-actions">
                                        <button
                                            className="secondary-btn"
                                            onClick={() => edit(p)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="danger-btn"
                                            onClick={() => remove(p.id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </article>
                            ))
                        ) : (
                            <p>No projects yet.</p>
                        )}
                    </section>
                </div>
            </section>

            <section className="visitor-dashboard">
                <div className="admin-section-heading">
                    <div>
                        <p className="eyebrow">Audience overview</p>
                        <h2>Site visitors</h2>
                        <p>
                            Count unique browsers that visited the site during a date range.
                        </p>
                    </div>
                </div>

                <div className="visitor-range">
                    <label>
                        From
                        <input
                            type="date"
                            value={visitorFrom}
                            onChange={e => setVisitorFrom(e.target.value)}
                        />
                    </label>

                    <label>
                        To
                        <input
                            type="date"
                            value={visitorTo}
                            onChange={e => setVisitorTo(e.target.value)}
                        />
                    </label>

                    <button className="btn" onClick={countVisitors}>
                        Show visitor total
                    </button>

                    {rangeVisitors !== null && (
                        <strong className="range-total">
                            {rangeVisitors.toLocaleString('en-IN')} visitors
                        </strong>
                    )}
                </div>

                <div className="customer-search">
                    <div>
                        <p className="eyebrow">Enquiry records</p>
                        <h3>Find customers</h3>
                        <p>
                            Search people who submitted a property interest or site visit request.
                        </p>
                    </div>

                    <div className="visitor-range">
                        <label>
                            Registered from
                            <input
                                type="date"
                                value={customerFrom}
                                onChange={e => setCustomerFrom(e.target.value)}
                            />
                        </label>

                        <label>
                            Registered to
                            <input
                                type="date"
                                value={customerTo}
                                onChange={e => setCustomerTo(e.target.value)}
                            />
                        </label>

                        <button className="btn" onClick={loadCustomers}>
                            Find customers
                        </button>
                    </div>
                </div>

                {showCustomers && (
                    <div className="customer-overlay">
                        <section className="customer-page">
                            <div className="customer-heading">
                                <div>
                                    <p className="eyebrow">Enquiry records</p>
                                    <h2>Customer registrations</h2>
                                    <p>
                                        Registrations from {customerFrom} to {customerTo}.
                                    </p>
                                </div>
                            </div>

                            <div className="customer-table-wrap">
                                {customers.length ? (
                                    <table className="customer-table">
                                        <thead>
                                        <tr>
                                            <th>Customer</th>
                                            <th>Contact</th>
                                            <th>Property</th>
                                            <th>Requested visit</th>
                                            <th>Registered</th>
                                            <th>Message</th>
                                        </tr>
                                        </thead>

                                        <tbody>
                                        {customers.map(c => (
                                            <tr key={c.id}>
                                                <td>
                                                    <strong>{c.customerName}</strong>
                                                    <small>{c.reference}</small>
                                                </td>
                                                <td>
                                                    {c.mobile}
                                                    <small>{c.email || 'No email'}</small>
                                                </td>
                                                <td>{c.project}</td>
                                                <td>{c.visitDate} {c.visitTime}</td>
                                                <td>{c.registeredDate}</td>
                                                <td>{c.message || '—'}</td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <p className="visitor-empty">
                                        No customer registrations found for this date range.
                                    </p>
                                )}
                            </div>

                            <div className="customer-footer">
                                <div>
                                    <button
                                        className="secondary-btn"
                                        onClick={() => setShowCustomers(false)}
                                    >
                                        Close
                                    </button>

                                    <button className="btn" onClick={downloadCustomers}>
                                        Download Excel
                                    </button>
                                </div>
                            </div>
                        </section>
                    </div>
                )}
            </section>
        </main>
    );
}

// Main application
function App() {
    const [all, setAll] = useState<Project[] | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        recordVisitor();

        axios.get('/api/projects')
            .then(r => setAll(r.data))
            .catch(() =>
                setError(
                    'Properties did not load. Check that the API is running, then refresh.'
                )
            );
    }, []);

    return (
        <BrowserRouter>
            <nav>
                <Link
                    className="logo"
                    to="/"
                    aria-label="Golden Vista Properties home"
                >
                    <img
                        src="/golden-vista-properties-logo.png"
                        alt="Golden Vista Properties"
                    />
                </Link>

                <Link to="/">Home</Link>
                <Link to="/buy">Properties</Link>
                <Link to="/admin">Admin</Link>
            </nav>

            {!all ? (
                <main>
                    <p>{error || 'Loading properties...'}</p>
                </main>
            ) : (
                <Routes>
                    <Route path="/" element={<Home all={all} />} />
                    <Route path="/buy" element={<Listing all={all} />} />
                    <Route
                        path="/property/:id"
                        element={<Details key={window.location.pathname} all={all} />}
                    />
                    <Route path="/admin" element={<Admin />} />
                </Routes>
            )}
        </BrowserRouter>
    );
}

createRoot(document.getElementById('root')!).render(<App />);
