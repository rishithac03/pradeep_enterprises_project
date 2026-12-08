import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
	ArrowRight,
	ArrowUpRight,
	Clock3,
	LogOut,
	Mail,
	MapPin,
	Phone,
	ShoppingCart,
} from 'lucide-react';
import { api } from '../services/api';
import { contactInfo } from '../constants/contactInfo';
import { useApp } from '../context/AppContext';

export default function Contact() {
	const { user, logout } = useApp();
	const nav = useNavigate();
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [phone, setPhone] = useState('');
	const [message, setMessage] = useState('');
	const [success, setSuccess] = useState('');
	const [error, setError] = useState('');
	const [submitting, setSubmitting] = useState(false);

	async function submitContact(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setSuccess('');
		setError('');
		setSubmitting(true);

		try {
			await api.post('/contacts', {
				id: `CON${Date.now()}`,
				name: name.trim(),
				email: email.trim(),
				phone: phone.trim(),
				message: message.trim(),
				createdAt: new Date().toISOString(),
			});
			setName('');
			setEmail('');
			setPhone('');
			setMessage('');
			setSuccess('Thanks for reaching out. We’ll be in touch soon.');
		} catch {
			setError('Your message could not be sent. Please try again.');
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<main className="min-h-screen bg-mist">
			<header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur">
				<div className="page-gutter flex min-h-16 items-center justify-between gap-4">
					<Link to="/" className="shrink-0 font-extrabold text-xl tracking-tight">
						<span className="text-teal">＋</span> Pradeep
						<span className="text-teal">Enterprises</span>
					</Link>
					<nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 lg:flex">
						<Link to="/#categories" className="hover:text-teal">Categories</Link>
						<Link to="/#catalogue" className="hover:text-teal">Catalogue</Link>
						<Link to="/#why-us" className="hover:text-teal">About</Link>
						<Link to="/contact" className="text-teal">Contact</Link>
					</nav>
					<div className="flex items-center gap-2">
						{user?.role === 'customer' && (
							<>
								<Link
									to="/my-orders"
									className="hidden text-sm font-semibold text-slate-600 md:inline"
								>
									My orders
								</Link>
								<Link to="/cart" className="secondary !px-3 !py-2">
									<ShoppingCart size={16} /> Cart
								</Link>
							</>
						)}
						<Link
							to={
								user
									? user.role === 'admin'
										? '/admin'
										: '/catalogue'
									: '/login'
							}
							className="primary !px-3 !py-2"
						>
							{user
								? user.role === 'admin'
									? 'Dashboard'
									: 'Catalogue'
								: 'Sign in'}
							<ArrowUpRight size={16} />
						</Link>
						{user && (
							<button
								onClick={() => {
									logout();
									nav('/');
								}}
								className="hidden items-center gap-2 text-sm font-semibold text-slate-600 hover:text-teal sm:flex"
							>
								<LogOut size={16} /> Logout
							</button>
						)}
					</div>
				</div>
			</header>
			<div className="home-contact-strip">
				<div className="page-gutter">
					<a href={`tel:${contactInfo.phoneLink}`}>
						<Phone size={13} />
						{contactInfo.phone}
					</a>
					<a href={`mailto:${contactInfo.email}`}>
						<Mail size={13} />
						{contactInfo.email}
					</a>
					<span>
						<MapPin size={13} />
						{contactInfo.address}
					</span>
				</div>
			</div>

			<div className="page-gutter contact-page-content">
				<div className="contact-panel">
					<section className="contact-location">
						<p className="eyebrow">CONTACT OUR TEAM</p>
						<h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-2">
							Let’s talk about your supply needs.
						</h1>
						<p className="text-sm leading-6 text-slate-600 mt-2 max-w-lg">
							Contact us about catalogue availability, wholesale orders, or
							your pharmacy’s requirements.
						</p>

						<div className="contact-map mt-5">
							<iframe
								title={`Map showing ${contactInfo.address}`}
								src={`https://maps.google.com/maps?q=${encodeURIComponent(contactInfo.address)}&output=embed`}
								loading="lazy"
								referrerPolicy="no-referrer-when-downgrade"
							/>
						</div>
						<div className="contact-details mt-4">
							<a href={`tel:${contactInfo.phoneLink}`}>
								<Phone size={18} />
								<span>{contactInfo.phone}</span>
							</a>
							<a href={`mailto:${contactInfo.email}`}>
								<Mail size={18} />
								<span>{contactInfo.email}</span>
							</a>
							<div>
								<MapPin size={18} />
								<span>{contactInfo.address}</span>
							</div>
						</div>
					</section>

					<div className="contact-right">
					<form className="contact-form" onSubmit={submitContact}>
						<h2 className="text-xl font-bold text-ink mb-3">
							Send us a message
						</h2>
						<p className="text-sm text-slate-500 mb-5">
							Share your requirements and our team will get back to you.
						</p>
						<div className="grid sm:grid-cols-2 gap-3">
							<label className="field-label">
								Name
								<input
									className="field mt-1 !mb-0"
									autoComplete="name"
									required
									value={name}
									onChange={event => setName(event.target.value)}
								/>
							</label>
							<label className="field-label">
								Email
								<input
									className="field mt-1 !mb-0"
									type="email"
									autoComplete="email"
									required
									value={email}
									onChange={event => setEmail(event.target.value)}
								/>
							</label>
						</div>
						<label className="field-label mt-3">
							Phone (optional)
							<input
								className="field mt-1 !mb-0"
								type="tel"
								autoComplete="tel"
								value={phone}
								onChange={event => setPhone(event.target.value)}
							/>
						</label>
						<label className="field-label mt-3">
							How can we help?
							<textarea
								className="field mt-1 !mb-0"
								rows={5}
								required
								value={message}
								onChange={event => setMessage(event.target.value)}
							/>
						</label>
						{success && (
							<p className="text-sm text-teal mt-3" role="status">
								{success}
							</p>
						)}
						{error && (
							<p className="text-sm text-red-600 mt-3" role="alert">
								{error}
							</p>
						)}
						<button
							type="submit"
							className="primary mt-4"
							disabled={submitting}
						>
							{submitting ? 'Sending...' : 'Send message'}
							<ArrowRight size={16} />
						</button>
					</form>
					<section className="contact-hours" aria-labelledby="contact-hours-title">
						<div className="contact-hours-icon">
							<Clock3 size={19} />
						</div>
						<div className="min-w-0 flex-1">
							<h2 id="contact-hours-title" className="font-bold text-ink">
								Store opening hours
							</h2>
							<div className="contact-hours-row">
								<span>Monday – Saturday</span>
								<b>9:00 AM – 6:00 PM</b>
							</div>
							<div className="contact-hours-row">
								<span>Sunday</span>
								<b>Closed</b>
							</div>
							<p className="text-xs text-slate-500 mt-2">
								Contact our team during business hours for product availability
								and wholesale enquiries.
							</p>
						</div>
					</section>
					</div>
				</div>
			</div>
			<footer className="site-footer">
				<div className="page-gutter footer-grid">
					<div className="footer-brand">
						<Link to="/" className="text-xl font-extrabold tracking-tight">
							<span className="text-teal">＋</span> Pradeep
							<span className="text-teal">Enterprises</span>
						</Link>
						<p className="mt-3 max-w-sm text-sm leading-6 text-white/65">
							A pharmacy distribution catalogue for browsing products and
							placing wholesale orders.
						</p>
					</div>
					<div>
						<h2 className="footer-title">Explore</h2>
						<Link to="/#categories">Product categories</Link>
						<Link to="/#catalogue">Medicine catalogue</Link>
						<Link to="/login">Customer / admin login</Link>
					</div>
					<div>
						<h2 className="footer-title">Get in touch</h2>
						<a href={`tel:${contactInfo.phoneLink}`}>{contactInfo.phone}</a>
						<a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
					</div>
					<div>
						<h2 className="footer-title">Visit us</h2>
						<p className="text-sm leading-6 text-white/65">{contactInfo.address}</p>
						<p className="text-sm leading-6 text-white/65">
							Monday – Saturday, 9:00 AM – 6:00 PM
						</p>
					</div>
				</div>
				<div className="page-gutter footer-bottom">
					<span>© {new Date().getFullYear()} Pradeep Enterprises</span>
					<span>Pharmacy distribution catalogue</span>
				</div>
			</footer>
		</main>
	);
}
