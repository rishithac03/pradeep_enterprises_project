import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
	ArrowLeft,
	ArrowRight,
	Check,
	Eye,
	EyeOff,
	LockKeyhole,
	Mail,
	MapPin,
	PackageCheck,
	Phone,
	ShieldCheck,
	UserRound,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { contactInfo } from '../constants/contactInfo';
import { Product, User } from '../types';

interface LoginLocationState {
	addProductId?: string;
	addQuantity?: number;
	from?: string;
}

type AuthMode = 'login' | 'register' | 'forgot';

export default function Login() {
	const { login, addToCart, notify } = useApp();
	const navigate = useNavigate();
	const location = useLocation();
	const [mode, setMode] = useState<AuthMode>('login');
	const [name, setName] = useState('');
	const [businessName, setBusinessName] = useState('');
	const [phone, setPhone] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [error, setError] = useState('');
	const [registrationSuccess, setRegistrationSuccess] = useState('');
	const [submitting, setSubmitting] = useState(false);
	const [resetRequested, setResetRequested] = useState(false);

	function changeMode(nextMode: AuthMode) {
		setMode(nextMode);
		setError('');
		setRegistrationSuccess('');
		setResetRequested(false);
	}

	async function continueAfterLogin(user: User) {
		const state = location.state as LoginLocationState | null;

		if (user.role === 'admin') {
			navigate('/admin', { replace: true });
			return;
		}

		if (state?.addProductId) {
			const response = await api.get<Product>(
				`/products/${state.addProductId}`,
			);
			addToCart(response.data, state.addQuantity || 1);
			notify('Added to cart successfully.');
			navigate('/cart', { replace: true });
			return;
		}

		navigate(state?.from || '/catalogue', { replace: true });
	}

	async function submitLogin(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setError('');
		setSubmitting(true);

		try {
			const loggedIn = await login(email.trim(), password);
			await continueAfterLogin(loggedIn);
		} catch (submitError) {
			setError(
				submitError instanceof Error
					? submitError.message
					: 'Could not sign in. Please try again.',
			);
		} finally {
			setSubmitting(false);
		}
	}

	async function submitRegistration(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setError('');
		setRegistrationSuccess('');

		if (password !== confirmPassword) {
			setError('The passwords do not match.');
			return;
		}

		setSubmitting(true);

		try {
			const { data: users } = await api.get<User[]>('/users');
			const normalizedEmail = email.trim().toLowerCase();
			if (users.some(user => user.email.toLowerCase() === normalizedEmail)) {
				setError('An account with this email already exists. Please sign in.');
				return;
			}

			await api.post('/users', {
				id: crypto.randomUUID(),
				name: name.trim(),
				email: normalizedEmail,
				password,
				role: 'customer',
				phone: phone.trim(),
				businessName: businessName.trim(),
			});

			setEmail(normalizedEmail);
			setPassword('');
			setConfirmPassword('');
			setRegistrationSuccess('Your account has been created. Sign in to continue.');
			setMode('login');
		} catch (submitError) {
			setError(
				submitError instanceof Error
					? submitError.message
					: 'Could not create your account. Please try again.',
			);
		} finally {
			setSubmitting(false);
		}
	}

	function submitForgotPassword(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setError('');
		setResetRequested(true);
	}

	const supportMailto = `mailto:${contactInfo.email}?subject=${encodeURIComponent('Password reset request')}&body=${encodeURIComponent(`Please help me reset the password for ${email.trim()}.`)}`;

	return (
		<main className="auth-page">
			<div className="auth-card">
				<section className="auth-showcase">
					<div className="auth-showcase-top">
						<Link to="/" className="auth-brand">
							<span className="auth-brand-mark">
								<PackageCheck size={19} />
							</span>
							Pradeep<span>Enterprises</span>
						</Link>
						<div className="auth-secure-note">
							<ShieldCheck size={15} /> Pharmacy partner portal
						</div>
					</div>

					<div className="auth-showcase-copy">
						<p className="auth-kicker">SUPPLY, SIMPLIFIED</p>
						<h1>
							Your pharmacy&apos;s
							<br />
							next order starts here.
						</h1>
						<p>
							Discover trusted products, keep orders organized, and spend more
							time caring for your customers.
						</p>
						<div className="auth-feature">
							<span><Check size={15} /></span>
							Product and batch information in one place
						</div>
						<div className="auth-feature">
							<span><Check size={15} /></span>
							Quick access to your orders and account
						</div>
					</div>

					<div className="auth-decoration" aria-hidden="true">
						<div className="auth-decoration-ring" />
						{/* <div className="auth-capsule">
							<span />
						</div> */}
						<div className="auth-decoration-dot" />
					</div>

					<div className="auth-showcase-footer">
						<span><Phone size={13} /> {contactInfo.phone}</span>
						<span><MapPin size={13} /> {contactInfo.address}</span>
					</div>
				</section>

				<section className="auth-form-side">
					<div className="auth-form-wrap">
						<div className="auth-mobile-brand">
							<span className="auth-brand-mark">
								<PackageCheck size={19} />
							</span>
							Pradeep<span>Enterprises</span>
						</div>

						<Link to="/" className="auth-back">
							<ArrowLeft size={15} /> Back to home
						</Link>

						{mode !== 'forgot' && (
							<>
								<div className="auth-mode-switch" aria-label="Account access">
									<button
										type="button"
										className={mode === 'login' ? 'selected' : ''}
										onClick={() => changeMode('login')}
										aria-pressed={mode === 'login'}
									>
										Sign in
									</button>
									<button
										type="button"
										className={mode === 'register' ? 'selected' : ''}
										onClick={() => changeMode('register')}
										aria-pressed={mode === 'register'}
									>
										Create account
									</button>
								</div>

								<div className="auth-panel-viewport">
									<div
										className={`auth-panel-track ${mode === 'register' ? 'register-active' : ''}`}
									>
								<section className="auth-panel" aria-hidden={mode !== 'login'}>
									<p className="eyebrow">WELCOME BACK</p>
									<h2>Sign in to your account</h2>
									<p className="auth-subtitle">
										Your catalogue and orders are waiting.
									</p>
									{registrationSuccess && (
										<p className="auth-success" role="status">
											{registrationSuccess}
										</p>
									)}

									<form onSubmit={submitLogin} className="auth-form">
										<label className="field-label" htmlFor="login-email">
											Email address
										</label>
										<div className="auth-input-wrap">
											<Mail size={17} />
											<input
												id="login-email"
												type="email"
												autoComplete="username"
												placeholder="you@pharmacy.com"
												required
												value={email}
												onChange={event => setEmail(event.target.value)}
												disabled={submitting}
												tabIndex={mode === 'login' ? 0 : -1}
											/>
										</div>

										<div className="auth-label-row">
											<label className="field-label" htmlFor="login-password">
												Password
											</label>
											<button
												type="button"
												className="auth-text-button"
												onClick={() => changeMode('forgot')}
											>
												Forgot password?
											</button>
										</div>
										<div className="auth-input-wrap">
											<LockKeyhole size={17} />
											<input
												id="login-password"
												type={showPassword ? 'text' : 'password'}
												autoComplete="current-password"
												placeholder="Enter your password"
												required
												value={password}
												onChange={event => setPassword(event.target.value)}
												disabled={submitting}
												tabIndex={mode === 'login' ? 0 : -1}
											/>
											<button
												type="button"
												className="auth-eye-button"
												onClick={() => setShowPassword(value => !value)}
												aria-label={showPassword ? 'Hide password' : 'Show password'}
											>
												{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
											</button>
										</div>

										{error && mode === 'login' && (
											<p className="auth-error" role="alert">{error}</p>
										)}
										<button className="primary auth-submit" type="submit" disabled={submitting}>
											{submitting ? 'Signing in…' : 'Sign in'}
											<ArrowRight size={17} />
										</button>
									</form>

									<p className="auth-bottom-note">
										New to Pradeep Enterprises?{' '}
										<button type="button" onClick={() => changeMode('register')}>
											Create an account
										</button>
									</p>
								</section>

								<section className="auth-panel" aria-hidden={mode !== 'register'}>
									<p className="eyebrow">JOIN OUR NETWORK</p>
									<h2>Create your account</h2>
									<p className="auth-subtitle">
										Set up your pharmacy profile to get started.
									</p>

									<form onSubmit={submitRegistration} className="auth-form auth-register-form">
										<label className="field-label" htmlFor="register-name">
											Your name
										</label>
										<div className="auth-input-wrap">
											<UserRound size={17} />
											<input
												id="register-name"
												type="text"
												autoComplete="name"
												placeholder="Full name"
												required
												value={name}
												onChange={event => setName(event.target.value)}
												disabled={submitting}
												tabIndex={mode === 'register' ? 0 : -1}
											/>
										</div>

										<label className="field-label" htmlFor="register-business">
											Pharmacy / business name
										</label>
										<div className="auth-input-wrap">
											<PackageCheck size={17} />
											<input
												id="register-business"
												type="text"
												autoComplete="organization"
												placeholder="Business name"
												required
												value={businessName}
												onChange={event => setBusinessName(event.target.value)}
												disabled={submitting}
												tabIndex={mode === 'register' ? 0 : -1}
											/>
										</div>

										<div className="auth-register-row">
											<div>
												<label className="field-label" htmlFor="register-phone">
													Phone
												</label>
												<div className="auth-input-wrap">
													<Phone size={17} />
													<input
														id="register-phone"
														type="tel"
														autoComplete="tel"
														placeholder="Phone number"
														required
														value={phone}
														onChange={event => setPhone(event.target.value)}
														disabled={submitting}
														tabIndex={mode === 'register' ? 0 : -1}
													/>
												</div>
											</div>
											<div>
												<label className="field-label" htmlFor="register-email">
													Email address
												</label>
												<div className="auth-input-wrap">
													<Mail size={17} />
													<input
														id="register-email"
														type="email"
														autoComplete="email"
														placeholder="you@pharmacy.com"
														required
														value={email}
														onChange={event => setEmail(event.target.value)}
														disabled={submitting}
														tabIndex={mode === 'register' ? 0 : -1}
													/>
												</div>
											</div>
										</div>

										<label className="field-label" htmlFor="register-password">
											Password <span className="auth-hint">(at least 8 characters)</span>
										</label>
										<div className="auth-input-wrap">
											<LockKeyhole size={17} />
											<input
												id="register-password"
												type={showPassword ? 'text' : 'password'}
												autoComplete="new-password"
												placeholder="Create a password"
												minLength={8}
												required
												value={password}
												onChange={event => setPassword(event.target.value)}
												disabled={submitting}
												tabIndex={mode === 'register' ? 0 : -1}
											/>
											<button
												type="button"
												className="auth-eye-button"
												onClick={() => setShowPassword(value => !value)}
												aria-label={showPassword ? 'Hide password' : 'Show password'}
											>
												{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
											</button>
										</div>

										<label className="field-label" htmlFor="register-confirm-password">
											Confirm password
										</label>
										<div className="auth-input-wrap">
											<LockKeyhole size={17} />
											<input
												id="register-confirm-password"
												type={showConfirmPassword ? 'text' : 'password'}
												autoComplete="new-password"
												placeholder="Enter your password again"
												minLength={8}
												required
												value={confirmPassword}
												onChange={event => setConfirmPassword(event.target.value)}
												disabled={submitting}
												tabIndex={mode === 'register' ? 0 : -1}
											/>
											<button
												type="button"
												className="auth-eye-button"
												onClick={() => setShowConfirmPassword(value => !value)}
												aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
											>
												{showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
											</button>
										</div>

										{error && mode === 'register' && (
											<p className="auth-error" role="alert">{error}</p>
										)}
										<button className="primary auth-submit" type="submit" disabled={submitting}>
											{submitting ? 'Creating account…' : 'Create account'}
											<ArrowRight size={17} />
										</button>
									</form>

									<p className="auth-bottom-note">
										Already registered?{' '}
										<button type="button" onClick={() => changeMode('login')}>
											Sign in
										</button>
									</p>
								</section>
							</div>
						</div>
							</>
						)}

						{mode === 'forgot' && (
							<div className="auth-forgot-panel">
								<p className="eyebrow">ACCOUNT RECOVERY</p>
								<h2>Forgot your password?</h2>
								<p className="auth-subtitle">
									Enter your account email and we&apos;ll help you get back in.
								</p>
								<form onSubmit={submitForgotPassword} className="auth-form">
									<label className="field-label" htmlFor="forgot-email">
										Email address
									</label>
									<div className="auth-input-wrap">
										<Mail size={17} />
										<input
											id="forgot-email"
											type="email"
											autoComplete="email"
											placeholder="you@pharmacy.com"
											required
											value={email}
											onChange={event => setEmail(event.target.value)}
										/>
									</div>
									{resetRequested ? (
										<div className="auth-reset-note" role="status">
											<p>
												This demo does not send automated reset links. Contact
												support to request a password reset.
											</p>
											<a href={supportMailto}>
												<Mail size={16} /> Email support
											</a>
										</div>
									) : (
										<button className="primary auth-submit" type="submit">
											Request password reset <ArrowRight size={17} />
										</button>
									)}
								</form>
								<button
									type="button"
									className="auth-bottom-note auth-back-to-login"
									onClick={() => changeMode('login')}
								>
									<ArrowLeft size={15} /> Back to sign in
								</button>
							</div>
						)}

						<div className="auth-privacy-note">
							<ShieldCheck size={14} />
							Your account details are used to manage pharmacy orders.
						</div>
					</div>
				</section>
			</div>
		</main>
	);
}
