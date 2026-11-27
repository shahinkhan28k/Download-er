import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { c as require_jsx_runtime, o as useNavigate, s as useSearchParams, u as require_react } from "./vendor-0Mo1qEAF.js";
import { B as inspectMediaUrl, D as LoaderCircle, F as ArrowLeft, N as CircleCheck, O as Globe, i as supportsNativeMiniBrowser, r as openNativeMiniBrowser, s as useSettings, t as extractUrlFromSharedText, v as ShieldAlert, x as RefreshCw, y as Share2 } from "./index-BAh3RKvc.js";
// src/pages/ShareTargetPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ShareTargetPage = ({ onStartDownload, onOpenFormatSheet }) => {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const { settings } = useSettings();
	const [status, setStatus] = (0, import_react.useState)("inspecting");
	const [message, setMessage] = (0, import_react.useState)("Receiving shared link...");
	const [inspectResult, setInspectResult] = (0, import_react.useState)(null);
	const [retryCounter, setRetryCounter] = (0, import_react.useState)(0);
	const onStartDownloadRef = (0, import_react.useRef)(onStartDownload);
	const onOpenFormatSheetRef = (0, import_react.useRef)(onOpenFormatSheet);
	const navigateRef = (0, import_react.useRef)(navigate);
	(0, import_react.useEffect)(() => {
		onStartDownloadRef.current = onStartDownload;
		onOpenFormatSheetRef.current = onOpenFormatSheet;
		navigateRef.current = navigate;
	}, [
		navigate,
		onOpenFormatSheet,
		onStartDownload
	]);
	const rawUrl = searchParams.get("url") || "";
	const rawText = searchParams.get("text") || "";
	const rawTitle = searchParams.get("title") || "";
	const autoFlag = searchParams.get("auto") === "1" || settings.autoDownloadSharedLinks;
	const extracted = extractUrlFromSharedText(rawUrl) || extractUrlFromSharedText(rawText) || extractUrlFromSharedText(rawTitle) || rawUrl.trim();
	const handleRetry = (0, import_react.useCallback)(() => {
		setRetryCounter((c) => c + 1);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!extracted) {
			setStatus("error");
			setMessage("No valid link was found in the shared content.");
			return;
		}
		const controller = new AbortController();
		setStatus("inspecting");
		setInspectResult(null);
		(async () => {
			try {
				setMessage(`Inspecting shared link: ${extracted}`);
				const res = await inspectMediaUrl(extracted, controller.signal, void 0, (retryMsg) => {
					if (!controller.signal.aborted) setMessage(`${retryMsg}\n${extracted}`);
				});
				if (controller.signal.aborted) return;
				setInspectResult(res);
				if (res.permission.allowed && res.formats.length > 0 && autoFlag) {
					const preferred = res.formats.find((f) => f.quality.toLowerCase().includes(settings.defaultVideoQuality.toLowerCase())) || res.formats[0];
					if (onStartDownloadRef.current(res, preferred).started) {
						setStatus("started");
						setMessage(`Auto-downloading "${res.metadata?.title || "Media"}" (${preferred.quality})!`);
						setTimeout(() => navigateRef.current("/play"), 1200);
						return;
					}
				}
				setStatus("needs_action");
				setMessage(res.permission.allowed ? "Choose your preferred format to start downloading." : res.permission.reason);
				onOpenFormatSheetRef.current(res);
			} catch (err) {
				if (err instanceof DOMException && err.name === "AbortError") return;
				setStatus("error");
				setMessage(err instanceof Error ? err.message : "Failed to process shared URL.");
			}
		})();
		return () => controller.abort();
	}, [
		extracted,
		autoFlag,
		settings.defaultVideoQuality,
		retryCounter
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "px-4 py-12 max-w-md mx-auto w-full",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-6 text-center space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-12 h-12 rounded-2xl bg-[#FFD21F]/15 text-[#FFD21F] flex items-center justify-center mx-auto",
					children: status === "inspecting" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-6 h-6 animate-spin" }) : status === "started" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-6 h-6 text-emerald-400" }) : status === "needs_action" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-6 h-6" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-6 h-6 text-red-400" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-lg font-bold font-display",
					children: "FlashDown Share Receiver"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-stone-600 dark:text-[#CCCCCC] leading-relaxed break-words",
					children: message
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 pt-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => navigate("/"),
							className: "flex-1 min-h-[44px] rounded-xl border border-stone-300 dark:border-[#292929] text-xs font-semibold inline-flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), "Home"]
						}),
						status === "error" && extracted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: handleRetry,
							className: "flex-1 min-h-[44px] rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold inline-flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }), "Retry"]
						}),
						extracted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => {
								if (supportsNativeMiniBrowser()) openNativeMiniBrowser(extracted).then(async (bRes) => {
									if (bRes.action === "inspect" && bRes.pageUrl) {
										const next = await inspectMediaUrl(bRes.pageUrl, void 0, bRes.detectedMediaUrls);
										setInspectResult(next);
										onOpenFormatSheetRef.current(next);
									}
								});
								else navigate(`/?tab=browser&url=${encodeURIComponent(extracted)}`);
							},
							className: "w-full min-h-[44px] rounded-xl border border-[#FFD21F]/50 text-[#B45309] dark:text-[#FFD21F] text-xs font-semibold inline-flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-4 h-4" }), "Open in Mini Browser"]
						}),
						inspectResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => onOpenFormatSheet(inspectResult),
							className: "flex-1 min-h-[44px] rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold",
							children: "View Options"
						})
					]
				})
			]
		})
	});
};
export { ShareTargetPage };
