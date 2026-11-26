import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { c as require_jsx_runtime, u as require_react } from "./vendor-0Mo1qEAF.js";
import { E as Film, M as createLucideIcon, O as Download, S as Music, _ as Share2, b as Play, c as formatDuration, f as X, l as formatEta, o as PlatformIcon, p as Trash2, s as formatBytes, u as formatSpeed, v as Search, x as Pause } from "./index-B3VaFdYw.js";
import { t as RotateCcw } from "./rotate-ccw-CdJjGaBm.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ArrowUp = createLucideIcon("arrow-up", [["path", {
	d: "m5 12 7-7 7 7",
	key: "hav0vg"
}], ["path", {
	d: "M12 19V5",
	key: "x0mq9r"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var EllipsisVertical = createLucideIcon("ellipsis-vertical", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "1",
		key: "41hilf"
	}],
	["circle", {
		cx: "12",
		cy: "5",
		r: "1",
		key: "gxeob9"
	}],
	["circle", {
		cx: "12",
		cy: "19",
		r: "1",
		key: "lyex9k"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var FolderLock = createLucideIcon("folder-lock", [
	["rect", {
		width: "8",
		height: "5",
		x: "14",
		y: "17",
		rx: "1",
		key: "19aais"
	}],
	["path", {
		d: "M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v2.5",
		key: "1w6v7t"
	}],
	["path", {
		d: "M20 17v-2a2 2 0 1 0-4 0v2",
		key: "pwaxnr"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Heart = createLucideIcon("heart", [["path", {
	d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
	key: "mvr1a0"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ListPlus = createLucideIcon("list-plus", [
	["path", {
		d: "M16 5H3",
		key: "m91uny"
	}],
	["path", {
		d: "M11 12H3",
		key: "51ecnj"
	}],
	["path", {
		d: "M16 19H3",
		key: "zzsher"
	}],
	["path", {
		d: "M18 9v6",
		key: "1twb98"
	}],
	["path", {
		d: "M21 12h-6",
		key: "bt1uis"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Plus = createLucideIcon("plus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "M12 5v14",
	key: "s699le"
}]]);
// src/pages/PlayPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var PlayPage = ({ tasks, library, playlists, onPauseTask, onResumeTask, onCancelTask, onRemoveTask, onPrioritizeTask, onPlayItem, onToggleFavorite, onExportItem, onDeleteToTrash, onHideInVault, onCreatePlaylist, onDeletePlaylist, onDownloadAgain }) => {
	const [queueFilter, setQueueFilter] = (0, import_react.useState)("all");
	const [libraryTab, setLibraryTab] = (0, import_react.useState)("all");
	const [sortMode, setSortMode] = (0, import_react.useState)("date");
	const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [menuItemId, setMenuItemId] = (0, import_react.useState)(null);
	const [playlistModalItem, setPlaylistModalItem] = (0, import_react.useState)(null);
	const [newPlaylistName, setNewPlaylistName] = (0, import_react.useState)("");
	const [selectedPlaylistId, setSelectedPlaylistId] = (0, import_react.useState)(null);
	const visibleTasks = (0, import_react.useMemo)(() => {
		const unfinished = tasks.filter((t) => t.status !== "completed" && t.status !== "canceled");
		if (queueFilter === "active") return unfinished.filter((t) => t.status === "downloading" || t.status === "queued");
		if (queueFilter === "paused") return unfinished.filter((t) => t.status === "paused");
		if (queueFilter === "failed") return unfinished.filter((t) => t.status === "failed");
		return unfinished;
	}, [queueFilter, tasks]);
	const filteredLibrary = (0, import_react.useMemo)(() => {
		let items = [...library];
		if (libraryTab === "video") items = items.filter((i) => i.kind === "video");
		if (libraryTab === "audio") items = items.filter((i) => i.kind === "audio");
		if (libraryTab === "favorites") items = items.filter((i) => i.isFavorite);
		if (libraryTab === "recent") items = items.filter((i) => i.lastPlayedAt).sort((a, b) => (b.lastPlayedAt || 0) - (a.lastPlayedAt || 0));
		if (libraryTab === "playlists" && selectedPlaylistId) {
			const pl = playlists.find((p) => p.id === selectedPlaylistId);
			if (pl) items = items.filter((i) => pl.itemIds.includes(i.id));
		}
		if (searchQuery.trim()) {
			const q = searchQuery.toLowerCase();
			items = items.filter((i) => i.title.toLowerCase().includes(q) || i.platformName.toLowerCase().includes(q) || i.format.toLowerCase().includes(q));
		}
		if (libraryTab !== "recent") items.sort((a, b) => {
			if (sortMode === "name") return a.title.localeCompare(b.title);
			if (sortMode === "size") return b.sizeBytes - a.sizeBytes;
			return b.createdAt - a.createdAt;
		});
		return items;
	}, [
		library,
		libraryTab,
		playlists,
		searchQuery,
		selectedPlaylistId,
		sortMode
	]);
	const handleShareItem = async (item) => {
		setMenuItemId(null);
		if (navigator.share) try {
			if (item.blob) {
				const file = new File([item.blob], `${item.title}.${item.format.toLowerCase()}`, { type: item.mimeType });
				if (navigator.canShare?.({ files: [file] })) {
					await navigator.share({
						title: item.title,
						files: [file]
					});
					return;
				}
			}
			await navigator.share({
				title: item.title,
				url: item.sourceUrl
			});
		} catch {}
		else onExportItem(item);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 py-5 space-y-6 max-w-4xl mx-auto w-full",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "text-lg font-bold font-display",
						children: [
							"Downloading (",
							visibleTasks.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-1 bg-stone-200/70 dark:bg-[#181818] p-1 rounded-xl",
						children: [
							"all",
							"active",
							"paused",
							"failed"
						].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setQueueFilter(f),
							className: `px-2.5 py-1 rounded-lg text-[11px] font-medium capitalize transition ${queueFilter === f ? "bg-white dark:bg-[#292929] text-stone-900 dark:text-white" : "text-stone-500 dark:text-[#999999]"}`,
							children: f
						}, f))
					})]
				}), visibleTasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4 text-xs text-stone-500 dark:text-[#999999]",
					children: "No active downloads in queue. Paste a link in Download to start."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2.5",
					children: visibleTasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-3 flex items-center gap-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-24 aspect-video rounded-xl overflow-hidden bg-stone-200 dark:bg-[#121212] shrink-0 flex items-center justify-center border border-stone-200 dark:border-[#292929]",
								children: task.thumbnailUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: task.thumbnailUrl,
									alt: task.title,
									referrerPolicy: "no-referrer",
									className: "w-full h-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformIcon, {
									platform: task.platform,
									className: "w-7 h-7"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0 space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-medium truncate",
										children: [
											task.title,
											" (",
											task.quality,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-full h-1.5 rounded-full bg-stone-200 dark:bg-[#292929] overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `h-full transition-all ${task.status === "failed" ? "bg-red-500" : "bg-[#FFD21F]"}`,
											style: { width: `${Math.min(100, task.progress)}%` }
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-xs text-stone-500 dark:text-[#999999] font-mono-nums",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: task.status === "downloading" ? `${formatSpeed(task.speedBytesPerSec)} · ETA ${formatEta(task.etaSeconds)}` : task.status === "failed" ? task.errorMessage || "Failed" : task.status === "paused" ? "Paused" : "Queued"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "shrink-0",
											children: [task.progress.toFixed(1), "%"]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 shrink-0",
								children: [
									(task.status === "downloading" || task.status === "queued") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [task.status === "queued" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => onPrioritizeTask(task.id),
										className: "min-h-[40px] min-w-[36px] flex items-center justify-center rounded-xl text-stone-500 hover:text-[#FFD21F]",
										"aria-label": "Prioritize download",
										title: "Prioritize",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "w-4 h-4" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => onPauseTask(task.id),
										className: "min-h-[40px] min-w-[36px] flex items-center justify-center rounded-xl text-stone-600 dark:text-white hover:bg-stone-100 dark:hover:bg-[#292929]",
										"aria-label": "Pause download",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-4 h-4" })
									})] }),
									(task.status === "paused" || task.status === "failed") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => onResumeTask(task.id),
										className: "min-h-[40px] min-w-[36px] flex items-center justify-center rounded-xl text-[#FFD21F] hover:bg-[#292929]",
										"aria-label": "Resume or retry download",
										children: task.status === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-current" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => task.status === "failed" ? onRemoveTask(task.id) : onCancelTask(task.id),
										className: "min-h-[40px] min-w-[36px] flex items-center justify-center rounded-xl text-stone-400 hover:text-red-400",
										"aria-label": "Cancel download",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
									})
								]
							})
						]
					}, task.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold font-display",
							children: "Downloaded"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: sortMode,
								onChange: (e) => setSortMode(e.target.value),
								"aria-label": "Sort downloaded media",
								className: "min-h-[38px] rounded-xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] px-2.5 text-xs text-stone-700 dark:text-[#CCCCCC]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "date",
										children: "Sort: Date"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "name",
										children: "Sort: Name"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "size",
										children: "Sort: Size"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setSearchOpen((s) => !s),
								className: "min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-stone-600 dark:text-white hover:bg-stone-200/60 dark:hover:bg-[#191919]",
								"aria-label": "Search downloaded files",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-5 h-5" })
							})]
						})]
					}),
					searchOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: searchQuery,
						onChange: (e) => setSearchQuery(e.target.value),
						placeholder: "Search library by title, format, or platform...",
						className: "w-full min-h-[42px] rounded-xl bg-white dark:bg-[#191919] border border-stone-300 dark:border-[#292929] px-4 text-sm focus:outline-none focus:border-[#FFD21F]"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-1.5 overflow-x-auto pb-1",
						children: [
							["all", "All Videos & Audio"],
							["video", "Videos"],
							["audio", "Music"],
							["recent", "Recently Played"],
							["favorites", "Favorites"],
							["playlists", "Playlists"]
						].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setLibraryTab(id);
								if (id !== "playlists") setSelectedPlaylistId(null);
							},
							className: `min-h-[36px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition ${libraryTab === id ? "bg-[#FFD21F] text-[#121212] font-semibold" : "bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] text-stone-600 dark:text-[#999999]"}`,
							children: label
						}, id))
					}),
					libraryTab === "playlists" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-3.5 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold",
								children: "Your Playlists"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: newPlaylistName,
									onChange: (e) => setNewPlaylistName(e.target.value),
									placeholder: "New playlist name",
									className: "rounded-lg bg-stone-100 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] px-2.5 py-1.5 text-xs w-36"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										if (!newPlaylistName.trim()) return;
										onCreatePlaylist(newPlaylistName, []);
										setNewPlaylistName("");
									},
									className: "px-3 py-1.5 rounded-lg bg-[#FFD21F] text-[#121212] text-xs font-bold inline-flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), "Create"]
								})]
							})]
						}), playlists.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-stone-500 dark:text-[#999999]",
							children: "No playlists yet. Create one above and add tracks via the ⋮ menu."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: playlists.map((pl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs ${selectedPlaylistId === pl.id ? "border-[#FFD21F] bg-[#FFD21F]/10" : "border-stone-200 dark:border-[#292929]"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setSelectedPlaylistId(selectedPlaylistId === pl.id ? null : pl.id),
									className: "font-medium",
									children: [
										pl.name,
										" (",
										pl.itemIds.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => void onDeletePlaylist(pl.id),
									className: "text-stone-400 hover:text-red-400",
									"aria-label": `Delete playlist ${pl.name}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
								})]
							}, pl.id))
						})]
					}),
					filteredLibrary.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-8 text-center space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold",
							children: "No downloaded media yet"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-stone-500 dark:text-[#999999]",
							children: "Downloaded videos and MP3s stay saved locally for offline HTML5 playback."
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: filteredLibrary.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center gap-3.5 rounded-2xl bg-white dark:bg-[#191919]/60 border border-transparent hover:border-stone-200 dark:hover:border-[#292929] p-2 transition",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => onPlayItem(item, filteredLibrary),
									className: "relative w-32 sm:w-36 aspect-video rounded-xl overflow-hidden bg-stone-200 dark:bg-[#191919] border border-stone-200 dark:border-[#292929] shrink-0 flex items-center justify-center group",
									children: [item.thumbnailUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: item.thumbnailUrl,
										alt: item.title,
										referrerPolicy: "no-referrer",
										className: "w-full h-full object-cover"
									}) : item.kind === "audio" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music, { className: "w-8 h-8 text-[#FFD21F]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-8 h-8 text-[#FFD21F]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 flex items-center justify-center transition",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-7 h-7 text-white fill-white" })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => onPlayItem(item, filteredLibrary),
									className: "flex-1 min-w-0 text-left space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-medium leading-snug line-clamp-2 text-stone-900 dark:text-white",
										children: [
											item.title,
											" (",
											item.quality,
											")"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs text-stone-500 dark:text-[#999999] font-mono-nums",
										children: [
											item.kind === "audio" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music, { className: "w-3.5 h-3.5 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-3.5 h-3.5 shrink-0" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatDuration(item.durationSec) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												children: "|"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatBytes(item.sizeBytes) })
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => onToggleFavorite(item.id),
										className: `min-h-[44px] min-w-[38px] flex items-center justify-center rounded-xl ${item.isFavorite ? "text-[#FFD21F]" : "text-stone-400 dark:text-[#666]"}`,
										"aria-label": "Toggle favorite",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `w-4 h-4 ${item.isFavorite ? "fill-current" : ""}` })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setMenuItemId(menuItemId === item.id ? null : item.id),
										className: "min-h-[44px] min-w-[40px] flex items-center justify-center rounded-xl text-stone-500 dark:text-[#999999] hover:text-stone-900 dark:hover:text-white",
										"aria-label": "Media options",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EllipsisVertical, { className: "w-5 h-5" })
									})]
								}),
								menuItemId === item.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute right-3 top-14 z-30 w-48 rounded-2xl bg-white dark:bg-[#181818] border border-stone-200 dark:border-[#292929] shadow-2xl py-1.5 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => {
												setMenuItemId(null);
												onPlayItem(item, filteredLibrary);
											},
											className: "w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-stone-100 dark:hover:bg-[#292929]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5 text-[#FFD21F]" }), "Play Media"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => {
												setMenuItemId(null);
												onExportItem(item);
											},
											className: "w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-stone-100 dark:hover:bg-[#292929]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Save File to Device"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => void handleShareItem(item),
											className: "w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-stone-100 dark:hover:bg-[#292929]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5" }), "Share File"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => {
												setMenuItemId(null);
												setPlaylistModalItem(item);
											},
											className: "w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-stone-100 dark:hover:bg-[#292929]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListPlus, { className: "w-3.5 h-3.5" }), "Add to Playlist"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => {
												setMenuItemId(null);
												onHideInVault(item.id);
											},
											className: "w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-stone-100 dark:hover:bg-[#292929]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderLock, { className: "w-3.5 h-3.5" }), "Move to Private Vault"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => {
												setMenuItemId(null);
												onDownloadAgain(item.sourceUrl);
											},
											className: "w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-stone-100 dark:hover:bg-[#292929]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), "Download Again"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => {
												setMenuItemId(null);
												onDeleteToTrash(item.id);
											},
											className: "w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-red-500 hover:bg-red-500/10",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), "Delete to Trash"]
										})
									]
								})
							]
						}, item.id))
					})
				]
			}),
			playlistModalItem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4",
				role: "dialog",
				"aria-modal": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-2xl bg-white dark:bg-[#181818] border border-stone-200 dark:border-[#292929] p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-bold",
								children: "Add to Playlist"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setPlaylistModalItem(null),
								className: "min-h-[36px] min-w-[36px] flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2 max-h-48 overflow-y-auto",
							children: playlists.map((pl) => {
								const includes = pl.itemIds.includes(playlistModalItem.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: async () => {
										const nextIds = includes ? pl.itemIds.filter((id) => id !== playlistModalItem.id) : [...pl.itemIds, playlistModalItem.id];
										await onCreatePlaylist(pl.name, nextIds, pl.id);
										setPlaylistModalItem(null);
									},
									className: "w-full min-h-[42px] px-3.5 rounded-xl border border-stone-200 dark:border-[#292929] flex items-center justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: pl.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#FFD21F] font-semibold",
										children: includes ? "Added" : "Add"
									})]
								}, pl.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 pt-2 border-t border-stone-200 dark:border-[#292929]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: newPlaylistName,
								onChange: (e) => setNewPlaylistName(e.target.value),
								placeholder: "Or new playlist name...",
								className: "flex-1 rounded-xl bg-stone-100 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] px-3 py-2 text-xs"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: async () => {
									if (!newPlaylistName.trim()) return;
									await onCreatePlaylist(newPlaylistName, [playlistModalItem.id]);
									setNewPlaylistName("");
									setPlaylistModalItem(null);
								},
								className: "px-4 py-2 rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold",
								children: "Save"
							})]
						})
					]
				})
			})
		]
	});
};
export { PlayPage };
