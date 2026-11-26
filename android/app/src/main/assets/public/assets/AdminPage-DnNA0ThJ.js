import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { c as require_jsx_runtime, u as require_react } from "./vendor-0Mo1qEAF.js";
import { B as isNativeCapacitorApp, H as setCustomApiBaseUrl, L as updateAdminConfig, M as createLucideIcon, P as getAdminOverview, U as useAuth, X as saveFirestoreRuntimeConfig, Y as getFirestoreRuntimeConfig, h as ShieldCheck, s as formatBytes, y as RefreshCw, z as getApiBaseUrl } from "./index-BAXAJb8p.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Activity = createLucideIcon("activity", [["path", {
	d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
	key: "169zse"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Globe = createLucideIcon("globe", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}],
	["path", {
		d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",
		key: "13o1zl"
	}],
	["path", {
		d: "M2 12h20",
		key: "9i4pu4"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Save = createLucideIcon("save", [
	["path", {
		d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
		key: "1c8476"
	}],
	["path", {
		d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7",
		key: "1ydtos"
	}],
	["path", {
		d: "M7 3v4a1 1 0 0 0 1 1h7",
		key: "t51u73"
	}]
]);
// src/pages/AdminPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var AdminPage = () => {
	const { user, isAdmin, getIdToken } = useAuth();
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	const [savedNotice, setSavedNotice] = (0, import_react.useState)(null);
	const [data, setData] = (0, import_react.useState)(null);
	const [maintenanceMode, setMaintenanceMode] = (0, import_react.useState)(false);
	const [rateLimit, setRateLimit] = (0, import_react.useState)(60);
	const [maxFileSizeMb, setMaxFileSizeMb] = (0, import_react.useState)(500);
	const [liveHostingUrl, setLiveHostingUrl] = (0, import_react.useState)(() => {
		if (!isNativeCapacitorApp() && typeof window !== "undefined" && window.location.protocol === "https:") return window.location.origin;
		return getApiBaseUrl() || "https://ais-pre-nu2pqgc6kwdbykygmteymf-164353226431.asia-east1.run.app";
	});
	const [saving, setSaving] = (0, import_react.useState)(false);
	const loadData = async () => {
		if (!user || !isAdmin) {
			setLoading(false);
			return;
		}
		setLoading(true);
		setError(null);
		try {
			const token = await getIdToken();
			if (!token) throw new Error("Missing Firebase ID token.");
			const [overview, fsConfig] = await Promise.all([getAdminOverview(token), getFirestoreRuntimeConfig().catch(() => null)]);
			setData(overview);
			setMaintenanceMode(fsConfig?.maintenanceMode ?? overview.config.maintenanceMode);
			setRateLimit(fsConfig?.rateLimitPerMinute ?? overview.config.rateLimitPerMinute);
			setMaxFileSizeMb(fsConfig?.maxFileSizeMb ?? overview.config.maxFileSizeMb);
			if (fsConfig?.liveHostingUrl) setLiveHostingUrl(fsConfig.liveHostingUrl);
			else if (overview.config.liveHostingUrl) setLiveHostingUrl(overview.config.liveHostingUrl);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load admin overview.");
		} finally {
			setLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		loadData();
	}, [user, isAdmin]);
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 py-12 max-w-md mx-auto text-center space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-10 h-10 text-[#FFD21F] mx-auto" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-bold",
				children: "Administrator Access Required"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-stone-500 dark:text-[#999999]",
				children: "Sign in with an authorized administrator Google account in Settings to view server telemetry and configuration."
			})
		]
	});
	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		setError(null);
		setSavedNotice(null);
		try {
			const cleanedDomain = liveHostingUrl.trim().replace(/\/+$/, "");
			if (cleanedDomain && !/^https:\/\/[^\s]+$/i.test(cleanedDomain)) throw new Error("Live Hosting Domain must start with https://");
			const token = await getIdToken();
			if (!token) throw new Error("Missing Firebase ID token.");
			await Promise.all([updateAdminConfig(token, {
				maintenanceMode,
				rateLimitPerMinute: rateLimit,
				maxFileSizeMb,
				...cleanedDomain ? { liveHostingUrl: cleanedDomain } : {}
			}), saveFirestoreRuntimeConfig(user?.email || "admin", {
				maintenanceMode,
				rateLimitPerMinute: rateLimit,
				maxFileSizeMb,
				...cleanedDomain ? { liveHostingUrl: cleanedDomain } : {}
			})]);
			if (cleanedDomain && isNativeCapacitorApp()) setCustomApiBaseUrl(cleanedDomain);
			setSavedNotice(cleanedDomain ? `Configuration saved to Firebase and synced for APKs under ${cleanedDomain}` : "Configuration saved to Firebase.");
			await loadData();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to update configuration.");
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 py-6 max-w-4xl mx-auto w-full space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "w-5 h-5 text-[#FFD21F]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-xl font-bold font-display",
						children: "Admin Console"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => void loadData(),
					className: "min-h-[40px] px-3.5 rounded-xl border border-stone-300 dark:border-[#292929] text-xs font-medium inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loading ? "animate-spin" : ""}` }), "Refresh"]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-400",
				children: error
			}),
			savedNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-400",
				children: savedNotice
			}),
			data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-stone-500 dark:text-[#999999]",
								children: "Active Sessions"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-2xl font-bold font-mono-nums mt-1",
								children: data.telemetry.activeSessions
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-stone-500 dark:text-[#999999]",
								children: "Link Inspections"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-2xl font-bold font-mono-nums mt-1",
								children: data.telemetry.totalInspections
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-stone-500 dark:text-[#999999]",
								children: "Streams Served"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-2xl font-bold font-mono-nums mt-1",
								children: data.telemetry.totalStreams
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-stone-500 dark:text-[#999999]",
								children: "Total Traffic"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-2xl font-bold font-mono-nums mt-1",
								children: formatBytes(data.telemetry.totalBytesServed)
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSave,
					className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-5 space-y-4 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-bold",
							children: "Runtime Guardrails & Firebase Domain Sync"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "font-medium inline-flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5 text-[#FFD21F]" }), "Live Hosting Domain (APK & AAB Target)"]
									}), !isNativeCapacitorApp() && typeof window !== "undefined" && window.location.protocol === "https:" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setLiveHostingUrl(window.location.origin),
										className: "text-[11px] font-semibold text-[#FFD21F] hover:underline",
										children: "Use Current Domain"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "url",
									value: liveHostingUrl,
									onChange: (e) => setLiveHostingUrl(e.target.value),
									placeholder: "https://your-live-domain.com",
									className: "w-full rounded-xl bg-stone-100 dark:bg-[#121212] border border-stone-300 dark:border-[#292929] p-2.5 font-mono-nums"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-stone-500 dark:text-[#999999]",
									children: "Saved in Firebase Firestore. Any installed FlashDown APK automatically connects to this live domain."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: "Maintenance Mode"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: maintenanceMode,
								onChange: (e) => setMaintenanceMode(e.target.checked),
								className: "w-5 h-5 accent-[#FFD21F]"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block font-medium mb-1",
								children: "Rate Limit (requests / min)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 5,
								max: 1e3,
								value: rateLimit,
								onChange: (e) => setRateLimit(Number(e.target.value)),
								className: "w-full rounded-xl bg-stone-100 dark:bg-[#121212] border border-stone-300 dark:border-[#292929] p-2.5 font-mono-nums"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block font-medium mb-1",
								children: "Max Stream File Size (MB)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 10,
								max: 2048,
								value: maxFileSizeMb,
								onChange: (e) => setMaxFileSizeMb(Number(e.target.value)),
								className: "w-full rounded-xl bg-stone-100 dark:bg-[#121212] border border-stone-300 dark:border-[#292929] p-2.5 font-mono-nums"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: saving,
							className: "min-h-[42px] px-5 rounded-xl bg-[#FFD21F] text-[#121212] font-bold inline-flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4" }), saving ? "Syncing..." : "Save & Sync Domain to Apps"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-5 space-y-3 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-bold",
						children: "Provider Availability"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
						children: data.providers.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-stone-200 dark:border-[#292929] px-3.5 py-2.5 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: p.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: p.configured ? "text-emerald-400 font-semibold" : "text-stone-500",
								children: p.configured ? "Configured" : "Public / Unconfigured"
							})]
						}, p.id))
					})]
				})
			] })
		]
	});
};
export { AdminPage };
