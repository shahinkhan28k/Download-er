const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/PlayPage-zvND94Di.js","assets/rolldown-runtime-C78Zp_UF.js","assets/vendor-0Mo1qEAF.js","assets/rotate-ccw-BCc8NF_e.js","assets/SettingsPage-DZE6n5tQ.js","assets/ShareTargetPage-Cqk7ahDL.js","assets/AdminPage-DH_wrmNa.js"])))=>i.map(i=>d[i]);
import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { a as Routes, c as require_jsx_runtime, i as Route, l as require_client, n as NavLink, o as useNavigate, r as Navigate, s as useSearchParams, t as BrowserRouter, u as require_react } from "./vendor-0Mo1qEAF.js";
import { _ as signInWithPopup, a as onSnapshot, c as writeBatch, d as getFirestore, f as serverTimestamp, g as onAuthStateChanged, h as getAuth, i as getDocs, l as collection, m as deleteUser, n as getDoc, o as setDoc, p as GoogleAuthProvider, r as getDocFromServer, s as updateDoc, t as deleteDoc, u as doc, v as signOut, y as initializeApp } from "./firebase-CuwokILw.js";
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* The context that `useQueryClient` reads from. `QueryClientProvider` is the normal way to set it.
*/
var QueryClientContext = import_react.createContext(void 0);
/**
* Use the `QueryClientProvider` component to connect and provide a `QueryClient` to your application. Also
* calls `client.mount()`/`client.unmount()` as this component mounts/unmounts, which subscribes the client to
* focus/online events (resuming any paused mutations and refetching as needed when the app regains focus or
* comes back online).
* @param props - The `client` to provide, and the `children` that get access to it.
* @returns The provided `children`, wrapped so they can read the `QueryClient` via `useQueryClient`.
* @example
* ```tsx
* import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
*
* const queryClient = new QueryClient()
*
* function App() {
*   return <QueryClientProvider client={queryClient}>...</QueryClientProvider>
* }
* ```
*/
var QueryClientProvider = ({ client, children }) => {
	import_react.useEffect(() => {
		client.mount();
		return () => {
			client.unmount();
		};
	}, [client]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientContext.Provider, {
		value: client,
		children
	});
};
// node_modules/@tanstack/query-core/build/modern/subscribable.js
/**
* The base class behind everything in Query that you can subscribe to: `QueryCache`, `MutationCache`,
* the observers, and the `FocusManager`/`OnlineManager` behind `focusManager` and `onlineManager`.
* Subclasses decide what a listener receives and when it is called.
*/
var Subscribable = class {
	constructor() {
		this.listeners = /* @__PURE__ */ new Set();
		this.subscribe = this.subscribe.bind(this);
	}
	/**
	* Registers a listener to be called on every update this object notifies about. Returns a function
	* that removes the listener again — call it to stop listening. The base class never drops a listener
	* on its own, though some subclasses clear all of theirs in `destroy()`.
	* @param listener - Called on each update, with whatever the subclass passes to its subscribers.
	* @returns A function that removes the listener.
	* @example
	* ```ts
	* const unsubscribe = subscribable.subscribe(() => {
	*   // react to the update
	* })
	*
	* unsubscribe()
	* ```
	*/
	subscribe(listener) {
		this.listeners.add(listener);
		this.onSubscribe();
		return () => {
			this.listeners.delete(listener);
			this.onUnsubscribe();
		};
	}
	/**
	* Returns `true` while at least one listener is registered, `false` once they have all unsubscribed.
	* @returns `true` if at least one listener is registered.
	*/
	hasListeners() {
		return this.listeners.size > 0;
	}
	/**
	* Called after a listener is added. Does nothing here; subclasses override it, e.g. to start
	* tracking what they observe once the first listener subscribes.
	*/
	onSubscribe() {}
	/**
	* Called after a listener is removed. Does nothing here; subclasses override it, e.g. to clean up
	* once the last listener unsubscribes.
	*/
	onUnsubscribe() {}
};
// node_modules/@tanstack/query-core/build/modern/focusManager.js
/**
* The `FocusManager` manages the focus state within TanStack Query.
*
* It can be used to change the default event listeners or to manually change the focus state.
*/
var FocusManager = class extends Subscribable {
	#focused;
	#cleanup;
	#setup;
	constructor() {
		super();
		this.#setup = (onFocus) => {
			if (typeof window !== "undefined" && window.addEventListener) {
				const listener = () => onFocus();
				window.addEventListener("visibilitychange", listener, false);
				return () => {
					window.removeEventListener("visibilitychange", listener);
				};
			}
		};
	}
	onSubscribe() {
		if (!this.#cleanup) this.setEventListener(this.#setup);
	}
	onUnsubscribe() {
		if (!this.hasListeners()) {
			this.#cleanup?.();
			this.#cleanup = void 0;
		}
	}
	/**
	* `setEventListener` can be used to set a custom event listener that will
	* be used to determine the focus state. The provided `setup` function
	* receives a `setFocused` callback: call it with a `boolean` to manually
	* set the focus state, or with no arguments to re-evaluate the current
	* focus state and notify subscribers.
	* @param setup - Receives the `setFocused` callback, registers the event listener, and may return
	* a cleanup function that is called when the listener is replaced or no longer needed.
	* @example
	* ```ts
	* import { focusManager } from '@tanstack/query-core'
	*
	* focusManager.setEventListener((handleFocus) => {
	*   const listener = () => handleFocus()
	*   // Listen to visibilitychange
	*   if (typeof window !== 'undefined' && window.addEventListener) {
	*     window.addEventListener('visibilitychange', listener, false)
	*   }
	*
	*   return () => {
	*     // Be sure to unsubscribe if a new handler is set
	*     window.removeEventListener('visibilitychange', listener)
	*   }
	* })
	* ```
	*/
	setEventListener(setup) {
		this.#setup = setup;
		this.#cleanup?.();
		this.#cleanup = setup((focused) => {
			if (typeof focused === "boolean") this.setFocused(focused);
			else this.onFocus();
		});
	}
	/**
	* `setFocused` can be used to manually set the focus state. Set `undefined`
	* to fall back to the default focus check.
	* @param focused - The focus state, or `undefined` to use the default focus check.
	* @example
	* ```ts
	* import { focusManager } from '@tanstack/query-core'
	*
	* // Set focused
	* focusManager.setFocused(true)
	*
	* // Set unfocused
	* focusManager.setFocused(false)
	*
	* // Fallback to the default focus check
	* focusManager.setFocused(undefined)
	* ```
	*/
	setFocused(focused) {
		if (this.#focused !== focused) {
			this.#focused = focused;
			this.onFocus();
		}
	}
	/**
	* `onFocus` notifies all subscribed listeners with the current focus state.
	*/
	onFocus() {
		const isFocused = this.isFocused();
		this.listeners.forEach((listener) => {
			listener(isFocused);
		});
	}
	/**
	* `isFocused` can be used to get the current focus state.
	* @returns The focus state set with `setFocused`, or otherwise whether the document is visible.
	*/
	isFocused() {
		if (typeof this.#focused === "boolean") return this.#focused;
		return globalThis.document?.visibilityState !== "hidden";
	}
};
/**
* Singleton instance of {@link FocusManager}, used to manage and observe the focus state within TanStack Query.
*/
var focusManager = new FocusManager();
// node_modules/@tanstack/query-core/build/modern/timeoutManager.js
var defaultTimeoutProvider = {
	setTimeout: (callback, delay) => setTimeout(callback, delay),
	clearTimeout: (timeoutId) => clearTimeout(timeoutId),
	setInterval: (callback, delay) => setInterval(callback, delay),
	clearInterval: (intervalId) => clearInterval(intervalId)
};
/**
* Allows customization of how timeouts are created.
*
* `@tanstack/query-core` makes liberal use of timeouts to implement `staleTime`
* and `gcTime`. The default TimeoutManager provider uses the platform's global
* `setTimeout` implementation, which is known to have scalability issues with
* thousands of timeouts on the event loop.
*
* If you hit this limitation, consider providing a custom TimeoutProvider that
* coalesces timeouts.
*/
var TimeoutManager = class {
	#provider = defaultTimeoutProvider;
	#providerCalled = false;
	/**
	* `setTimeoutProvider` can be used to set a custom implementation of the
	* `setTimeout`, `clearTimeout`, `setInterval`, `clearInterval` functions,
	* called a `TimeoutProvider`.
	*
	* This may be useful if you notice event loop performance issues with
	* thousands of queries. A custom TimeoutProvider could also support timer
	* delays longer than the global `setTimeout` maximum delay value of about
	* 24 days.
	*
	* It is important to call `setTimeoutProvider` before creating a
	* QueryClient or queries, so that the same provider is used consistently
	* for all timers in the application, since different TimeoutProviders
	* cannot cancel each others' timers.
	* @param provider - The `TimeoutProvider` to use for all timers from now on.
	* @example
	* ```ts
	* import { timeoutManager, QueryClient } from '@tanstack/query-core'
	* import { CustomTimeoutProvider } from './CustomTimeoutProvider'
	*
	* timeoutManager.setTimeoutProvider(new CustomTimeoutProvider())
	*
	* export const queryClient = new QueryClient()
	* ```
	*/
	setTimeoutProvider(provider) {
		this.#provider = provider;
	}
	/**
	* `setTimeout` schedules a callback to run after approximately `delay`
	* milliseconds, like the global `setTimeout` function. The callback can be
	* canceled with `clearTimeout`.
	*
	* It returns a timer ID, which may be a number or an object that can be
	* coerced to a number via `Symbol.toPrimitive`.
	* @param callback - The function to call when the timeout elapses.
	* @param delay - The time to wait before calling `callback`, in milliseconds.
	* @returns The timer ID, to pass to {@link TimeoutManager#clearTimeout}.
	* @example
	* ```ts
	* import { timeoutManager } from '@tanstack/query-core'
	*
	* const timeoutId = timeoutManager.setTimeout(
	*   () => console.log('ran at:', new Date()),
	*   1000,
	* )
	*
	* const timeoutIdNumber: number = Number(timeoutId)
	* ```
	*/
	setTimeout(callback, delay) {
		return this.#provider.setTimeout(callback, delay);
	}
	/**
	* `clearTimeout` cancels a timeout callback scheduled with `setTimeout`,
	* like the global `clearTimeout` function. It should be called with a
	* timer ID returned by `setTimeout`.
	* @param timeoutId - The timer ID returned by `setTimeout`, or `undefined`.
	* @example
	* ```ts
	* import { timeoutManager } from '@tanstack/query-core'
	*
	* const timeoutId = timeoutManager.setTimeout(
	*   () => console.log('ran at:', new Date()),
	*   1000,
	* )
	*
	* timeoutManager.clearTimeout(timeoutId)
	* ```
	*/
	clearTimeout(timeoutId) {
		this.#provider.clearTimeout(timeoutId);
	}
	/**
	* `setInterval` schedules a callback to be called approximately every
	* `delay` milliseconds, like the global `setInterval` function.
	*
	* Like `setTimeout`, it returns a timer ID, which may be a number or an
	* object that can be coerced to a number via `Symbol.toPrimitive`.
	* @param callback - The function to call on every interval.
	* @param delay - The time between calls, in milliseconds.
	* @returns The timer ID, to pass to {@link TimeoutManager#clearInterval}.
	* @example
	* ```ts
	* import { timeoutManager } from '@tanstack/query-core'
	*
	* const intervalId = timeoutManager.setInterval(
	*   () => console.log('ran at:', new Date()),
	*   1000,
	* )
	* ```
	*/
	setInterval(callback, delay) {
		return this.#provider.setInterval(callback, delay);
	}
	/**
	* `clearInterval` can be used to cancel an interval, like the global
	* `clearInterval` function. It should be called with an interval ID
	* returned by `setInterval`.
	* @param intervalId - The timer ID returned by `setInterval`, or `undefined`.
	* @example
	* ```ts
	* import { timeoutManager } from '@tanstack/query-core'
	*
	* const intervalId = timeoutManager.setInterval(
	*   () => console.log('ran at:', new Date()),
	*   1000,
	* )
	*
	* timeoutManager.clearInterval(intervalId)
	* ```
	*/
	clearInterval(intervalId) {
		this.#provider.clearInterval(intervalId);
	}
};
/**
* Singleton instance of {@link TimeoutManager}, used throughout TanStack Query to schedule and cancel timers.
*/
var timeoutManager = new TimeoutManager();
/**
* In many cases code wants to delay to the next event loop tick; this is not
* mediated by {@link timeoutManager}.
*
* This function is provided to make auditing the `tanstack/query-core` for
* incorrect use of system `setTimeout` easier.
* @param callback - The function to call on the next event loop tick.
*/
function systemSetTimeoutZero(callback) {
	setTimeout(callback, 0);
}
// node_modules/@tanstack/query-core/build/modern/utils.js
/**
* @deprecated use `environmentManager.isServer()` instead.
*/
var isServer$1 = typeof window === "undefined" || "Deno" in globalThis;
function noop() {}
/**
* Resolves an {@link Updater}: calls it with `input` if it is a function, otherwise returns it as
* is.
* @param updater - The new value, or a function that receives `input` and returns the new value.
* @param input - The current value, passed to `updater` if it is a function.
* @returns The new value.
*/
function functionalUpdate(updater, input) {
	return typeof updater === "function" ? updater(input) : updater;
}
/**
* Checks whether a value can be used as a timeout: a non-negative, finite number.
* @param value - The value to check.
* @returns `true` if `value` is a number that is `>= 0` and not `Infinity`.
*/
function isValidTimeout(value) {
	return typeof value === "number" && value >= 0 && value !== 1e400;
}
/**
* Calculates how long until data updated at `updatedAt` becomes stale.
* @param updatedAt - The timestamp, in milliseconds, at which the data was last updated.
* @param staleTime - The time, in milliseconds, after which data is considered stale. Defaults to
* `0`.
* @returns The remaining time in milliseconds, or `0` if the data is already stale.
*/
function timeUntilStale(updatedAt, staleTime) {
	return Math.max(updatedAt + (staleTime || 0) - Date.now(), 0);
}
/**
* Resolves an option that can be given either as a value or as a function of the query, such as
* `staleTime`.
* @param value - The option value, or a function that receives `query` and returns the value.
* @param query - The query passed to `value` if it is a function.
* @returns The resolved value, or `undefined` if `value` is `undefined`.
*/
function resolveQueryValue(value, query) {
	return typeof value === "function" ? value(query) : value;
}
/**
* Checks whether a query matches the given {@link QueryFilters}.
* Every filter that is specified must match; filters that are left unspecified are ignored.
* @param filters - The filters to check the query against.
* @param query - The query to check.
* @returns `true` if the query matches every specified filter.
* @example
* ```ts
* const queryCache = queryClient.getQueryCache()
*
* const matchingQueries = queryCache
*   .getAll()
*   .filter((query) => matchQuery({ queryKey: ['posts'] }, query))
* ```
*/
function matchQuery(filters, query) {
	const { type = "all", exact, fetchStatus, predicate, queryKey, stale } = filters;
	if (queryKey) {
		if (exact) {
			if (query.queryHash !== hashQueryKeyByOptions(queryKey, query.options)) return false;
		} else if (!partialMatchKey(query.queryKey, queryKey)) return false;
	}
	if (type !== "all") {
		const isActive = query.isActive();
		if (type === "active" && !isActive) return false;
		if (type === "inactive" && isActive) return false;
	}
	if (typeof stale === "boolean" && query.isStale() !== stale) return false;
	if (fetchStatus && fetchStatus !== query.state.fetchStatus) return false;
	if (predicate && !predicate(query)) return false;
	return true;
}
/**
* Checks whether a mutation matches the given {@link MutationFilters}.
* Every filter that is specified must match; filters that are left unspecified are ignored.
* If a `mutationKey` filter is provided but the mutation has no `mutationKey` of its own, it does not match.
* @param filters - The filters to check the mutation against.
* @param mutation - The mutation to check.
* @returns `true` if the mutation matches every specified filter.
* @example
* ```ts
* const mutationCache = queryClient.getMutationCache()
*
* const matchingMutations = mutationCache
*   .getAll()
*   .filter((mutation) => matchMutation({ mutationKey: ['addPost'] }, mutation))
* ```
*/
function matchMutation(filters, mutation) {
	const { exact, status, predicate, mutationKey } = filters;
	if (mutationKey) {
		if (!mutation.options.mutationKey) return false;
		if (exact) {
			if (hashKey(mutation.options.mutationKey) !== hashKey(mutationKey)) return false;
		} else if (!partialMatchKey(mutation.options.mutationKey, mutationKey)) return false;
	}
	if (status && mutation.state.status !== status) return false;
	if (predicate && !predicate(mutation)) return false;
	return true;
}
/**
* Hashes a query key with the query's `queryKeyHashFn` option, falling back to {@link hashKey}.
* @param queryKey - The query key to hash.
* @param options - The query options that may provide a custom `queryKeyHashFn`.
* @returns The query hash, a string that identifies the query in the cache.
*/
function hashQueryKeyByOptions(queryKey, options) {
	return (options?.queryKeyHashFn || hashKey)(queryKey);
}
/**
* Default query & mutation keys hash function.
* Hashes the value into a stable hash.
* @param queryKey - The query or mutation key to hash.
* @returns The stable hash of the key, as a JSON string.
* @example
* ```ts
* // Object keys are sorted, so key order doesn't affect the hash:
* hashKey(['todos', { page: 1, filter: 'done' }]) // === '["todos",{"filter":"done","page":1}]'
* ```
*/
function hashKey(queryKey) {
	return JSON.stringify(queryKey, (_, val) => isPlainObject(val) ? Object.keys(val).sort().reduce((result, key) => {
		result[key] = val[key];
		return result;
	}, {}) : val);
}
function partialMatchKey(a, b) {
	if (a === b) return true;
	if (typeof a !== typeof b) return false;
	if (a && b && typeof a === "object" && typeof b === "object") {
		if (Array.isArray(a) !== Array.isArray(b)) return false;
		if (Array.isArray(a) && Array.isArray(b)) {
			if (b.length > a.length) return false;
			for (let i = 0; i < b.length; i++) if (!partialMatchKey(a[i], b[i])) return false;
			return true;
		}
		const bKeys = Object.keys(b);
		for (const key of bKeys) if (!partialMatchKey(a[key], b[key])) return false;
		return true;
	}
	return false;
}
var hasOwn = Object.prototype.hasOwnProperty;
function replaceEqualDeep(a, b, depth = 0) {
	if (a === b) return a;
	if (depth > 500) return b;
	const array = isPlainArray(a) && isPlainArray(b);
	if (!array && !(isPlainObject(a) && isPlainObject(b))) return b;
	const aSize = (array ? a : Object.keys(a)).length;
	const bItems = array ? b : Object.keys(b);
	const bSize = bItems.length;
	const copy = array ? new Array(bSize) : {};
	let equalItems = 0;
	for (let i = 0; i < bSize; i++) {
		const key = array ? i : bItems[i];
		const aItem = a[key];
		const bItem = b[key];
		if (aItem === bItem) {
			copy[key] = aItem;
			if (array ? i < aSize : hasOwn.call(a, key)) equalItems++;
			continue;
		}
		if (aItem === null || bItem === null || typeof aItem !== "object" || typeof bItem !== "object") {
			copy[key] = bItem;
			continue;
		}
		const v = replaceEqualDeep(aItem, bItem, depth + 1);
		copy[key] = v;
		if (v === aItem) equalItems++;
	}
	return aSize === bSize && equalItems === aSize ? a : copy;
}
/**
* Checks whether a value is an array with no holes and no extra properties.
* @param value - The value to check.
* @returns `true` if `value` is an array whose number of own keys equals its `length`.
*/
function isPlainArray(value) {
	return Array.isArray(value) && value.length === Object.keys(value).length;
}
/**
* Checks whether a value is a plain object, e.g. created with an object literal or
* `Object.create(null)`.
* @param o - The value to check.
* @returns `true` if `o` is a plain object.
*/
function isPlainObject(o) {
	if (!hasObjectPrototype(o)) return false;
	const objectPrototype = Object.getPrototypeOf(o);
	const ctor = objectPrototype?.constructor;
	if (ctor === void 0) return true;
	if (typeof ctor !== "function") return false;
	const prot = ctor.prototype;
	if (!hasObjectPrototype(prot)) return false;
	if (!prot.hasOwnProperty("isPrototypeOf")) return false;
	if (objectPrototype !== Object.prototype) return false;
	return true;
}
/**
* Checks whether a value's `Object.prototype.toString` tag is `[object Object]`.
* @param o - The value to check.
* @returns `true` if the tag is `[object Object]`.
*/
function hasObjectPrototype(o) {
	return Object.prototype.toString.call(o) === "[object Object]";
}
/**
* Waits for the given time, using the configured {@link timeoutManager}.
* @param timeout - The time to wait, in milliseconds.
* @returns A promise that resolves after `timeout` milliseconds.
*/
function sleep(timeout) {
	return new Promise((resolve) => {
		timeoutManager.setTimeout(resolve, timeout);
	});
}
/**
* Applies a query's `structuralSharing` option when writing new data.
* @param prevData - The previously cached data.
* @param data - The new data.
* @param options - The query options, whose `structuralSharing` decides how the data is merged.
* @returns The result of a custom `structuralSharing` function, `data` with its unchanged parts
* replaced by those of `prevData` by default, or `data` as is if `structuralSharing` is `false`.
* @throws {Error} The error from the default structural sharing, e.g. when the data is not JSON serializable.
* Outside production, it is also logged to the console.
*/
function replaceData(prevData, data, options) {
	if (typeof options.structuralSharing === "function") return options.structuralSharing(prevData, data);
	else if (options.structuralSharing !== false) return replaceEqualDeep(prevData, data);
	return data;
}
/**
* Adds an item to one end of a new array. If the result exceeds `max`, removes
* excess items from the opposite end.
* @param items - The current items.
* @param item - The value to add.
* @param max - The maximum number of items to keep. Omit it or use `0` for no limit.
* @param prepend - Pass `true` to add at the start. The default is to add at the end.
* @returns A new array with `item` added.
*/
function addToArray(items, item, max, prepend) {
	const newItems = prepend ? [item, ...items] : [...items, item];
	if (max && newItems.length > max) return prepend ? newItems.slice(0, max) : newItems.slice(-max);
	return newItems;
}
/**
* Sentinel value that can be passed as a query's `queryFn` to conditionally disable the query (equivalent
* to `enabled: false`) while preserving full type inference for the query's data. Unlike `enabled: false`,
* a query disabled via `skipToken` cannot be triggered with `refetch`.
* @example
* ```ts
* new QueryObserver(queryClient, {
*   queryKey: ['post', postId],
*   queryFn: postId != null ? () => fetchPost(postId) : skipToken,
* })
* ```
*/
var skipToken = Symbol();
/**
* Returns the function to call for a fetch. If there is no `queryFn` but the fetch was started from
* an `initialPromise`, that promise is returned instead. If there is no usable `queryFn` (missing or
* {@link skipToken}), the returned function rejects with a `Missing queryFn` error.
* @param options - The query options with the `queryFn`, and the `queryHash` used in error messages.
* @param fetchOptions - The fetch options, which may carry an `initialPromise`.
* @returns The function to call for the fetch.
*/
function ensureQueryFn(options, fetchOptions) {
	if (!options.queryFn && fetchOptions?.initialPromise) return () => fetchOptions.initialPromise;
	if (!options.queryFn || options.queryFn === skipToken) return () => Promise.reject(/* @__PURE__ */ new Error(`Missing queryFn: '${options.queryHash}'`));
	return options.queryFn;
}
var fetchSignal = Symbol();
/**
* Adds a lazy `signal` getter to an object, such as a query function context. The first time
* `signal` is read, `onCancelled` is registered for the signal's `abort` event (or called right
* away if it is already aborted), so cancellation is only tracked when the signal is actually used.
* @param object - The object to add the `signal` property to.
* @param getSignal - Returns the `AbortSignal`. Called once, when `signal` is first read.
* @param onCancelled - Called when the signal is aborted, if `signal` was read.
* @param internalSignal - The fetch signal to forward without consuming the getter.
* @returns The same object, with the `signal` property added.
*/
function addConsumeAwareSignal(object, getSignal, onCancelled, internalSignal) {
	let consumed = false;
	let signal;
	Object.defineProperties(object, {
		[fetchSignal]: { value: internalSignal },
		signal: {
			enumerable: true,
			get: () => {
				signal ??= getSignal();
				if (consumed) return signal;
				consumed = true;
				if (signal.aborted) onCancelled();
				else signal.addEventListener("abort", onCancelled, { once: true });
				return signal;
			}
		}
	});
	return object;
}
// node_modules/@tanstack/query-core/build/modern/environmentManager.js
var isServerFn = () => isServer$1;
/**
* Returns whether the current runtime should be treated as a server environment.
* @returns `true` if the runtime is treated as a server.
*/
var isServer = () => isServerFn();
// node_modules/@tanstack/query-core/build/modern/infiniteQueryBehavior.js
/**
* Creates the behavior that fetches the pages of an infinite query: the next or previous page for
* `fetchNextPage`/`fetchPreviousPage`, or all pages again from the start on a refetch.
* @param pages - The number of pages to fetch from the start when all pages are fetched again,
* e.g. from the `pages` option of `queryClient.infiniteQuery`. Defaults to the number of cached
* pages.
* @returns The query behavior to set on an infinite query.
*/
function infiniteQueryBehavior(pages) {
	return { onFetch: (context, query) => {
		const options = context.options;
		const direction = context.fetchOptions?.meta?.fetchMore?.direction;
		const oldPages = context.state.data?.pages || [];
		const oldPageParams = context.state.data?.pageParams || [];
		let result = {
			pages: [],
			pageParams: []
		};
		let currentPage = 0;
		const fetchFn = async () => {
			let cancelled = false;
			const signalContext = context;
			const addSignalProperty = (object) => {
				addConsumeAwareSignal(object, () => context.signal, () => cancelled = true, signalContext[fetchSignal]);
			};
			const queryFn = ensureQueryFn(context.options, context.fetchOptions);
			const fetchPage = async (data, param, previous) => {
				if (cancelled) return Promise.reject(context.signal.reason);
				if (param == null && data.pages.length) return Promise.resolve(data);
				const createQueryFnContext = () => {
					const queryFnContext = {
						client: context.client,
						queryKey: context.queryKey,
						pageParam: param,
						direction: previous ? "backward" : "forward",
						meta: context.options.meta
					};
					addSignalProperty(queryFnContext);
					return queryFnContext;
				};
				const queryFnContext = createQueryFnContext();
				const page = await queryFn(queryFnContext);
				const { maxPages } = context.options;
				return {
					pages: addToArray(data.pages, page, maxPages, previous),
					pageParams: addToArray(data.pageParams, param, maxPages, previous)
				};
			};
			if (direction && oldPages.length) {
				const previous = direction === "backward";
				const pageParamFn = previous ? getPreviousPageParam : getNextPageParam;
				const oldData = {
					pages: oldPages,
					pageParams: oldPageParams
				};
				result = await fetchPage(oldData, pageParamFn(options, oldData), previous);
			} else {
				const remainingPages = pages ?? oldPages.length;
				do {
					const param = currentPage === 0 ? oldPageParams[0] === void 0 ? options.initialPageParam : oldPageParams[0] : getNextPageParam(options, result);
					if (currentPage > 0 && param == null) break;
					result = await fetchPage(result, param);
					currentPage++;
				} while (currentPage < remainingPages);
			}
			return result;
		};
		if (context.options.persister) context.fetchFn = () => {
			return context.options.persister?.(fetchFn, {
				client: context.client,
				queryKey: context.queryKey,
				meta: context.options.meta,
				signal: context.signal
			}, query);
		};
		else context.fetchFn = fetchFn;
	} };
}
/**
* Computes the page param of the page after the last one, with the `getNextPageParam` option.
* @param options - The infinite query options.
* @param data - The current pages and page params.
* @returns The next page param, or `undefined` if there are no pages yet.
*/
function getNextPageParam(options, { pages, pageParams }) {
	const lastIndex = pages.length - 1;
	return pages.length > 0 ? options.getNextPageParam(pages[lastIndex], pages, pageParams[lastIndex], pageParams) : void 0;
}
/**
* Computes the page param of the page before the first one, with the `getPreviousPageParam`
* option.
* @param options - The infinite query options.
* @param data - The current pages and page params.
* @returns The previous page param, or `undefined` if there are no pages yet or no
* `getPreviousPageParam` option.
*/
function getPreviousPageParam(options, { pages, pageParams }) {
	return pages.length > 0 ? options.getPreviousPageParam?.(pages[0], pages, pageParams[0], pageParams) : void 0;
}
// node_modules/@tanstack/query-core/build/modern/notifyManager.js
/**
* Default scheduling function used by the notify manager.
* Schedules the callback with the system's `setTimeout(callback, 0)`.
*/
var defaultScheduler = systemSetTimeoutZero;
/**
* Creates a notify manager, which schedules and batches notifications to subscribers. Query uses a
* single instance of it, exported as {@link notifyManager}.
* @returns A new notify manager.
*/
function createNotifyManager() {
	let queue = [];
	let transactions = 0;
	let notifyFn = (callback) => {
		callback();
	};
	let batchNotifyFn = (callback) => {
		callback();
	};
	let scheduleFn = defaultScheduler;
	const schedule = (callback) => {
		if (transactions) queue.push(callback);
		else scheduleFn(() => {
			notifyFn(callback);
		});
	};
	const flush = () => {
		const originalQueue = queue;
		queue = [];
		if (originalQueue.length) scheduleFn(() => {
			batchNotifyFn(() => {
				originalQueue.forEach((callback) => {
					notifyFn(callback);
				});
			});
		});
	};
	return {
		/**
		* Batches all updates scheduled inside the passed callback.
		* This is mainly used internally to optimize query client updating.
		* Batches can be nested; the queue is only flushed once the outermost `batch` call finishes.
		* The return value of `callback` is passed through.
		* @param callback - The function to run in the batch.
		* @returns The return value of `callback`.
		*/
		batch: (callback) => {
			let result;
			transactions++;
			try {
				result = callback();
			} finally {
				transactions--;
				if (!transactions) flush();
			}
			return result;
		},
		/**
		* All calls to the wrapped function will be batched.
		* @param callback - The function to wrap.
		* @returns A function that schedules a call to `callback` with the given arguments.
		*/
		batchCalls: (callback) => {
			return (...args) => {
				schedule(() => {
					callback(...args);
				});
			};
		},
		/**
		* Schedules a function to be run on the next batch.
		* By default, the batch is run with a `setTimeout`, but this can be configured via `setScheduler`.
		*/
		schedule,
		/**
		* Use this method to set a custom notify function.
		* This can be used to for example wrap notifications with `React.act` while running tests.
		* @param fn - Receives each notification callback and must call it.
		*/
		setNotifyFunction: (fn) => {
			notifyFn = fn;
		},
		/**
		* Use this method to set a custom function to batch notifications together into a single tick.
		* Framework adapters use this to plug in their own batching primitive, so that a single query
		* update only triggers one re-render instead of one per subscriber.
		* @param fn - Receives a function that runs a batch of notifications and must call it.
		* @example
		* ```ts
		* import { notifyManager } from '@tanstack/query-core'
		* import { batch } from 'solid-js'
		*
		* notifyManager.setBatchNotifyFunction(batch)
		* ```
		*/
		setBatchNotifyFunction: (fn) => {
			batchNotifyFn = fn;
		},
		/**
		* Configures a custom callback that schedules when the next batch runs.
		* The default behavior is `setTimeout(callback, 0)`.
		* @param fn - Receives a callback that runs the next batch, and schedules it.
		* @example
		* ```ts
		* import { notifyManager } from '@tanstack/query-core'
		*
		* // Schedule batches in the next microtask
		* notifyManager.setScheduler(queueMicrotask)
		*
		* // Schedule batches before the next frame is rendered
		* notifyManager.setScheduler(requestAnimationFrame)
		*
		* // Schedule batches some time in the future
		* notifyManager.setScheduler((cb) => setTimeout(cb, 10))
		* ```
		*/
		setScheduler: (fn) => {
			scheduleFn = fn;
		}
	};
}
/**
* Handles scheduling and batching callbacks in TanStack Query.
*/
var notifyManager = createNotifyManager();
// node_modules/@tanstack/query-core/build/modern/removable.js
/**
* The base class for cache entries that are garbage collected once nothing is using them —
* `Query` and `Mutation` both extend it. `gcTime` controls how long an unused entry is kept.
*/
var Removable = class {
	#gcTimeout;
	/**
	* Clears the pending garbage collection timeout, so the entry is no longer scheduled for removal.
	* A subclass may override this to release what it holds on to as well — `Query` also cancels any
	* in-flight fetch.
	*/
	destroy() {
		this.clearGcTimeout();
	}
	/**
	* Schedules the entry to be removed from its cache after `gcTime`, replacing any timeout scheduled
	* before. Nothing is scheduled if `gcTime` is `Infinity`.
	*/
	scheduleGc() {
		this.clearGcTimeout();
		if (isValidTimeout(this.gcTime)) this.#gcTimeout = timeoutManager.setTimeout(() => {
			this.optionalRemove();
		}, this.gcTime);
	}
	/**
	* Updates `gcTime`, keeping the longest one seen so far. Without a value, it defaults to 5 minutes
	* on the client and `Infinity` on the server.
	* @param newGcTime - The `gcTime` from the latest options, if any.
	*/
	updateGcTime(newGcTime) {
		this.gcTime = Math.max(this.gcTime || 0, newGcTime ?? (isServer() ? 1e400 : 3e5));
	}
	/**
	* Cancels the scheduled removal, if there is one.
	*/
	clearGcTimeout() {
		if (this.#gcTimeout !== void 0) {
			timeoutManager.clearTimeout(this.#gcTimeout);
			this.#gcTimeout = void 0;
		}
	}
};
// node_modules/@tanstack/query-core/build/modern/onlineManager.js
/**
* The `OnlineManager` manages the online state within TanStack Query. It can
* be used to change the default event listeners or to manually change the
* online state.
*
* By default, the `onlineManager` assumes an active network connection, and
* listens to the `online` and `offline` events on the `window` object to
* detect changes.
*/
var OnlineManager = class extends Subscribable {
	#online = true;
	#cleanup;
	#setup;
	constructor() {
		super();
		this.#setup = (onOnline) => {
			if (typeof window !== "undefined" && window.addEventListener) {
				const onlineListener = () => onOnline(true);
				const offlineListener = () => onOnline(false);
				window.addEventListener("online", onlineListener, false);
				window.addEventListener("offline", offlineListener, false);
				return () => {
					window.removeEventListener("online", onlineListener);
					window.removeEventListener("offline", offlineListener);
				};
			}
		};
	}
	onSubscribe() {
		if (!this.#cleanup) this.setEventListener(this.#setup);
	}
	onUnsubscribe() {
		if (!this.hasListeners()) {
			this.#cleanup?.();
			this.#cleanup = void 0;
		}
	}
	/**
	* `setEventListener` can be used to set a custom event listener that will
	* be used to determine the online state. The provided `setup` function
	* receives a `setOnline` callback that should be called with a `boolean`
	* whenever the online state changes.
	* @param setup - Receives the `setOnline` callback, registers the event listener, and may return
	* a cleanup function that is called when the listener is replaced or no longer needed.
	* @example
	* ```ts
	* import NetInfo from '@react-native-community/netinfo'
	* import { onlineManager } from '@tanstack/query-core'
	*
	* onlineManager.setEventListener((setOnline) => {
	*   return NetInfo.addEventListener((state) => {
	*     setOnline(!!state.isConnected)
	*   })
	* })
	* ```
	*/
	setEventListener(setup) {
		this.#setup = setup;
		this.#cleanup?.();
		this.#cleanup = setup(this.setOnline.bind(this));
	}
	/**
	* `setOnline` can be used to manually set the online state.
	* @param online - The online state.
	* @example
	* ```ts
	* import { onlineManager } from '@tanstack/query-core'
	*
	* // Set to online
	* onlineManager.setOnline(true)
	*
	* // Set to offline
	* onlineManager.setOnline(false)
	* ```
	*/
	setOnline(online) {
		if (this.#online !== online) {
			this.#online = online;
			this.listeners.forEach((listener) => {
				listener(online);
			});
		}
	}
	/**
	* `isOnline` can be used to get the current online state.
	* @returns `true` if online.
	*/
	isOnline() {
		return this.#online;
	}
};
/**
* Singleton instance of {@link OnlineManager}, used to manage and observe the online state within TanStack Query.
*/
var onlineManager = new OnlineManager();
// node_modules/@tanstack/query-core/build/modern/retryer.js
/**
* The default `retryDelay`: doubles with every failure, starting at 1 second, up to 30 seconds.
* @param failureCount - The number of failures so far.
* @returns The delay before the next retry, in milliseconds.
*/
function defaultRetryDelay(failureCount) {
	return Math.min(1e3 * 2 ** failureCount, 3e4);
}
/**
* Checks whether a fetch can run for the given network mode.
* @param networkMode - The `networkMode` option. Defaults to `'online'`.
* @returns `true` if the network mode is not `'online'`, or if it is and the client is online.
*/
function canFetch(networkMode) {
	return (networkMode ?? "online") === "online" ? onlineManager.isOnline() : true;
}
/**
* The error thrown by a `Retryer` (and surfaced to `query.promise`/`mutation`) when a fetch is cancelled, e.g. via
* `query.cancel()`. `revert`, if `true`, tells the caller to restore the state the query was in before the fetch
* started instead of surfacing the error. `silent`, if `true`, tells the caller to suppress this error and instead
* resolve with the promise of the fetch that triggered the cancellation.
* @example
* ```ts
* query.cancel()
*
* try {
*   await query.promise
* } catch (error) {
*   if (error instanceof CancelledError) {
*     // the fetch was cancelled, e.g. via `query.cancel()`
*   }
* }
* ```
*/
var CancelledError = class extends Error {
	constructor(options) {
		super("CancelledError");
		this.revert = options?.revert;
		this.silent = options?.silent;
	}
};
/**
* Creates a retryer, which runs a function and retries it on failure according to the `retry` and
* `retryDelay` options. It pauses while the network mode doesn't allow fetching or `canRun` returns
* `false`, and can be cancelled. Queries and mutations use it to run their `queryFn` and
* `mutationFn`.
* @param config - The function to run, the retry options, and the callbacks for failures, pausing,
* continuing, and cancellation.
* @returns The retryer, whose `promise` settles with the result of the function.
*/
function createRetryer(config) {
	let isRetryCancelled = false;
	let failureCount = 0;
	let continueFn;
	let status = "pending";
	let promiseResolve;
	let promiseReject;
	const promise = new Promise((resolve, reject) => {
		promiseResolve = resolve;
		promiseReject = reject;
	});
	promise.catch(noop);
	const isResolved = () => status !== "pending";
	const cancel = (cancelOptions) => {
		if (!isResolved()) {
			const error = new CancelledError(cancelOptions);
			reject(error);
			config.onCancel?.(error);
		}
	};
	const cancelRetry = () => {
		isRetryCancelled = true;
	};
	const continueRetry = () => {
		isRetryCancelled = false;
	};
	const canContinue = () => focusManager.isFocused() && (config.networkMode === "always" || onlineManager.isOnline()) && config.canRun();
	const canStart = () => canFetch(config.networkMode) && config.canRun();
	const resolve = (value) => {
		if (!isResolved()) {
			continueFn?.();
			status = "resolved";
			promiseResolve(value);
		}
	};
	const reject = (value) => {
		if (!isResolved()) {
			continueFn?.();
			status = "rejected";
			promiseReject(value);
		}
	};
	const pause = (canResume) => {
		return new Promise((continueResolve) => {
			continueFn = (value) => {
				if (isResolved() || canResume()) continueResolve(value);
			};
			config.onPause?.();
		}).then(() => {
			continueFn = void 0;
			if (!isResolved()) config.onContinue?.();
		});
	};
	const run = () => {
		if (isResolved()) return;
		let promiseOrValue;
		const initialPromise = failureCount === 0 ? config.initialPromise : void 0;
		try {
			promiseOrValue = initialPromise ?? config.fn();
		} catch (error) {
			promiseOrValue = Promise.reject(error);
		}
		Promise.resolve(promiseOrValue).then(resolve).catch((error) => {
			if (isResolved()) return;
			const retry = config.retry ?? (isServer() ? 0 : 3);
			const retryDelay = config.retryDelay ?? defaultRetryDelay;
			const delay = typeof retryDelay === "function" ? retryDelay(failureCount, error) : retryDelay;
			const shouldRetry = retry === true || typeof retry === "number" && failureCount < retry || typeof retry === "function" && retry(failureCount, error);
			if (isRetryCancelled || !shouldRetry) {
				reject(error);
				return;
			}
			failureCount++;
			config.onFail?.(failureCount, error);
			sleep(delay).then(() => {
				return isResolved() || canContinue() ? void 0 : pause(canContinue);
			}).then(() => {
				if (isRetryCancelled) reject(error);
				else run();
			});
		});
	};
	return {
		promise,
		status: () => status,
		cancel,
		continue: () => {
			continueFn?.();
			return promise;
		},
		cancelRetry,
		continueRetry,
		canStart,
		start: () => {
			if (canStart()) run();
			else pause(canStart).then(run);
			return promise;
		}
	};
}
// node_modules/@tanstack/query-core/build/modern/query.js
/**
* Represents a single cached query. A `Query` holds the query's key, options,
* state (data/error/status), and the observers currently subscribed to it.
*
* Instances are created and managed internally by `QueryCache`; application
* code typically interacts with queries indirectly through `QueryClient` or
* a framework hook like `useQuery`. Direct access to a `Query` instance is
* possible via `queryCache.find()`/`findAll()` for inspecting cache state.
* @example
* ```ts
* const queryCache = queryClient.getQueryCache()
* const query = queryCache.find({ queryKey: ['posts'] })
*
* if (query) {
*   console.log(query.state.dataUpdatedAt)
* }
* ```
*/
var Query = class extends Removable {
	#queryType;
	#initialState;
	#revertState;
	#cache;
	#client;
	#retryer;
	#fetchPromise;
	#defaultOptions;
	#abortSignalConsumed;
	constructor(config) {
		super();
		this.#abortSignalConsumed = false;
		this.#defaultOptions = config.defaultOptions;
		this.setOptions(config.options);
		this.observers = [];
		this.#client = config.client;
		this.#cache = this.#client.getQueryCache();
		this.queryKey = config.queryKey;
		this.queryHash = config.queryHash;
		this.#initialState = getDefaultState$1(this.options);
		this.state = config.state ?? this.#initialState;
		this.scheduleGc();
	}
	/**
	* The `meta` object passed in the query's options, if any.
	* @returns The query's `meta`, or `undefined` if none was set.
	*/
	get meta() {
		return this.options.meta;
	}
	/**
	* `'infinite'` for an infinite query, otherwise `undefined`.
	* @internal
	* @returns The type of the query, set from the `_type` option (e.g. `'infinite'`).
	*/
	get queryType() {
		return this.#queryType;
	}
	/**
	* The promise for the currently in-flight fetch, if the query is fetching.
	* `undefined` when the query is not fetching.
	* @returns The promise of the in-flight fetch, or `undefined`.
	*/
	get promise() {
		return this.#retryer?.promise;
	}
	/**
	* Replaces the query's options and applies their `gcTime`. If the query has no data yet, it gets
	* the `initialData` from the new options, if any.
	* @internal
	* @param options - The new query options, merged on top of the query's default options.
	*/
	setOptions(options) {
		this.options = {
			...this.#defaultOptions,
			...options
		};
		if (options?._type) this.#queryType = options._type;
		this.updateGcTime(this.options.gcTime);
		if (this.state && this.state.data === void 0) {
			const defaultState = getDefaultState$1(this.options);
			if (defaultState.data !== void 0) {
				this.setState(successState(defaultState.data, defaultState.dataUpdatedAt));
				this.#initialState = defaultState;
			}
		}
	}
	optionalRemove() {
		if (!this.observers.length && this.state.fetchStatus === "idle") this.#cache.remove(this);
	}
	/**
	* Writes new data to the query and marks it as successfully fetched.
	* @internal
	* @param newData - The data to write. Structural sharing with the current data is applied.
	* @param options - Set `updatedAt` to override the timestamp, and `manual` to mark the write as
	* manual (e.g. from `queryClient.setQueryData`).
	* @returns The data that was written.
	*/
	setData(newData, options) {
		const data = replaceData(this.state.data, newData, this.options);
		this.#dispatch({
			data,
			type: "success",
			dataUpdatedAt: options?.updatedAt,
			manual: options?.manual
		});
		return data;
	}
	/**
	* Merges the given partial state directly into this query's state, notifying observers. Used
	* by persistence and broadcast plugins to restore a state snapshot, and by devtools to let a
	* user manually trigger a loading/error state or edit the cached data.
	* @param state - The partial state to merge into the query's state.
	*/
	setState(state) {
		this.#dispatch({
			type: "setState",
			state
		});
	}
	/**
	* Cancels the query's currently in-flight fetch, if any.
	* - Returns a promise that resolves once the cancellation has settled.
	* - If no fetch is in progress, resolves immediately.
	* @param options - Set `revert` to restore the state from before the fetch started, and `silent`
	* to suppress the cancellation error when a new fetch replaces the cancelled one.
	* @returns A promise that resolves once the cancellation has settled.
	* @example
	* ```ts
	* await query.cancel()
	* ```
	*/
	cancel(options) {
		const promise = this.#retryer?.promise;
		this.#retryer?.cancel(options);
		return promise ? promise.then(noop).catch(noop) : Promise.resolve();
	}
	/**
	* Silently cancels any in-flight fetch, then clears the query's garbage
	* collection timeout. Called by `QueryCache` when the query is removed from
	* the cache.
	* @see {@link Query#cancel}
	*/
	destroy() {
		this.cancel({ silent: true });
		super.destroy();
	}
	/**
	* The state the query was created with.
	* @internal
	* @returns The state the query had when it was first created, used by {@link Query#reset}.
	*/
	get resetState() {
		return this.#initialState;
	}
	/**
	* Resets the query back to its initial state (the state it had when it was
	* first created, e.g. any `initialData`), destroying it first to cancel any
	* in-flight fetch.
	*/
	reset() {
		this.destroy();
		this.setState(this.resetState);
	}
	/**
	* Returns `true` if the query has at least one observer for which `enabled`
	* does not resolve to `false`.
	* @returns `true` if the query has an enabled observer.
	*/
	isActive() {
		return this.observers.some((observer) => resolveQueryValue(observer.options.enabled, this) !== false);
	}
	/**
	* Returns `true` if the query is disabled, meaning it will not fetch
	* automatically.
	* - If the query has observers, it is disabled when none of them are active
	*   (see `isActive`).
	* - If the query has no observers, it is disabled when its `queryFn` is
	*   `skipToken` or it has never been fetched.
	* @returns `true` if the query is disabled.
	*/
	isDisabled() {
		if (this.getObserversCount() > 0) return !this.isActive();
		return this.options.queryFn === skipToken || !this.isFetched();
	}
	/**
	* Returns `true` if the query has been fetched, i.e. it has resolved with
	* either data or an error at least once.
	* @returns `true` if the query has been fetched.
	*/
	isFetched() {
		return this.state.dataUpdateCount + this.state.errorUpdateCount > 0;
	}
	/**
	* Returns `true` if the query has data and at least one observer configured with
	* `staleTime: 'static'`, meaning it is treated as never stale.
	* @returns `true` if the query is static.
	*/
	isStatic() {
		if (this.state.data === void 0) return false;
		if (this.getObserversCount() > 0) return this.observers.some((observer) => resolveQueryValue(observer.options.staleTime, this) === "static");
		return false;
	}
	/**
	* Returns `true` if the query is stale.
	* - If the query has observers, defers to whether any observer's current
	*   result reports `isStale` (which accounts for each observer's own
	*   `staleTime` and `enabled` state).
	* - If the query has no observers, it is considered stale when it has no
	*   data or has been invalidated.
	* @returns `true` if the query is stale.
	* @see {@link Query#isStaleByTime}
	* @example
	* ```ts
	* if (query.isStale()) {
	*   // refetch or otherwise treat the cached data as outdated
	* }
	* ```
	*/
	isStale() {
		if (this.getObserversCount() > 0) return this.observers.some((observer) => observer.getCurrentResult().isStale);
		return this.state.data === void 0 || this.state.isInvalidated;
	}
	/**
	* Returns `true` if the query's data is stale relative to the given
	* `staleTime` (defaults to `0`).
	* - A query with no data is always stale.
	* - `staleTime: 'static'` is never stale.
	* - An invalidated query is always stale.
	* - Otherwise, staleness is based on elapsed time since `dataUpdatedAt`.
	* @param staleTime - The time, in milliseconds, after which data is considered stale, or
	* `'static'` to never treat existing data as stale. A query without data is stale either way.
	* @returns `true` if the query's data is stale.
	* @see {@link Query#isStale}
	* @example
	* ```ts
	* const isStale = query.isStaleByTime(60 * 1000)
	* ```
	*/
	isStaleByTime(staleTime = 0) {
		if (this.state.data === void 0) return true;
		if (staleTime === "static") return false;
		if (this.state.isInvalidated) return true;
		return !timeUntilStale(this.state.dataUpdatedAt, staleTime);
	}
	/**
	* Refetches the query when the window regains focus, if an observer wants that, and continues a
	* paused fetch.
	* @internal
	*/
	onFocus() {
		this.observers.find((x) => x.shouldFetchOnWindowFocus())?.refetch({ cancelRefetch: false });
		this.#retryer?.continue();
	}
	/**
	* Refetches the query when the app reconnects, if an observer wants that, and continues a paused
	* fetch.
	* @internal
	*/
	onOnline() {
		this.observers.find((x) => x.shouldFetchOnReconnect())?.refetch({ cancelRefetch: false });
		this.#retryer?.continue();
	}
	/**
	* Subscribes an observer to the query and stops its garbage collection.
	* @internal
	* @param observer - The observer to add. Adding an observer that is already subscribed does
	* nothing.
	*/
	addObserver(observer) {
		if (!this.observers.includes(observer)) {
			this.observers.push(observer);
			this.clearGcTimeout();
			this.#cache.notify({
				type: "observerAdded",
				query: this,
				observer
			});
		}
	}
	/**
	* Unsubscribes an observer from the query.
	* @internal
	* @param observer - The observer to remove. When the last observer is removed, the in-flight
	* fetch is cancelled if its abort signal was consumed (otherwise only its retries are stopped),
	* and garbage collection is scheduled if the query is still in the cache.
	*/
	removeObserver(observer) {
		const index = this.observers.indexOf(observer);
		if (index !== -1) {
			this.observers.splice(index, 1);
			if (!this.observers.length) {
				if (this.#retryer) {
					if (this.#abortSignalConsumed || this.state.fetchStatus === "paused" && this.state.status === "pending") this.#retryer.cancel({ revert: true });
					else this.#retryer.cancelRetry();
				}
				this.#scheduleGcIfCached();
			}
			this.#cache.notify({
				type: "observerRemoved",
				query: this,
				observer
			});
		}
	}
	/**
	* Returns the number of observers currently subscribed to this query.
	* @returns The number of observers.
	* @example
	* ```ts
	* if (query.getObserversCount() === 0) {
	*   // no component is currently watching this query
	* }
	* ```
	*/
	getObserversCount() {
		return this.observers.length;
	}
	/**
	* Marks the query as invalidated, unless it is already invalidated. This
	* updates `state.isInvalidated` and notifies observers, but does not by
	* itself trigger a refetch.
	* @example
	* ```ts
	* query.invalidate()
	* ```
	*/
	invalidate() {
		if (!this.state.isInvalidated) this.#dispatch({ type: "invalidate" });
	}
	/**
	* Fetches the query, i.e. runs its `queryFn` (through any configured
	* retryer/behavior) and updates the query's state with the result.
	* - If a fetch is already in flight, returns its promise instead of
	*   starting a new one, unless `fetchOptions.cancelRefetch` is set and the
	*   query already has data, in which case the current fetch is silently
	*   cancelled first.
	* - If `options` is passed, it replaces the query's current options
	*   before fetching.
	* @param options - Query options that replace the query's current options before fetching. They
	* are not applied when an in-flight fetch is reused.
	* @param fetchOptions - Set `cancelRefetch` to cancel an in-flight fetch first (only if the query
	* already has data), and `meta` to pass extra information to the query's behavior.
	* @returns A promise that resolves with the fetched data, or rejects with the fetch error. If the
	* fetch is cancelled with `revert` while the query has data, it resolves with the restored data
	* instead.
	*/
	async fetch(options, fetchOptions) {
		if (this.state.fetchStatus !== "idle" && this.#retryer?.status() !== "rejected") {
			if (this.state.data !== void 0 && fetchOptions?.cancelRefetch) this.cancel({ silent: true });
			else if (this.#retryer && this.#fetchPromise) {
				this.#retryer.continueRetry();
				return this.#fetchPromise;
			}
		}
		if (options) this.setOptions(options);
		if (!this.options.queryFn) {
			const observer = this.observers.find((x) => x.options.queryFn);
			if (observer) this.setOptions(observer.options);
		}
		const abortController = new AbortController();
		const addSignalProperty = (object) => {
			Object.defineProperties(object, {
				[fetchSignal]: {
					value: abortController.signal,
					enumerable: true
				},
				signal: {
					enumerable: true,
					get: () => {
						this.#abortSignalConsumed = true;
						return abortController.signal;
					}
				}
			});
		};
		const fetchFn = () => {
			const queryFn = ensureQueryFn(this.options, fetchOptions);
			const createQueryFnContext = () => {
				const queryFnContext = {
					client: this.#client,
					queryKey: this.queryKey,
					meta: this.meta
				};
				addSignalProperty(queryFnContext);
				return queryFnContext;
			};
			const queryFnContext = createQueryFnContext();
			this.#abortSignalConsumed = false;
			if (this.options.persister) return this.options.persister(queryFn, queryFnContext, this);
			return queryFn(queryFnContext);
		};
		const createFetchContext = () => {
			const context = {
				fetchOptions,
				options: this.options,
				queryKey: this.queryKey,
				client: this.#client,
				state: this.state,
				fetchFn
			};
			addSignalProperty(context);
			return context;
		};
		const context = createFetchContext();
		(this.#queryType === "infinite" ? infiniteQueryBehavior(this.options.pages) : this.options.behavior)?.onFetch(context, this);
		this.#revertState = this.state;
		if (this.state.fetchStatus === "idle" || this.state.fetchMeta !== context.fetchOptions?.meta) this.#dispatch({
			type: "fetch",
			meta: context.fetchOptions?.meta
		});
		const retryer = this.#retryer = createRetryer({
			initialPromise: fetchOptions?.initialPromise,
			fn: context.fetchFn,
			onCancel: (error) => {
				if (error instanceof CancelledError && error.revert) this.setState({
					...this.#revertState,
					fetchStatus: "idle"
				});
				abortController.abort();
			},
			onFail: (failureCount, error) => {
				this.#dispatch({
					type: "failed",
					failureCount,
					error
				});
			},
			onPause: () => {
				this.#dispatch({ type: "pause" });
			},
			onContinue: () => {
				this.#dispatch({ type: "continue" });
			},
			retry: context.options.retry,
			retryDelay: context.options.retryDelay,
			networkMode: context.options.networkMode,
			canRun: () => true
		});
		const fetchPromise = (async () => {
			try {
				const data = await retryer.promise;
				if (data === void 0) throw new Error(`${this.queryHash} data is undefined`);
				this.setData(data);
				this.#cache.config.onSuccess?.(data, this);
				this.#cache.config.onSettled?.(data, this.state.error, this);
				return data;
			} catch (error) {
				if (error instanceof CancelledError) {
					if (error.silent) {
						if (this.#retryer !== retryer && this.#fetchPromise) return this.#fetchPromise;
						throw error;
					} else if (error.revert) {
						if (this.state.data === void 0) throw error;
						return this.state.data;
					}
				}
				this.#dispatch({
					type: "error",
					error
				});
				this.#cache.config.onError?.(error, this);
				this.#cache.config.onSettled?.(this.state.data, error, this);
				throw error;
			} finally {
				if (this.#retryer === retryer) {
					this.#retryer = void 0;
					this.#fetchPromise = void 0;
				}
				this.#scheduleGcIfCached();
			}
		})();
		this.#fetchPromise = fetchPromise;
		retryer.start();
		return fetchPromise;
	}
	#scheduleGcIfCached() {
		if (this.#cache.get(this.queryHash) === this) this.scheduleGc();
	}
	#dispatch(action) {
		const reducer = (state) => {
			switch (action.type) {
				case "failed": return {
					...state,
					fetchFailureCount: action.failureCount,
					fetchFailureReason: action.error
				};
				case "pause": return {
					...state,
					fetchStatus: "paused"
				};
				case "continue": return {
					...state,
					fetchStatus: "fetching"
				};
				case "fetch": return {
					...state,
					...fetchState(state.data, this.options),
					fetchMeta: action.meta ?? null
				};
				case "success": {
					const newState = {
						...state,
						...successState(action.data, action.dataUpdatedAt),
						dataUpdateCount: state.dataUpdateCount + 1,
						...!action.manual && {
							fetchStatus: "idle",
							fetchFailureCount: 0,
							fetchFailureReason: null
						}
					};
					this.#revertState = action.manual ? newState : void 0;
					return newState;
				}
				case "error": {
					const error = action.error;
					return {
						...state,
						error,
						errorUpdateCount: state.errorUpdateCount + 1,
						errorUpdatedAt: Date.now(),
						fetchFailureCount: state.fetchFailureCount + 1,
						fetchFailureReason: error,
						fetchStatus: "idle",
						status: "error",
						isInvalidated: true
					};
				}
				case "invalidate": return {
					...state,
					isInvalidated: true
				};
				case "setState": return {
					...state,
					...action.state
				};
			}
		};
		this.state = reducer(this.state);
		notifyManager.batch(() => {
			this.observers.slice().forEach((observer) => {
				observer.onQueryUpdate();
			});
			this.#cache.notify({
				query: this,
				type: "updated",
				action
			});
		});
	}
};
/**
* Returns the state changes applied when a query starts fetching.
* @param data - The query's current data. If it is `undefined`, the query is also reset to
* `'pending'` with no error.
* @param options - The query options, whose `networkMode` decides whether the query is `'fetching'`
* or `'paused'`.
* @returns The partial query state for a starting fetch.
*/
function fetchState(data, options) {
	return {
		fetchFailureCount: 0,
		fetchFailureReason: null,
		fetchStatus: canFetch(options.networkMode) ? "fetching" : "paused",
		...data === void 0 && {
			error: null,
			status: "pending"
		}
	};
}
/**
* Returns the state changes applied when a query receives data.
* @param data - The new data.
* @param dataUpdatedAt - The timestamp the data is recorded with. Defaults to the current time.
* @returns The partial query state for a successful update.
*/
function successState(data, dataUpdatedAt) {
	return {
		data,
		dataUpdatedAt: dataUpdatedAt ?? Date.now(),
		error: null,
		isInvalidated: false,
		status: "success"
	};
}
/**
* Returns the initial state of a query, based on its `initialData` and `initialDataUpdatedAt`
* options.
* @param options - The query options.
* @returns The initial query state: `'success'` if `initialData` is set, otherwise `'pending'`.
*/
function getDefaultState$1(options) {
	const data = typeof options.initialData === "function" ? options.initialData() : options.initialData;
	const hasData = data !== void 0;
	const initialDataUpdatedAt = hasData ? typeof options.initialDataUpdatedAt === "function" ? options.initialDataUpdatedAt() : options.initialDataUpdatedAt : 0;
	return {
		data,
		dataUpdateCount: 0,
		dataUpdatedAt: hasData ? initialDataUpdatedAt ?? Date.now() : 0,
		error: null,
		errorUpdateCount: 0,
		errorUpdatedAt: 0,
		fetchFailureCount: 0,
		fetchFailureReason: null,
		fetchMeta: null,
		isInvalidated: false,
		status: hasData ? "success" : "pending",
		fetchStatus: "idle"
	};
}
// node_modules/@tanstack/query-core/build/modern/mutation.js
/**
* Represents a single mutation attempt. A `Mutation` holds the mutation's
* options, state (data/error/status), and the `MutationObserver`s currently
* subscribed to it.
*
* Instances are created and managed internally by `MutationCache`; application
* code typically interacts with mutations indirectly through `QueryClient` or
* a framework hook like `useMutation`. Direct access to a `Mutation` instance
* is possible via `mutationCache.find()`/`getAll()` for inspecting cache state.
* @example
* ```ts
* const mutationCache = queryClient.getMutationCache()
*
* const mutation = mutationCache.find({ mutationKey: ['addPost'] })
* ```
*/
var Mutation = class extends Removable {
	#client;
	#observers;
	#mutationCache;
	#retryer;
	constructor(config) {
		super();
		this.#client = config.client;
		this.mutationId = config.mutationId;
		this.#mutationCache = config.mutationCache;
		this.#observers = [];
		this.state = config.state || getDefaultState();
		this.setOptions(config.options);
		this.scheduleGc();
	}
	/**
	* Replaces the mutation's options and applies their `gcTime`.
	* @internal
	* @param options - The new mutation options.
	*/
	setOptions(options) {
		this.options = options;
		this.updateGcTime(this.options.gcTime);
	}
	/**
	* The `meta` object passed in the mutation's options, if any.
	* @returns The mutation's `meta`, or `undefined` if none was set.
	*/
	get meta() {
		return this.options.meta;
	}
	/**
	* Subscribes an observer to the mutation and stops its garbage collection.
	* @internal
	* @param observer - The observer to add. Adding an observer that is already subscribed does
	* nothing.
	*/
	addObserver(observer) {
		if (!this.#observers.includes(observer)) {
			this.#observers.push(observer);
			this.clearGcTimeout();
			this.#mutationCache.notify({
				type: "observerAdded",
				mutation: this,
				observer
			});
		}
	}
	/**
	* Unsubscribes an observer from the mutation.
	* @internal
	* @param observer - The observer to remove. Schedules garbage collection if the mutation
	* is still in the cache.
	*/
	removeObserver(observer) {
		this.#observers = this.#observers.filter((x) => x !== observer);
		if (this.#mutationCache.has(this)) this.scheduleGc();
		this.#mutationCache.notify({
			type: "observerRemoved",
			mutation: this,
			observer
		});
	}
	optionalRemove() {
		if (!this.#observers.length) {
			if (this.state.status === "pending") this.scheduleGc();
			else this.#mutationCache.remove(this);
		}
	}
	/**
	* Resumes a mutation that is currently paused or was restored from a
	* dehydrated, still-`pending` state.
	*
	* - If this mutation has an active retryer (it paused mid-attempt, e.g. due
	*   to the network mode or scope-based queuing), its retryer is resumed.
	* - Otherwise, if the mutation's status is still `pending` (e.g. it was
	*   dehydrated while an attempt was in flight and never got a retryer in
	*   this instance), `execute` is called again with the last known variables.
	* - Otherwise the mutation has already settled and this resolves immediately
	*   without running anything again.
	* @returns A promise that settles with the resumed mutation: it rejects if the mutation fails.
	* It resolves immediately if the mutation has already settled.
	* @see {@link Mutation#execute}
	* @example
	* ```ts
	* // typically driven by reconnect handling, e.g. queryClient.resumePausedMutations()
	* const mutation = mutationCache.find({ mutationKey: ['addPost'] })
	* await mutation?.continue()
	* ```
	*/
	continue() {
		return this.#retryer?.continue() ?? (this.state.status === "pending" ? this.execute(this.state.variables) : Promise.resolve());
	}
	/**
	* Runs the mutation function for the given variables through a retryer, and
	* drives the mutation's state and lifecycle callbacks through to settlement.
	*
	* If this mutation's state is already `pending` when `execute` is called
	* (i.e. it was restored, still in-flight, from a dehydrated state), the
	* `onMutate` step is skipped and a `continue` action is dispatched to
	* unpause it; otherwise a `pending` action is dispatched first, then the
	* mutation cache's `onMutate` and the mutation's own `onMutate` option are
	* awaited in that order, and the resulting context is stored.
	*
	* The mutation function is then run (subject to `retry`/`retryDelay`/
	* `networkMode`, and to the mutation cache's scope-based serialization).
	* On success, the cache's `onSuccess`/`onSettled` callbacks run before the
	* mutation's own `onSuccess`/`onSettled` options, a `success` action is
	* dispatched, and the resolved data is returned. On failure, the same
	* cache-then-option ordering is used for `onError`/`onSettled`, but each of
	* those four callbacks is individually caught so that a throwing callback
	* cannot mask the original error; an `error` action is then dispatched and
	* the original error is re-thrown.
	* @param variables - The variables passed to the `mutationFn`.
	* @returns A promise that resolves with the mutation's data, or rejects with its error.
	* @see {@link Mutation#continue}
	* @example
	* ```ts
	* // Called internally by `MutationObserver.mutate` and `Mutation.continue` —
	* // applications normally trigger mutations through those, not this method.
	* const data = await mutation.execute(variables)
	* ```
	*/
	async execute(variables) {
		const onContinue = () => {
			this.#dispatch({ type: "continue" });
		};
		const mutationFnContext = {
			client: this.#client,
			meta: this.options.meta,
			mutationKey: this.options.mutationKey
		};
		const retryer = this.#retryer = createRetryer({
			fn: () => {
				if (!this.options.mutationFn) return Promise.reject(/* @__PURE__ */ new Error("No mutationFn found"));
				return this.options.mutationFn(variables, mutationFnContext);
			},
			onFail: (failureCount, error) => {
				this.#dispatch({
					type: "failed",
					failureCount,
					error
				});
			},
			onPause: () => {
				this.#dispatch({ type: "pause" });
			},
			onContinue,
			retry: this.options.retry ?? 0,
			retryDelay: this.options.retryDelay,
			networkMode: this.options.networkMode,
			canRun: () => this.#mutationCache.canRun(this)
		});
		const restored = this.state.status === "pending";
		const isPaused = !retryer.canStart();
		try {
			if (restored) onContinue();
			else {
				this.#dispatch({
					type: "pending",
					variables,
					isPaused
				});
				if (this.#mutationCache.config.onMutate) await this.#mutationCache.config.onMutate(variables, this, mutationFnContext);
				const context = await this.options.onMutate?.(variables, mutationFnContext);
				if (context !== this.state.context) this.#dispatch({
					type: "pending",
					context,
					variables,
					isPaused
				});
			}
			if (this.state.isPaused && retryer.canStart()) onContinue();
			const data = await retryer.start();
			await this.#mutationCache.config.onSuccess?.(data, variables, this.state.context, this, mutationFnContext);
			await this.options.onSuccess?.(data, variables, this.state.context, mutationFnContext);
			await this.#mutationCache.config.onSettled?.(data, null, this.state.variables, this.state.context, this, mutationFnContext);
			await this.options.onSettled?.(data, null, variables, this.state.context, mutationFnContext);
			this.#dispatch({
				type: "success",
				data
			});
			return data;
		} catch (error) {
			try {
				await this.#mutationCache.config.onError?.(error, variables, this.state.context, this, mutationFnContext);
			} catch (e) {
				Promise.reject(e);
			}
			try {
				await this.options.onError?.(error, variables, this.state.context, mutationFnContext);
			} catch (e) {
				Promise.reject(e);
			}
			try {
				await this.#mutationCache.config.onSettled?.(void 0, error, this.state.variables, this.state.context, this, mutationFnContext);
			} catch (e) {
				Promise.reject(e);
			}
			try {
				await this.options.onSettled?.(void 0, error, variables, this.state.context, mutationFnContext);
			} catch (e) {
				Promise.reject(e);
			}
			this.#dispatch({
				type: "error",
				error
			});
			throw error;
		} finally {
			if (this.#retryer === retryer) this.#retryer = void 0;
			this.#mutationCache.runNext(this);
		}
	}
	#dispatch(action) {
		const reducer = (state) => {
			switch (action.type) {
				case "failed": return {
					...state,
					failureCount: action.failureCount,
					failureReason: action.error
				};
				case "pause": return {
					...state,
					isPaused: true
				};
				case "continue": return {
					...state,
					isPaused: false
				};
				case "pending": return {
					...state,
					context: action.context,
					data: void 0,
					failureCount: 0,
					failureReason: null,
					error: null,
					isPaused: action.isPaused,
					status: "pending",
					variables: action.variables,
					submittedAt: Date.now()
				};
				case "success": return {
					...state,
					data: action.data,
					failureCount: 0,
					failureReason: null,
					error: null,
					status: "success",
					isPaused: false
				};
				case "error": return {
					...state,
					data: void 0,
					error: action.error,
					failureCount: state.failureCount + 1,
					failureReason: action.error,
					isPaused: false,
					status: "error"
				};
			}
		};
		this.state = reducer(this.state);
		notifyManager.batch(() => {
			this.#observers.forEach((observer) => {
				observer.onMutationUpdate(action);
			});
			this.#mutationCache.notify({
				mutation: this,
				type: "updated",
				action
			});
		});
	}
};
/**
* Returns the initial state of a mutation: `'idle'`, with no data, error, or variables.
* @returns The initial mutation state.
*/
function getDefaultState() {
	return {
		context: void 0,
		data: void 0,
		error: null,
		failureCount: 0,
		failureReason: null,
		isPaused: false,
		status: "idle",
		variables: void 0,
		submittedAt: 0
	};
}
// node_modules/@tanstack/query-core/build/modern/mutationCache.js
/**
* The `MutationCache` is the storage for mutations.
*
* Normally, you will not interact with the `MutationCache` directly and instead use a
* `QueryClient`. You can subscribe to it (inherited from `Subscribable`) to be informed of
* safe/known updates to the cache, such as mutations being added, removed, or updated.
* @example
* ```ts
* const unsubscribe = mutationCache.subscribe((event) => {
*   console.log(event.type, event.mutation)
* })
* ```
*/
var MutationCache = class extends Subscribable {
	#mutations;
	#scopes;
	#mutationId;
	constructor(config = {}) {
		super();
		this.config = config;
		this.#mutations = /* @__PURE__ */ new Set();
		this.#scopes = /* @__PURE__ */ new Map();
		this.#mutationId = 0;
	}
	/**
	* Creates a mutation and adds it to the cache.
	* @internal
	* @param client - The client the mutation belongs to, used to default its options.
	* @param options - The mutation options. They are defaulted with {@link
	* QueryClient#defaultMutationOptions}.
	* @param state - The initial state of the mutation, e.g. when restoring a dehydrated mutation.
	* @returns The new mutation, already added to the cache.
	*/
	build(client, options, state) {
		const mutation = new Mutation({
			client,
			mutationCache: this,
			mutationId: ++this.#mutationId,
			options: client.defaultMutationOptions(options),
			state
		});
		this.add(mutation);
		return mutation;
	}
	/**
	* Adds a mutation to the cache.
	* @internal
	* @param mutation - The mutation to add. If it has a `scope`, it is queued in that scope.
	*/
	add(mutation) {
		this.#mutations.add(mutation);
		const scope = scopeFor(mutation);
		if (typeof scope === "string") {
			const scopedMutations = this.#scopes.get(scope);
			if (scopedMutations) scopedMutations.push(mutation);
			else this.#scopes.set(scope, [mutation]);
		}
		this.notify({
			type: "added",
			mutation
		});
	}
	/**
	* Removes a mutation from the cache and clears its garbage collection timer.
	* @internal
	* @param mutation - The mutation to remove, also from its scope's queue.
	*/
	remove(mutation) {
		if (this.#mutations.delete(mutation)) {
			mutation.destroy();
			const scope = scopeFor(mutation);
			if (typeof scope === "string") {
				const scopedMutations = this.#scopes.get(scope);
				if (scopedMutations) {
					if (scopedMutations.length > 1) {
						const index = scopedMutations.indexOf(mutation);
						if (index !== -1) scopedMutations.splice(index, 1);
					} else if (scopedMutations[0] === mutation) this.#scopes.delete(scope);
				}
			}
		}
		this.notify({
			type: "removed",
			mutation
		});
	}
	/**
	* Checks whether this cache still holds the given mutation.
	* @internal
	* @param mutation - The mutation to check.
	* @returns Whether the mutation is in the cache.
	*/
	has(mutation) {
		return this.#mutations.has(mutation);
	}
	/**
	* Checks whether a mutation can run now, given the other mutations in its `scope`.
	* @internal
	* @param mutation - The mutation to check.
	* @returns `true` if the mutation has no `scope`, or no other mutation in its scope is pending
	* ahead of it.
	*/
	canRun(mutation) {
		const scope = scopeFor(mutation);
		if (typeof scope === "string") {
			const firstPendingMutation = this.#scopes.get(scope)?.find((m) => m.state.status === "pending");
			return !firstPendingMutation || firstPendingMutation === mutation;
		} else return true;
	}
	/**
	* Continues the next paused mutation in the same `scope` after a mutation finishes.
	* @internal
	* @param mutation - The mutation that finished.
	* @returns A promise that resolves once the next paused mutation in the same scope has continued,
	* or immediately if there is none.
	*/
	runNext(mutation) {
		const scope = scopeFor(mutation);
		if (typeof scope === "string") return (this.#scopes.get(scope)?.find((m) => m !== mutation && m.state.isPaused))?.continue() ?? Promise.resolve();
		else return Promise.resolve();
	}
	/**
	* Removes all mutations and clears their garbage collection timers.
	* Mutations that are already running continue to execute.
	* @example
	* ```ts
	* const mutationCache = queryClient.getMutationCache()
	*
	* mutationCache.clear()
	* ```
	*/
	clear() {
		notifyManager.batch(() => {
			const mutations = this.getAll();
			this.#mutations.clear();
			this.#scopes.clear();
			mutations.forEach((mutation) => mutation.destroy());
			mutations.forEach((mutation) => {
				this.notify({
					type: "removed",
					mutation
				});
			});
		});
	}
	/**
	* Returns all mutations within the cache.
	*
	* This is not typically needed for most applications, but can come in handy when needing more
	* information about a mutation in rare scenarios.
	* @returns Every mutation in the cache.
	* @example
	* ```ts
	* const mutationCache = queryClient.getMutationCache()
	*
	* const mutations = mutationCache.getAll()
	* ```
	*/
	getAll() {
		return Array.from(this.#mutations);
	}
	/**
	* A slightly more advanced method that can be used to get an existing mutation instance from
	* the cache. If the mutation does not exist, `undefined` is returned.
	*
	* This is not typically needed for most applications, but can come in handy when needing more
	* information about a mutation in rare scenarios.
	* @param filters - The filters to match. `exact` defaults to `true`.
	* @returns The first matching mutation, or `undefined`.
	* @see {@link MutationCache#findAll}
	* @example
	* ```ts
	* const mutationCache = queryClient.getMutationCache()
	*
	* const mutation = mutationCache.find({ mutationKey: ['addPost'] })
	* ```
	*/
	find(filters) {
		const defaultedFilters = {
			exact: true,
			...filters
		};
		return this.getAll().find((mutation) => matchMutation(defaultedFilters, mutation));
	}
	/**
	* An even more advanced method that can be used to get existing mutation instances from the
	* cache that match the given filters. If no mutations match, an empty array is returned.
	*
	* This is not typically needed for most applications, but can come in handy when needing more
	* information about mutations in rare scenarios.
	* @param filters - The filters to match. Without filters, every mutation is returned.
	* @returns The matching mutations.
	* @see {@link MutationCache#find}
	* @example
	* ```ts
	* const mutationCache = queryClient.getMutationCache()
	*
	* const mutations = mutationCache.findAll({ mutationKey: ['addPost'] })
	* ```
	*/
	findAll(filters = {}) {
		return this.getAll().filter((mutation) => matchMutation(filters, mutation));
	}
	/**
	* Notifies every cache listener of an event, in one batch.
	* @internal
	* @param event - The event passed to every listener.
	*/
	notify(event) {
		notifyManager.batch(() => {
			this.listeners.forEach((listener) => {
				listener(event);
			});
		});
	}
	/**
	* Continues every paused mutation, e.g. when the app comes back online.
	* @internal
	* @returns A promise that resolves once every paused mutation has continued and settled.
	*/
	resumePausedMutations() {
		const pausedMutations = this.getAll().filter((x) => x.state.isPaused);
		return notifyManager.batch(() => Promise.all(pausedMutations.map((mutation) => mutation.continue().catch(noop))));
	}
};
/**
* Returns the scope id of a mutation, used to run mutations with the same scope one after another.
* @param mutation - The mutation to read the scope of.
* @returns The mutation's `scope.id`, or `undefined` if it has no scope.
*/
function scopeFor(mutation) {
	return mutation.options.scope?.id;
}
// node_modules/@tanstack/query-core/build/modern/queryCache.js
/**
* The `QueryCache` is the storage mechanism for TanStack Query. It stores all the data, meta
* information, and state of the queries it contains.
*
* Normally, you will not interact with the `QueryCache` directly and instead use a `QueryClient`
* for a specific cache. You can subscribe to it (inherited from `Subscribable`) to be informed of
* safe/known updates to the cache, such as queries being added, removed, or updated — updates made
* outside of the cache's own tracked mechanisms (e.g. mutating a query's state object directly) do
* not notify subscribers.
* @example
* ```ts
* const unsubscribe = queryCache.subscribe((event) => {
*   console.log(event.type, event.query)
* })
* ```
*/
var QueryCache = class extends Subscribable {
	#queries;
	constructor(config = {}) {
		super();
		this.config = config;
		this.#queries = /* @__PURE__ */ new Map();
	}
	/**
	* Returns the existing `Query` instance for the given options' `queryKey`/`queryHash`, or
	* builds and adds a new one to the cache if none exists yet. Used by framework adapters and
	* plugins (e.g. broadcast/persistence) that need to get-or-create a `Query` directly, bypassing
	* the reactive `QueryObserver` machinery.
	* @param client - The client the query belongs to, used to default its options.
	* @param options - The query options, including the `queryKey`. A new query is created with the
	* options defaulted by {@link QueryClient#defaultQueryOptions}.
	* @param state - The initial state of a newly created query, e.g. when hydrating. Ignored if the
	* query already exists.
	* @returns The existing or newly created query.
	* @example
	* ```ts
	* const queryCache = queryClient.getQueryCache()
	*
	* const query = queryCache.build(queryClient, {
	*   queryKey: ['posts'],
	*   queryFn: fetchPosts,
	* })
	* ```
	*/
	build(client, options, state) {
		const queryKey = options.queryKey;
		const queryHash = options.queryHash ?? hashQueryKeyByOptions(queryKey, options);
		let query = this.get(queryHash);
		if (!query) {
			query = new Query({
				client,
				queryKey,
				queryHash,
				options: client.defaultQueryOptions(options),
				state,
				defaultOptions: client.getQueryDefaults(queryKey)
			});
			this.add(query);
		}
		return query;
	}
	/**
	* Adds a query to the cache.
	* @internal
	* @param query - The query to add. If a query with the same hash is already cached, nothing
	* happens.
	*/
	add(query) {
		if (!this.#queries.has(query.queryHash)) {
			this.#queries.set(query.queryHash, query);
			this.notify({
				type: "added",
				query
			});
		}
	}
	/**
	* Destroys the given `Query` and removes it from the cache, notifying subscribers with a
	* `'removed'` event. A no-op if the query is no longer the one currently stored under its hash
	* (e.g. it was already replaced). Used by plugins (e.g. the broadcast client) that mirror
	* removals across `QueryCache` instances.
	* @param query - The query to remove.
	* @example
	* ```ts
	* const queryCache = queryClient.getQueryCache()
	* const query = queryCache.find({ queryKey: ['posts'] })
	*
	* if (query) {
	*   queryCache.remove(query)
	* }
	* ```
	*/
	remove(query) {
		if (this.#queries.get(query.queryHash) === query) {
			query.destroy();
			this.#queries.delete(query.queryHash);
			this.notify({
				type: "removed",
				query
			});
		}
	}
	/**
	* Removes all queries from the cache.
	* @example
	* ```ts
	* const queryCache = queryClient.getQueryCache()
	*
	* queryCache.clear()
	* ```
	*/
	clear() {
		notifyManager.batch(() => {
			this.getAll().forEach((query) => {
				this.remove(query);
			});
		});
	}
	/**
	* Returns the `Query` instance stored under the given `queryHash`, or `undefined` if none
	* exists. Unlike {@link QueryCache#find}, this looks up by the already-computed hash rather
	* than by `QueryFilters`. Used by plugins (e.g. broadcast/hydration) that already have a hash
	* to look up directly.
	* @param queryHash - The hash of the query to look up.
	* @returns The query stored under the hash, or `undefined`.
	* @example
	* ```ts
	* const queryCache = queryClient.getQueryCache()
	* const queryHash = hashKey(['posts'])
	*
	* const query = queryCache.get(queryHash)
	* ```
	*/
	get(queryHash) {
		return this.#queries.get(queryHash);
	}
	/**
	* Returns all queries within the cache.
	* @returns Every query in the cache.
	* @example
	* ```ts
	* const queryCache = queryClient.getQueryCache()
	*
	* const queries = queryCache.getAll()
	* ```
	*/
	getAll() {
		return [...this.#queries.values()];
	}
	/**
	* A slightly more advanced method that can be used to get an existing query instance from the
	* cache. This instance not only contains all the state for the query, but all of the instances,
	* and underlying guts of the query as well. If the query does not exist, `undefined` is
	* returned.
	*
	* This is not typically needed for most applications, but can come in handy when needing more
	* information about a query in rare scenarios (e.g. looking at `query.state.dataUpdatedAt` to
	* decide whether a query is fresh enough to be used as an initial value).
	* @param filters - The filters to match, including the required `queryKey`. `exact` defaults to
	* `true`.
	* @returns The first matching query, or `undefined`.
	* @see {@link QueryCache#findAll}
	* @example
	* ```ts
	* const queryCache = queryClient.getQueryCache()
	*
	* const query = queryCache.find({ queryKey: ['posts'] })
	* ```
	*/
	find(filters) {
		const defaultedFilters = {
			exact: true,
			...filters
		};
		return this.getAll().find((query) => matchQuery(defaultedFilters, query));
	}
	/**
	* An even more advanced method that can be used to get existing query instances from the cache
	* that partially match a query key. If no queries match, an empty array is returned.
	*
	* This is not typically needed for most applications, but can come in handy when needing more
	* information about queries in rare scenarios.
	* @param filters - The filters to match. Without filters, every query is returned.
	* @returns The matching queries.
	* @see {@link QueryCache#find}
	* @example
	* ```ts
	* const queryCache = queryClient.getQueryCache()
	*
	* const queries = queryCache.findAll({ queryKey: ['posts'] })
	* ```
	*/
	findAll(filters = {}) {
		const queries = this.getAll();
		return Object.keys(filters).length > 0 ? queries.filter((query) => matchQuery(filters, query)) : queries;
	}
	/**
	* Notifies every cache listener of an event, in one batch.
	* @internal
	* @param event - The event passed to every listener.
	*/
	notify(event) {
		notifyManager.batch(() => {
			this.listeners.forEach((listener) => {
				listener(event);
			});
		});
	}
	/**
	* Calls {@link Query#onFocus} on every cached query, in one batch.
	* @internal
	*/
	onFocus() {
		notifyManager.batch(() => {
			this.getAll().forEach((query) => {
				query.onFocus();
			});
		});
	}
	/**
	* Calls {@link Query#onOnline} on every cached query, in one batch.
	* @internal
	*/
	onOnline() {
		notifyManager.batch(() => {
			this.getAll().forEach((query) => {
				query.onOnline();
			});
		});
	}
};
// node_modules/@tanstack/query-core/build/modern/queryClient.js
/**
* `QueryClient` is used to interact with a cache of queries and mutations. It owns a
* `QueryCache` and a `MutationCache` (creating default ones if none are passed in) and holds
* the default options that are applied to queries and mutations created through it.
* @example
* ```ts
* const queryClient = new QueryClient({
*   defaultOptions: {
*     queries: {
*       staleTime: Infinity,
*     },
*   },
* })
*
* await queryClient.query({ queryKey: ['posts'], queryFn: fetchPosts })
* ```
*/
var QueryClient = class {
	#queryCache;
	#mutationCache;
	#defaultOptions;
	#queryDefaults;
	#mutationDefaults;
	#mountCount;
	#unsubscribeFocus;
	#unsubscribeOnline;
	constructor(config = {}) {
		this.#queryCache = config.queryCache || new QueryCache();
		this.#mutationCache = config.mutationCache || new MutationCache();
		this.#defaultOptions = config.defaultOptions || {};
		this.#queryDefaults = /* @__PURE__ */ new Map();
		this.#mutationDefaults = /* @__PURE__ */ new Map();
		this.#mountCount = 0;
	}
	/**
	* Called by a framework adapter's `QueryClientProvider`-equivalent when it mounts, to start
	* listening for focus/online events and resume paused mutations. Ref-counted via an internal
	* mount count, so nested or multiple providers sharing the same `QueryClient` don't tear down
	* the shared listeners until the last one unmounts.
	*/
	mount() {
		this.#mountCount++;
		if (this.#mountCount !== 1) return;
		this.#unsubscribeFocus = focusManager.subscribe(async (focused) => {
			if (focused) {
				await this.resumePausedMutations();
				this.#queryCache.onFocus();
			}
		});
		this.#unsubscribeOnline = onlineManager.subscribe(async (online) => {
			if (online) {
				await this.resumePausedMutations();
				this.#queryCache.onOnline();
			}
		});
	}
	/**
	* The inverse of {@link QueryClient#mount} — called by a framework adapter's
	* `QueryClientProvider`-equivalent when it unmounts. Only tears down the focus/online
	* listeners once the mount count returns to `0`.
	*/
	unmount() {
		this.#mountCount--;
		if (this.#mountCount !== 0) return;
		this.#unsubscribeFocus?.();
		this.#unsubscribeFocus = void 0;
		this.#unsubscribeOnline?.();
		this.#unsubscribeOnline = void 0;
	}
	/**
	* Returns the number of queries in the cache that are currently fetching, optionally
	* matching a set of filters. This includes background-fetching, loading new pages, and
	* loading more infinite query results.
	* @param filters - Narrows down which fetching queries are counted. Without filters, every
	* fetching query is counted.
	* @returns The number of matching queries whose `fetchStatus` is `'fetching'`.
	* @example
	* ```ts
	* if (queryClient.isFetching()) {
	*   console.log('At least one query is fetching!')
	* }
	* ```
	*/
	isFetching(filters) {
		return this.#queryCache.findAll({
			...filters,
			fetchStatus: "fetching"
		}).length;
	}
	/**
	* Returns the number of mutations in the cache that are currently pending, optionally
	* matching a set of filters.
	* @param filters - Narrows down which pending mutations are counted. Without filters, every
	* pending mutation is counted.
	* @returns The number of matching mutations whose `status` is `'pending'`.
	* @example
	* ```ts
	* if (queryClient.isMutating()) {
	*   console.log('At least one mutation is pending!')
	* }
	* ```
	*/
	isMutating(filters) {
		return this.#mutationCache.findAll({
			...filters,
			status: "pending"
		}).length;
	}
	/**
	* Imperative (non-reactive) way to retrieve data for a QueryKey.
	* Should only be used in callbacks or functions where reading the latest data is necessary, e.g. for optimistic updates.
	*
	* Hint: Do not use this function inside a component, because it won't receive updates.
	* Use `useQuery` to create a `QueryObserver` that subscribes to changes.
	* @param queryKey - The query key of the query to read.
	* @returns The cached data for the query, or `undefined` if no query with this key has been observed yet.
	* @see {@link QueryClient#getQueriesData}
	*/
	getQueryData(queryKey) {
		const options = this.defaultQueryOptions({ queryKey });
		return this.#queryCache.get(options.queryHash)?.state.data;
	}
	/**
	* Returns the cached data of a query, or fetches it if there is none. With `revalidateIfStale`,
	* stale cached data is also refetched in the background.
	* @param options - The query options. If the query has no cached data yet, it is fetched with
	* these options.
	* @returns A promise that resolves to the cached data, or to the fetched data if nothing was
	* cached yet.
	* @deprecated Use queryClient.query({ ...options, staleTime: 'static' }) instead. This method will be removed in the next major version.
	*/
	ensureQueryData(options) {
		const defaultedOptions = this.defaultQueryOptions(options);
		const query = this.#queryCache.build(this, defaultedOptions);
		const cachedData = query.state.data;
		if (cachedData === void 0) return this.fetchQuery(options);
		if (options.revalidateIfStale && query.isStaleByTime(resolveQueryValue(defaultedOptions.staleTime, query))) this.prefetchQuery(defaultedOptions);
		return Promise.resolve(cachedData);
	}
	/**
	* Imperative (non-reactive) way to retrieve the cached data of multiple queries at once.
	* Only queries matching the given filters are returned; if none match, an empty array is
	* returned.
	*
	* Because the matched queries can hold data of different shapes (e.g. a broad filter can match
	* queries with unrelated data types), the `TQueryFnData` generic defaults to `unknown` rather
	* than being inferred. Passing a more specific type is a convenience for call sites that know
	* every matched query holds the same shape — it is not checked against the actual cache
	* contents.
	* @param filters - The filters that select which queries to read.
	* @returns An array of query key and data pairs. The data is `undefined` for a query with no cached data.
	* @see {@link QueryClient#getQueryData}
	* @example
	* ```ts
	* const data = queryClient.getQueriesData({ queryKey: ['posts'] })
	* ```
	*/
	getQueriesData(filters) {
		return this.#queryCache.findAll(filters).map(({ queryKey, state }) => {
			return [queryKey, state.data];
		});
	}
	/**
	* Synchronous way to immediately update a query's cached data. If the updater (or the value
	* passed) resolves to `undefined`, the cache is left untouched and no query is created;
	* otherwise, if the query does not exist yet, it will be created. To update multiple queries
	* at once by partially matching query keys, use {@link QueryClient#setQueriesData} instead.
	*
	* Updates must be performed immutably: do not mutate `oldData`, or data previously retrieved
	* via {@link QueryClient#getQueryData}, in place.
	* @param queryKey - The query key to set data for.
	* @param updater - Either the new data, or a function that receives the current data (which
	* may be `undefined`) and returns the new data.
	* @param options - Set `updatedAt` to override the timestamp the written data is recorded with.
	* @returns The data that was written, or `undefined` if the updater returned `undefined` — in that case
	* the write is skipped and the cache is left unchanged.
	* @example
	* ```ts
	* queryClient.setQueryData(['posts'], newPosts)
	*
	* // Or, using an updater function that receives the current data:
	* queryClient.setQueryData(['posts'], (oldPosts) => [...oldPosts, newPost])
	* ```
	*/
	setQueryData(queryKey, updater, options) {
		const defaultedOptions = this.defaultQueryOptions({ queryKey });
		const data = functionalUpdate(updater, this.#queryCache.get(defaultedOptions.queryHash)?.state.data);
		if (data === void 0) return;
		return this.#queryCache.build(this, defaultedOptions).setData(data, {
			...options,
			manual: true
		});
	}
	/**
	* Synchronous way to immediately update the cached data of multiple queries at once, using
	* filters or partial query key matching. Only queries that already exist and match the given
	* filters are updated; no new cache entries are created. Internally this calls
	* {@link QueryClient#setQueryData} for each matching query.
	* @param filters - The filters that select which existing queries to update.
	* @param updater - Either the new data, or a function that receives each matched query's current
	* data (which may be `undefined`) and returns the new data.
	* @param options - Set `updatedAt` to override the timestamp the written data is recorded with.
	* @returns One `[queryKey, data]` tuple per matched query, in the same shape and with the same
	* `undefined` case as {@link QueryClient#setQueryData}.
	* @example
	* ```ts
	* queryClient.setQueriesData({ queryKey: ['posts'] }, (oldPosts) =>
	*   oldPosts ? oldPosts.filter((post) => post.id !== deletedId) : oldPosts,
	* )
	* ```
	*/
	setQueriesData(filters, updater, options) {
		return notifyManager.batch(() => this.#queryCache.findAll(filters).map(({ queryKey }) => [queryKey, this.setQueryData(queryKey, updater, options)]));
	}
	/**
	* Imperative (non-reactive) way to retrieve an existing query's state. If the query does not
	* exist, `undefined` is returned.
	* @param queryKey - The query key of the query to read.
	* @returns The query's state, or `undefined` if no query with this key exists.
	* @example
	* ```ts
	* const state = queryClient.getQueryState(['posts'])
	* console.log(state?.dataUpdatedAt)
	* ```
	*/
	getQueryState(queryKey) {
		const options = this.defaultQueryOptions({ queryKey });
		return this.#queryCache.get(options.queryHash)?.state;
	}
	/**
	* Removes queries from the cache that match the given filters. Unlike
	* {@link QueryClient#invalidateQueries} or {@link QueryClient#refetchQueries}, this removes
	* matching queries from the cache instead of refetching them. Without filters, every query in
	* the cache is removed.
	* @param filters - The filters that select which queries to remove. Without filters, every query
	* is removed.
	* @example
	* ```ts
	* queryClient.removeQueries({ queryKey: ['posts'], exact: true })
	* ```
	*/
	removeQueries(filters) {
		const queryCache = this.#queryCache;
		notifyManager.batch(() => {
			queryCache.findAll(filters).forEach((query) => {
				queryCache.remove(query);
			});
		});
	}
	/**
	* Resets queries matching the given filters back to their initial state (e.g. any
	* `initialData`), notifying subscribers rather than removing them. Active queries among the
	* matched set are then refetched, and the returned promise resolves once that refetch settles.
	* @param filters - The filters that select which queries to reset. Without filters, every query
	* is reset.
	* @param options - Passed to the refetch of the active matched queries, e.g. `cancelRefetch` and
	* `throwOnError`.
	* @returns A promise that resolves once the refetch of the active matched queries settles.
	* @example
	* ```ts
	* await queryClient.resetQueries({ queryKey: ['posts'], exact: true })
	* ```
	*/
	resetQueries(filters, options) {
		const queryCache = this.#queryCache;
		return notifyManager.batch(() => {
			const matched = queryCache.findAll(filters);
			const queriesToRefetch = new Set(matched);
			matched.forEach((query) => {
				query.reset();
			});
			return this.refetchQueries({
				type: "active",
				predicate: (query) => queriesToRefetch.has(query)
			}, options);
		});
	}
	/**
	* Cancels outgoing fetches for queries matching the given filters. Most useful when performing
	* optimistic updates, since any outgoing refetch that resolves afterwards would otherwise
	* overwrite the optimistic update. By default (`revert: true`), a cancelled query's data is
	* reverted to its state before the outgoing fetch started.
	*
	* The returned promise never rejects, even if individual cancellations fail.
	* @param filters - The filters that select which queries to cancel. Without filters, every query
	* is cancelled.
	* @param cancelOptions - Passed to each matched query's cancellation. `revert` defaults to
	* `true`.
	* @returns A promise that resolves once every cancellation has settled.
	* @example
	* ```ts
	* await queryClient.cancelQueries({ queryKey: ['posts'], exact: true })
	* ```
	*/
	cancelQueries(filters, cancelOptions = {}) {
		const defaultedCancelOptions = {
			revert: true,
			...cancelOptions
		};
		const promises = notifyManager.batch(() => this.#queryCache.findAll(filters).map((query) => query.cancel(defaultedCancelOptions)));
		return Promise.all(promises).then(noop).catch(noop);
	}
	/**
	* Marks queries matching the given filters as invalidated. Unlike
	* {@link QueryClient#removeQueries}, invalidated queries stay in the cache.
	*
	* Unless `filters.refetchType` is `'none'`, matching queries are then refetched via
	* {@link QueryClient#refetchQueries}, using `filters.refetchType` if set, otherwise
	* `filters.type`, otherwise `'active'`.
	* @param filters - The filters that select which queries to invalidate, plus `refetchType` to
	* control which of them to refetch afterwards. Without filters, every query is invalidated.
	* @param options - Passed to {@link QueryClient#refetchQueries}, e.g. `cancelRefetch` and
	* `throwOnError`.
	* @returns A promise that resolves once the refetch settles, or immediately if `refetchType` is
	* `'none'`.
	* @example
	* ```ts
	* await queryClient.invalidateQueries({ queryKey: ['posts'], refetchType: 'active' })
	* ```
	*/
	invalidateQueries(filters, options = {}) {
		return notifyManager.batch(() => {
			this.#queryCache.findAll(filters).forEach((query) => {
				query.invalidate();
			});
			if (filters?.refetchType === "none") return Promise.resolve();
			return this.refetchQueries({
				...filters,
				type: filters?.refetchType ?? filters?.type ?? "active"
			}, options);
		});
	}
	/**
	* Refetches queries matching the given filters, regardless of whether they are stale. Without
	* filters, every query in the cache is refetched. Queries that are disabled, or static (only
	* have observers with a static `staleTime`), are never refetched.
	*
	* By default (`cancelRefetch: true`), a currently running fetch is cancelled before the new
	* one starts. The returned promise does not reject on individual query failures unless
	* `throwOnError` is `true`.
	*
	* Initially paused fetches do not delay the returned promise. Their later errors are handled
	* even when `throwOnError` is `true`.
	* @param filters - The filters that select which queries to refetch. Without filters, every query
	* in the cache is included.
	* @param options - Set `cancelRefetch` to `false` to keep a running fetch instead of cancelling
	* it, and `throwOnError` to `true` to reject when a refetch that was not initially paused fails.
	* @returns A promise that resolves once all matching refetches that were not initially paused
	* have settled.
	* @example
	* ```ts
	* // refetch all active queries partially matching a query key:
	* await queryClient.refetchQueries({ queryKey: ['posts'], type: 'active' })
	* ```
	*/
	refetchQueries(filters, options = {}) {
		const fetchOptions = {
			...options,
			cancelRefetch: options.cancelRefetch ?? true
		};
		const promises = notifyManager.batch(() => this.#queryCache.findAll(filters).filter((query) => !query.isDisabled() && !query.isStatic()).map((query) => {
			let promise = query.fetch(void 0, fetchOptions);
			const isPaused = query.state.fetchStatus === "paused";
			if (!fetchOptions.throwOnError || isPaused) promise = promise.catch(noop);
			return isPaused ? Promise.resolve() : promise;
		}));
		return Promise.all(promises).then(noop);
	}
	/**
	* Asynchronous method to fetch and cache a query, resolving with the data or throwing with
	* the error.
	*
	* If the query already exists in the cache and its data is not stale (per the given
	* `staleTime`), the cached data is returned without fetching. Otherwise, the query is fetched
	* and the promise resolves once the fetch settles. If a `select` function is provided, it is
	* applied to the data in both cases (cached or freshly fetched) before it is returned.
	*
	* Unlike a reactive observer, retries are disabled by default here (`retry: false`) unless
	* explicitly configured, since there is no component to catch a thrown error and retry through
	* re-render.
	*
	* The accepted options are `QueryObserverOptions` minus the fields that only make sense for a
	* reactive observer — `enabled`, `refetchInterval`, `refetchIntervalInBackground`,
	* `refetchOnWindowFocus`, `refetchOnReconnect`, `refetchOnMount`, `retryOnMount`,
	* `notifyOnChangeProps`, `throwOnError`, `suspense`, and `placeholderData` are not part of this
	* method's options.
	*
	* This method replaces the deprecated `fetchQuery`, and — combined with
	* `{ staleTime: 'static' }` — the deprecated `ensureQueryData`.
	* @param options - The query options, including the `queryKey` and the `queryFn` used if the
	* query needs to fetch.
	* @returns A promise that resolves to the data, or to the result of `select` if provided. It
	* rejects with the error from the fetch or from `select`.
	* @example
	* ```ts
	* try {
	*   const data = await queryClient.query({ queryKey, queryFn, staleTime: 10000 })
	* } catch (error) {
	*   console.log(error)
	* }
	* ```
	*/
	async query(options) {
		const defaultedOptions = this.defaultQueryOptions(options);
		if (defaultedOptions.retry === void 0) defaultedOptions.retry = false;
		const query = this.#queryCache.build(this, defaultedOptions);
		const queryData = query.isStaleByTime(resolveQueryValue(defaultedOptions.staleTime, query)) ? await query.fetch(defaultedOptions) : query.state.data;
		const select = defaultedOptions.select;
		if (select) return select(queryData);
		return queryData;
	}
	/**
	* Fetches and caches a query, or returns its cached data if it isn't stale. Unlike in observers,
	* the fetch isn't retried unless `retry` is set.
	* @param options - The query options, including the `queryKey` and the `queryFn` used if the
	* query needs to fetch.
	* @returns A promise that resolves to the cached or fetched data, or rejects with the fetch
	* error.
	* @deprecated Use queryClient.query(options) instead. This method will be removed in the next major version.
	*/
	fetchQuery(options) {
		const defaultedOptions = this.defaultQueryOptions(options);
		if (defaultedOptions.retry === void 0) defaultedOptions.retry = false;
		const query = this.#queryCache.build(this, defaultedOptions);
		return query.isStaleByTime(resolveQueryValue(defaultedOptions.staleTime, query)) ? query.fetch(defaultedOptions) : Promise.resolve(query.state.data);
	}
	/**
	* Fetches and caches a query like {@link QueryClient#fetchQuery}, but ignores the result and any
	* error.
	* @param options - The query options, including the `queryKey` and the `queryFn` used if the
	* query needs to fetch.
	* @returns A promise that resolves once the fetch settles. It never rejects.
	* @deprecated Use queryClient.query(options) instead. You can swallow errors with `.catch(noop)`. This method will be removed in the next major version.
	*/
	prefetchQuery(options) {
		return this.fetchQuery(options).then(noop).catch(noop);
	}
	/**
	* Asynchronous method to fetch and cache an infinite query, resolving with an
	* {@link InfiniteData} object or throwing with the error.
	*
	* Requires `initialPageParam` and `getNextPageParam`. Use `pages` to specify how many
	* pages to fetch. If you omit `pages`, the client fetches up to the number of cached
	* pages, or one page if the cache has no pages.
	*
	* This method replaces the deprecated `fetchInfiniteQuery`, and — combined with
	* `{ staleTime: 'static' }` — the deprecated `ensureInfiniteQueryData`.
	* @param options - The query to fetch and the options that control which pages to fetch.
	* @returns A promise that resolves to the {@link InfiniteData}, or to the result of `select` if
	* provided. It rejects with the error from the fetch or from `select`.
	* @example
	* ```ts
	* try {
	*   const data = await queryClient.infiniteQuery({
	*     queryKey,
	*     queryFn,
	*     initialPageParam: 0,
	*     getNextPageParam: (lastPage) => lastPage.nextCursor,
	*   })
	*   console.log(data.pages)
	* } catch (error) {
	*   console.log(error)
	* }
	* ```
	*/
	infiniteQuery(options) {
		options._type = "infinite";
		return this.query(options);
	}
	/**
	* Fetches and caches an infinite query, or returns its cached data if it isn't stale.
	* @param options - The infinite query options, including `initialPageParam` and `getNextPageParam`.
	* @returns A promise that resolves to the cached or fetched {@link InfiniteData}, or rejects with
	* the fetch error.
	* @deprecated Use queryClient.infiniteQuery(options) instead. This method will be removed in the next major version.
	*/
	fetchInfiniteQuery(options) {
		options._type = "infinite";
		return this.fetchQuery(options);
	}
	/**
	* Fetches and caches an infinite query like {@link QueryClient#fetchInfiniteQuery}, but ignores
	* the result and any error.
	* @param options - The infinite query options, including `initialPageParam` and `getNextPageParam`.
	* @returns A promise that resolves once the fetch settles. It never rejects.
	* @deprecated Use queryClient.infiniteQuery(options) instead. You can swallow errors with `.catch(noop)`. This method will be removed in the next major version.
	*/
	prefetchInfiniteQuery(options) {
		return this.fetchInfiniteQuery(options).then(noop).catch(noop);
	}
	/**
	* Returns the cached data of an infinite query, or fetches it if there is none. With
	* `revalidateIfStale`, stale cached data is also refetched in the background.
	* @param options - The infinite query options, including `initialPageParam` and `getNextPageParam`.
	* @returns A promise that resolves to the cached {@link InfiniteData}, or to the fetched data if
	* nothing was cached yet.
	* @deprecated Use queryClient.infiniteQuery({ ...options, staleTime: 'static' }) instead. This method will be removed in the next major version.
	*/
	ensureInfiniteQueryData(options) {
		options._type = "infinite";
		return this.ensureQueryData(options);
	}
	/**
	* Resumes mutations that were paused because there was no network connection. Does nothing
	* (resolving immediately) if the client is currently offline.
	* @returns A promise that resolves once the resumed mutations have settled.
	* @example
	* ```ts
	* import { QueryClient } from '@tanstack/query-core'
	*
	* const queryClient = new QueryClient()
	* await queryClient.resumePausedMutations()
	* ```
	*/
	resumePausedMutations() {
		if (onlineManager.isOnline()) return this.#mutationCache.resumePausedMutations();
		return Promise.resolve();
	}
	/**
	* Returns the query cache this client is connected to.
	* @returns The {@link QueryCache} instance.
	* @example
	* ```ts
	* import { QueryClient } from '@tanstack/query-core'
	*
	* const queryClient = new QueryClient()
	* const queryCache = queryClient.getQueryCache()
	* const queries = queryCache.findAll({ queryKey: ['posts'] })
	* ```
	*/
	getQueryCache() {
		return this.#queryCache;
	}
	/**
	* Returns the mutation cache this client is connected to.
	* @returns The {@link MutationCache} instance.
	* @example
	* ```ts
	* import { QueryClient } from '@tanstack/query-core'
	*
	* const queryClient = new QueryClient()
	* const mutationCache = queryClient.getMutationCache()
	* const mutations = mutationCache.findAll({ status: 'pending' })
	* ```
	*/
	getMutationCache() {
		return this.#mutationCache;
	}
	/**
	* Returns the default options that were set when creating the client, or via
	* {@link QueryClient#setDefaultOptions}.
	* @returns The client's current default options.
	* @example
	* ```ts
	* import { QueryClient } from '@tanstack/query-core'
	*
	* const queryClient = new QueryClient()
	* const defaultOptions = queryClient.getDefaultOptions()
	* ```
	*/
	getDefaultOptions() {
		return this.#defaultOptions;
	}
	/**
	* Dynamically sets the default options for this client, overwriting any previously defined
	* default options.
	* @param options - The new default options for queries and mutations.
	* @see {@link QueryClient#getDefaultOptions}
	* @example
	* ```ts
	* import { QueryClient } from '@tanstack/query-core'
	*
	* const queryClient = new QueryClient()
	* queryClient.setDefaultOptions({
	*   queries: {
	*     staleTime: Infinity,
	*   },
	* })
	* ```
	*/
	setDefaultOptions(options) {
		this.#defaultOptions = options;
	}
	/**
	* Sets default options for queries whose query key partially matches the given `queryKey`.
	*
	* If several registered query defaults match a given query key, they are merged together in
	* registration order by {@link QueryClient#getQueryDefaults}, so register defaults from the
	* most generic key to the least generic one — more specific defaults should be registered
	* after more generic ones so they take precedence.
	* @param queryKey - The query key that query keys are partially matched against.
	* @param options - The default options applied to matching queries.
	* @example
	* ```ts
	* queryClient.setQueryDefaults(['posts'], { queryFn: fetchPosts })
	*
	* await queryClient.query({ queryKey: ['posts'] })
	* ```
	*/
	setQueryDefaults(queryKey, options) {
		this.#queryDefaults.set(hashKey(queryKey), {
			queryKey,
			defaultOptions: options
		});
	}
	/**
	* Returns the default options registered for queries whose query key partially matches the
	* given `queryKey`, via {@link QueryClient#setQueryDefaults}. If multiple registered defaults
	* match, they are merged together in registration order.
	* @param queryKey - The query key to look up registered defaults for.
	* @returns The merged default options of every registration that matches, or an empty object if
	* none match.
	* @example
	* ```ts
	* const defaultOptions = queryClient.getQueryDefaults(['posts'])
	* ```
	*/
	getQueryDefaults(queryKey) {
		const defaults = [...this.#queryDefaults.values()];
		const result = {};
		defaults.forEach((queryDefault) => {
			if (partialMatchKey(queryKey, queryDefault.queryKey)) Object.assign(result, queryDefault.defaultOptions);
		});
		return result;
	}
	/**
	* Sets default options for mutations whose mutation key partially matches the given
	* `mutationKey`. As with {@link QueryClient#setQueryDefaults}, the order of registration
	* matters when several registered defaults match the same mutation key.
	* @param mutationKey - The mutation key that mutation keys are partially matched against.
	* @param options - The default options applied to matching mutations.
	* @see {@link QueryClient#getMutationDefaults}
	* @example
	* ```ts
	* queryClient.setMutationDefaults(['addPost'], { mutationFn: addPost })
	* ```
	*/
	setMutationDefaults(mutationKey, options) {
		this.#mutationDefaults.set(hashKey(mutationKey), {
			mutationKey,
			defaultOptions: options
		});
	}
	/**
	* Returns the default options registered for mutations whose mutation key partially matches
	* the given `mutationKey`, via {@link QueryClient#setMutationDefaults}. If multiple registered
	* defaults match, they are merged together in registration order.
	* @param mutationKey - The mutation key to look up registered defaults for.
	* @returns The merged default options of every registration that matches, or an empty object if
	* none match.
	* @example
	* ```ts
	* const defaultOptions = queryClient.getMutationDefaults(['addPost'])
	* ```
	*/
	getMutationDefaults(mutationKey) {
		const defaults = [...this.#mutationDefaults.values()];
		const result = {};
		defaults.forEach((queryDefault) => {
			if (partialMatchKey(mutationKey, queryDefault.mutationKey)) Object.assign(result, queryDefault.defaultOptions);
		});
		return result;
	}
	/**
	* Called by framework adapters (e.g. inside `useQuery`) to resolve the options passed by the
	* caller into their final, defaulted form: merging the client's own `defaultOptions.queries`,
	* then `queryClient.setQueryDefaults` for the given `queryKey`, then the caller's options on
	* top. A no-op if the options are already defaulted (`_defaulted: true`).
	* @param options - The query options passed by the caller.
	* @returns The defaulted options, with `queryHash` and dependent defaults (e.g.
	* `refetchOnReconnect`) filled in.
	*/
	defaultQueryOptions(options) {
		if (options._defaulted) return options;
		const defaultedOptions = {
			...this.#defaultOptions.queries,
			...this.getQueryDefaults(options.queryKey),
			...options,
			_defaulted: true
		};
		if (!defaultedOptions.queryHash) defaultedOptions.queryHash = hashQueryKeyByOptions(defaultedOptions.queryKey, defaultedOptions);
		if (defaultedOptions.refetchOnReconnect === void 0) defaultedOptions.refetchOnReconnect = defaultedOptions.networkMode !== "always";
		if (defaultedOptions.throwOnError === void 0) defaultedOptions.throwOnError = !!defaultedOptions.suspense;
		if (!defaultedOptions.networkMode && defaultedOptions.persister) defaultedOptions.networkMode = "offlineFirst";
		if (defaultedOptions.queryFn === skipToken) defaultedOptions.enabled = false;
		return defaultedOptions;
	}
	/**
	* The mutation counterpart of {@link QueryClient#defaultQueryOptions}. Called by framework
	* adapters (e.g. inside `useMutation`) to merge the client's `defaultOptions.mutations`, then
	* `queryClient.setMutationDefaults` for the given `mutationKey`, then the caller's options on
	* top. A no-op if the options are already defaulted (`_defaulted: true`).
	* @param options - The mutation options passed by the caller.
	* @returns The defaulted options.
	*/
	defaultMutationOptions(options) {
		if (options?._defaulted) return options;
		return {
			...this.#defaultOptions.mutations,
			...options?.mutationKey && this.getMutationDefaults(options.mutationKey),
			...options,
			_defaulted: true
		};
	}
	/**
	* Clears both the query cache and the mutation cache this client is connected to.
	* This clears their garbage collection timers and cancels in-flight query fetches.
	* Running mutations continue to execute.
	* @example
	* ```ts
	* import { QueryClient } from '@tanstack/query-core'
	*
	* const queryClient = new QueryClient()
	* queryClient.clear()
	* ```
	*/
	clear() {
		this.#queryCache.clear();
		this.#mutationCache.clear();
	}
};
// firebase-applet-config.json
var import_client = require_client();
var firebase_applet_config_default = {
	projectId: "isentropic-doodad-vdrm3",
	appId: "1:498994015788:web:83d9267952e47a1911ab89",
	apiKey: "AIzaSyC6-yqPUvRa1FB3MANPWxS6860Sq3MKd9Y",
	authDomain: "isentropic-doodad-vdrm3.firebaseapp.com",
	firestoreDatabaseId: "ai-studio-flashdown-957cb154-3e09-45ef-9deb-17a6e9b221ec",
	storageBucket: "isentropic-doodad-vdrm3.firebasestorage.app",
	messagingSenderId: "498994015788",
	measurementId: "",
	oAuthClientId: "498994015788-cu5ufsko805gh3ueqb9s9olcp6kinjqb.apps.googleusercontent.com",
	recaptchaSiteKey: ""
};
// src/services/firebase.ts
var app = initializeApp(firebase_applet_config_default);
var db = getFirestore(app, firebase_applet_config_default.firestoreDatabaseId);
var auth = getAuth(app);
var googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
var OperationType = /* @__PURE__ */ function(OperationType) {
	OperationType["CREATE"] = "create";
	OperationType["UPDATE"] = "update";
	OperationType["DELETE"] = "delete";
	OperationType["LIST"] = "list";
	OperationType["GET"] = "get";
	OperationType["WRITE"] = "write";
	return OperationType;
}({});
function handleFirestoreError(error, operationType, path) {
	const errInfo = {
		error: error instanceof Error ? error.message : String(error),
		authInfo: {
			userId: auth.currentUser?.uid,
			email: auth.currentUser?.email,
			emailVerified: auth.currentUser?.emailVerified,
			isAnonymous: auth.currentUser?.isAnonymous,
			tenantId: auth.currentUser?.tenantId,
			providerInfo: auth.currentUser?.providerData?.map((provider) => ({
				providerId: provider.providerId,
				email: provider.email
			})) || []
		},
		operationType,
		path
	};
	console.error("Firestore Error: ", JSON.stringify(errInfo));
	throw new Error(JSON.stringify(errInfo));
}
async function testConnection() {
	try {
		await getDocFromServer(doc(db, "test", "connection"));
	} catch (error) {
		if (error instanceof Error && error.message.includes("the client is offline")) console.error("Please check your Firebase configuration.");
	}
}
testConnection();
async function signInWithGoogle() {
	return signInWithPopup(auth, googleProvider);
}
async function signOutUser() {
	return signOut(auth);
}
function sanitizeId(rawId) {
	return rawId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128) || `id_${Date.now()}`;
}
async function ensureUserProfile(uid, email, displayName, photoURL, settings) {
	const safeUid = sanitizeId(uid);
	const path = `users/${safeUid}`;
	const ref = doc(db, "users", safeUid);
	try {
		if (!(await getDoc(ref)).exists()) await setDoc(ref, {
			uid: safeUid,
			email: email.slice(0, 200),
			displayName: (displayName || "FlashDown User").slice(0, 120),
			photoURL: (photoURL || "").slice(0, 500),
			wifiOnly: settings.wifiOnly,
			mobileDataWarning: settings.mobileDataWarning,
			maxConcurrentDownloads: Math.min(6, Math.max(1, settings.maxConcurrentDownloads)),
			defaultVideoQuality: settings.defaultVideoQuality,
			defaultAudioQuality: settings.defaultAudioQuality,
			autoDetectClipboard: settings.autoDetectClipboard,
			autoDownloadSharedLinks: settings.autoDownloadSharedLinks,
			theme: settings.theme,
			language: settings.language.slice(0, 16),
			notificationsEnabled: settings.notificationsEnabled,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, "write", path);
	}
}
async function syncUserSettingsToFirestore(uid, settings) {
	const safeUid = sanitizeId(uid);
	const path = `users/${safeUid}`;
	try {
		await updateDoc(doc(db, "users", safeUid), {
			wifiOnly: settings.wifiOnly,
			mobileDataWarning: settings.mobileDataWarning,
			maxConcurrentDownloads: Math.min(6, Math.max(1, settings.maxConcurrentDownloads)),
			defaultVideoQuality: settings.defaultVideoQuality,
			defaultAudioQuality: settings.defaultAudioQuality,
			autoDetectClipboard: settings.autoDetectClipboard,
			autoDownloadSharedLinks: settings.autoDownloadSharedLinks,
			theme: settings.theme,
			language: settings.language.slice(0, 16),
			notificationsEnabled: settings.notificationsEnabled,
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, "update", path);
	}
}
async function syncDownloadRecordToFirestore(uid, item) {
	const safeUid = sanitizeId(uid);
	const safeId = sanitizeId(item.id);
	const path = `users/${safeUid}/downloads/${safeId}`;
	try {
		await setDoc(doc(db, "users", safeUid, "downloads", safeId), {
			id: safeId,
			userId: safeUid,
			title: item.title.slice(0, 240) || "Downloaded Media",
			url: item.sourceUrl.slice(0, 2048),
			platform: item.platform,
			format: item.format.slice(0, 24),
			quality: item.quality.slice(0, 32),
			mimeType: item.mimeType.slice(0, 100),
			sizeBytes: Math.max(0, Math.round(item.sizeBytes)),
			durationSec: Math.max(0, Math.round(item.durationSec)),
			thumbnailUrl: (item.thumbnailUrl || "").slice(0, 1024),
			status: "completed",
			isFavorite: Boolean(item.isFavorite),
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, "create", path);
	}
}
async function toggleFirestoreFavorite(uid, downloadId, isFavorite) {
	const safeUid = sanitizeId(uid);
	const safeId = sanitizeId(downloadId);
	const path = `users/${safeUid}/downloads/${safeId}`;
	try {
		await updateDoc(doc(db, "users", safeUid, "downloads", safeId), {
			isFavorite,
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, "update", path);
	}
}
async function deleteFirestoreDownload(uid, downloadId) {
	const safeUid = sanitizeId(uid);
	const safeId = sanitizeId(downloadId);
	const path = `users/${safeUid}/downloads/${safeId}`;
	try {
		await deleteDoc(doc(db, "users", safeUid, "downloads", safeId));
	} catch (error) {
		handleFirestoreError(error, "delete", path);
	}
}
async function syncPlaylistToFirestore(uid, playlist) {
	const safeUid = sanitizeId(uid);
	const safeId = sanitizeId(playlist.id);
	const path = `users/${safeUid}/playlists/${safeId}`;
	try {
		const ref = doc(db, "users", safeUid, "playlists", safeId);
		const snap = await getDoc(ref);
		const boundedIds = playlist.itemIds.slice(0, 100).map((id) => sanitizeId(id));
		if (!snap.exists()) await setDoc(ref, {
			id: safeId,
			userId: safeUid,
			name: playlist.name.slice(0, 80) || "Playlist",
			itemIds: boundedIds,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		else await updateDoc(ref, {
			name: playlist.name.slice(0, 80) || "Playlist",
			itemIds: boundedIds,
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, "write", path);
	}
}
async function getFirestoreRuntimeConfig() {
	const path = "appConfig/runtime";
	try {
		const snap = await getDocFromServer(doc(db, "appConfig", "runtime"));
		if (!snap.exists()) return null;
		const raw = snap.data();
		return {
			maintenanceMode: Boolean(raw.maintenanceMode),
			rateLimitPerMinute: typeof raw.rateLimitPerMinute === "number" ? raw.rateLimitPerMinute : 60,
			maxFileSizeMb: typeof raw.maxFileSizeMb === "number" ? raw.maxFileSizeMb : 500,
			liveHostingUrl: typeof raw.liveHostingUrl === "string" && /^https:\/\/[^\s]+$/i.test(raw.liveHostingUrl) ? raw.liveHostingUrl.replace(/\/+$/, "") : void 0,
			updatedBy: typeof raw.updatedBy === "string" ? raw.updatedBy : void 0
		};
	} catch (error) {
		if (error instanceof Error && error.message.includes("the client is offline")) return null;
		handleFirestoreError(error, "get", path);
	}
}
async function saveFirestoreRuntimeConfig(updatedByEmail, config) {
	const path = "appConfig/runtime";
	const cleanedUrl = config.liveHostingUrl?.trim().replace(/\/+$/, "");
	const safeRate = Math.min(1e3, Math.max(5, Math.round(config.rateLimitPerMinute)));
	const safeMaxMb = Math.min(2048, Math.max(10, Math.round(config.maxFileSizeMb)));
	const payload = {
		maintenanceMode: Boolean(config.maintenanceMode),
		rateLimitPerMinute: safeRate,
		maxFileSizeMb: safeMaxMb,
		updatedBy: (updatedByEmail || "admin").slice(0, 128),
		updatedAt: serverTimestamp()
	};
	if (cleanedUrl && /^https:\/\/[^\s]+$/i.test(cleanedUrl)) payload.liveHostingUrl = cleanedUrl.slice(0, 500);
	try {
		await setDoc(doc(db, "appConfig", "runtime"), payload);
	} catch (error) {
		handleFirestoreError(error, "write", path);
	}
}
async function deleteCurrentUserAccountAndData() {
	const user = auth.currentUser;
	if (!user) return;
	const safeUid = sanitizeId(user.uid);
	try {
		const batch = writeBatch(db);
		(await getDocs(collection(db, "users", safeUid, "downloads"))).forEach((d) => batch.delete(d.ref));
		(await getDocs(collection(db, "users", safeUid, "playlists"))).forEach((p) => batch.delete(p.ref));
		batch.delete(doc(db, "users", safeUid));
		await batch.commit();
		await deleteUser(user);
	} catch (error) {
		handleFirestoreError(error, "delete", `users/${safeUid}`);
	}
}
// node_modules/idb/build/index.js
var instanceOfAny = (object, constructors) => constructors.some((c) => object instanceof c);
var idbProxyableTypes;
var cursorAdvanceMethods;
function getIdbProxyableTypes() {
	return idbProxyableTypes || (idbProxyableTypes = [
		IDBIndex,
		IDBObjectStore,
		IDBCursor,
		IDBDatabase,
		IDBTransaction
	]);
}
function getCursorAdvanceMethods() {
	return cursorAdvanceMethods || (cursorAdvanceMethods = [
		"advance",
		"continue",
		"continuePrimaryKey"
	].map((method) => IDBCursor.prototype[method]));
}
var transactionDoneMap = /* @__PURE__ */ new WeakMap();
var transformCache = /* @__PURE__ */ new WeakMap();
var reverseTransformCache = /* @__PURE__ */ new WeakMap();
function promisifyRequest(request) {
	const promise = new Promise((resolve, reject) => {
		const unlisten = () => {
			request.removeEventListener("success", success);
			request.removeEventListener("error", error);
		};
		const success = () => {
			resolve(wrap(request.result));
			unlisten();
		};
		const error = () => {
			reject(request.error);
			unlisten();
		};
		request.addEventListener("success", success);
		request.addEventListener("error", error);
	});
	reverseTransformCache.set(promise, request);
	return promise;
}
function cacheDonePromiseForTransaction(tx) {
	if (transactionDoneMap.has(tx)) return;
	const done = new Promise((resolve, reject) => {
		const unlisten = () => {
			tx.removeEventListener("complete", complete);
			tx.removeEventListener("error", error);
			tx.removeEventListener("abort", error);
		};
		const complete = () => {
			resolve();
			unlisten();
		};
		const error = () => {
			reject(tx.error || new DOMException("AbortError", "AbortError"));
			unlisten();
		};
		tx.addEventListener("complete", complete);
		tx.addEventListener("error", error);
		tx.addEventListener("abort", error);
	});
	transactionDoneMap.set(tx, done);
}
var idbProxyTraps = {
	get(target, prop, receiver) {
		if (target instanceof IDBTransaction) {
			if (prop === "done") return transactionDoneMap.get(target);
			if (prop === "store") return receiver.objectStoreNames[1] ? void 0 : receiver.objectStore(receiver.objectStoreNames[0]);
		}
		return wrap(target[prop]);
	},
	set(target, prop, value) {
		target[prop] = value;
		return true;
	},
	has(target, prop) {
		if (target instanceof IDBTransaction && (prop === "done" || prop === "store")) return true;
		return prop in target;
	}
};
function replaceTraps(callback) {
	idbProxyTraps = callback(idbProxyTraps);
}
function wrapFunction(func) {
	if (getCursorAdvanceMethods().includes(func)) return function(...args) {
		func.apply(unwrap(this), args);
		return wrap(this.request);
	};
	return function(...args) {
		return wrap(func.apply(unwrap(this), args));
	};
}
function transformCachableValue(value) {
	if (typeof value === "function") return wrapFunction(value);
	if (value instanceof IDBTransaction) cacheDonePromiseForTransaction(value);
	if (instanceOfAny(value, getIdbProxyableTypes())) return new Proxy(value, idbProxyTraps);
	return value;
}
function wrap(value) {
	if (value instanceof IDBRequest) return promisifyRequest(value);
	if (transformCache.has(value)) return transformCache.get(value);
	const newValue = transformCachableValue(value);
	if (!Object.is(newValue, value)) {
		transformCache.set(value, newValue);
		reverseTransformCache.set(newValue, value);
	}
	return newValue;
}
var unwrap = (value) => reverseTransformCache.get(value);
/**
* Open a database.
*
* @param name Name of the database.
* @param version Schema version.
* @param callbacks Additional callbacks.
*/
function openDB(name, version, { blocked, upgrade, blocking, terminated } = {}) {
	const request = indexedDB.open(name, version);
	const openPromise = wrap(request);
	if (upgrade) request.addEventListener("upgradeneeded", (event) => {
		upgrade(wrap(request.result), event.oldVersion, event.newVersion, wrap(request.transaction), event);
	});
	if (blocked) request.addEventListener("blocked", (event) => blocked(event.oldVersion, event.newVersion, event));
	openPromise.then((db) => {
		if (terminated) db.addEventListener("close", () => terminated());
		if (blocking) db.addEventListener("versionchange", (event) => blocking(event.oldVersion, event.newVersion, event));
	}).catch(() => {});
	return openPromise;
}
var readMethods = [
	"get",
	"getKey",
	"getAll",
	"getAllKeys",
	"count"
];
var writeMethods = [
	"put",
	"add",
	"delete",
	"clear"
];
var cachedMethods = {};
function getMethod(target, prop) {
	if (!(target instanceof IDBDatabase && !(prop in target) && typeof prop === "string")) return;
	if (cachedMethods[prop]) return cachedMethods[prop];
	const targetFuncName = prop.replace(/FromIndex$/, "");
	const useIndex = prop !== targetFuncName;
	const isWrite = writeMethods.includes(targetFuncName);
	if (!(targetFuncName in (useIndex ? IDBIndex : IDBObjectStore).prototype) || !(isWrite || readMethods.includes(targetFuncName))) return;
	const method = async function(storeName, ...args) {
		const tx = this.transaction(storeName, isWrite ? "readwrite" : "readonly");
		let target = tx.store;
		if (useIndex) target = target.index(args.shift());
		return (await Promise.all([target[targetFuncName](...args), isWrite && tx.done]))[0];
	};
	return cachedMethods[prop] = method;
}
replaceTraps((oldTraps) => ({
	...oldTraps,
	get: (target, prop, receiver) => getMethod(target, prop) || oldTraps.get(target, prop, receiver),
	has: (target, prop) => !!getMethod(target, prop) || oldTraps.has(target, prop)
}));
var advanceMethodProps = [
	"advance",
	"continue",
	"continuePrimaryKey"
];
var methodMap = {};
var advanceResults = /* @__PURE__ */ new WeakMap();
var ittrProxiedCursorToOriginalProxy = /* @__PURE__ */ new WeakMap();
var cursorIteratorTraps = { get(target, prop) {
	if (!advanceMethodProps.includes(prop)) return target[prop];
	let cachedFunc = methodMap[prop];
	if (!cachedFunc) cachedFunc = methodMap[prop] = function(...args) {
		advanceResults.set(this, ittrProxiedCursorToOriginalProxy.get(this)[prop](...args));
	};
	return cachedFunc;
} };
async function* iterate(...args) {
	let cursor = this;
	if (!(cursor instanceof IDBCursor)) cursor = await cursor.openCursor(...args);
	if (!cursor) return;
	cursor = cursor;
	const proxiedCursor = new Proxy(cursor, cursorIteratorTraps);
	ittrProxiedCursorToOriginalProxy.set(proxiedCursor, cursor);
	reverseTransformCache.set(proxiedCursor, unwrap(cursor));
	while (cursor) {
		yield proxiedCursor;
		cursor = await (advanceResults.get(proxiedCursor) || cursor.continue());
		advanceResults.delete(proxiedCursor);
	}
}
function isIteratorProp(target, prop) {
	return prop === Symbol.asyncIterator && instanceOfAny(target, [
		IDBIndex,
		IDBObjectStore,
		IDBCursor
	]) || prop === "iterate" && instanceOfAny(target, [IDBIndex, IDBObjectStore]);
}
replaceTraps((oldTraps) => ({
	...oldTraps,
	get(target, prop, receiver) {
		if (isIteratorProp(target, prop)) return iterate;
		return oldTraps.get(target, prop, receiver);
	},
	has(target, prop) {
		return isIteratorProp(target, prop) || oldTraps.has(target, prop);
	}
}));
// src/services/indexedDb.ts
var dbPromise = null;
function getDb() {
	if (!dbPromise) dbPromise = openDB("flashdown_db", 1, { upgrade(db) {
		db.createObjectStore("downloads", { keyPath: "id" }).createIndex("by-created", "createdAt");
		db.createObjectStore("trash", { keyPath: "id" });
		db.createObjectStore("vault", { keyPath: "id" });
		db.createObjectStore("playlists", { keyPath: "id" });
		db.createObjectStore("kv");
	} });
	return dbPromise;
}
var DEFAULT_SETTINGS = {
	wifiOnly: false,
	mobileDataWarning: true,
	maxConcurrentDownloads: 3,
	defaultVideoQuality: "720p",
	defaultAudioQuality: "192kbps",
	autoDetectClipboard: true,
	autoDownloadSharedLinks: true,
	theme: "dark",
	language: "en",
	notificationsEnabled: false,
	storageFolderLabel: "Browser App Storage (IndexedDB)"
};
async function saveLocalMedia(item) {
	await (await getDb()).put("downloads", item);
}
async function getAllLocalMedia() {
	return (await (await getDb()).getAll("downloads")).sort((a, b) => b.createdAt - a.createdAt);
}
async function moveMediaToTrash(id) {
	const db = await getDb();
	const item = await db.get("downloads", id);
	if (!item) return;
	const tx = db.transaction(["downloads", "trash"], "readwrite");
	await tx.objectStore("trash").put({
		id: item.id,
		item,
		deletedAt: Date.now()
	});
	await tx.objectStore("downloads").delete(id);
	await tx.done;
}
async function getAllTrash() {
	return (await (await getDb()).getAll("trash")).sort((a, b) => b.deletedAt - a.deletedAt);
}
async function restoreFromTrash(id) {
	const db = await getDb();
	const entry = await db.get("trash", id);
	if (!entry) return null;
	const tx = db.transaction(["downloads", "trash"], "readwrite");
	await tx.objectStore("downloads").put(entry.item);
	await tx.objectStore("trash").delete(id);
	await tx.done;
	return entry.item;
}
async function permanentlyDeleteTrashItem(id) {
	await (await getDb()).delete("trash", id);
}
async function emptyTrash() {
	await (await getDb()).clear("trash");
}
async function clearAllDownloads() {
	await (await getDb()).clear("downloads");
}
async function getVaultItems() {
	return (await (await getDb()).getAll("vault")).sort((a, b) => b.createdAt - a.createdAt);
}
async function addVaultItem(item) {
	await (await getDb()).put("vault", item);
}
async function deleteVaultItem(id) {
	await (await getDb()).delete("vault", id);
}
async function moveDownloadToVault(id) {
	const db = await getDb();
	const item = await db.get("downloads", id);
	if (!item || !item.blob) return null;
	const vaultItem = {
		id: item.id,
		title: item.title,
		mimeType: item.mimeType,
		kind: item.kind,
		sizeBytes: item.sizeBytes,
		durationSec: item.durationSec,
		thumbnailUrl: item.thumbnailUrl,
		createdAt: Date.now(),
		blob: item.blob
	};
	const tx = db.transaction(["downloads", "vault"], "readwrite");
	await tx.objectStore("vault").put(vaultItem);
	await tx.objectStore("downloads").delete(id);
	await tx.done;
	return vaultItem;
}
async function getPlaylists() {
	return (await (await getDb()).getAll("playlists")).sort((a, b) => b.updatedAt - a.updatedAt);
}
async function savePlaylist(playlist) {
	await (await getDb()).put("playlists", playlist);
}
async function deletePlaylist(id) {
	await (await getDb()).delete("playlists", id);
}
async function getLocalSettings() {
	const saved = await (await getDb()).get("kv", "user_settings");
	return {
		...DEFAULT_SETTINGS,
		...saved || {}
	};
}
async function saveLocalSettings(settings) {
	await (await getDb()).put("kv", settings, "user_settings");
}
async function getSearchHistory() {
	const hist = await (await getDb()).get("kv", "search_history");
	return Array.isArray(hist) ? hist : [];
}
async function addSearchHistoryEntry(entry) {
	const clean = entry.trim();
	if (!clean) return getSearchHistory();
	const updated = [clean, ...(await getSearchHistory()).filter((x) => x !== clean)].slice(0, 15);
	await (await getDb()).put("kv", updated, "search_history");
	return updated;
}
async function clearSearchHistory() {
	await (await getDb()).put("kv", [], "search_history");
}
async function getVaultPinHash() {
	const val = await (await getDb()).get("kv", "vault_pin_hash");
	return typeof val === "string" ? val : null;
}
async function setVaultPinHash(hash) {
	await (await getDb()).put("kv", hash, "vault_pin_hash");
}
// src/auth/AuthContext.tsx
var AuthContext = (0, import_react.createContext)(null);
var ADMIN_EMAILS = ["zannatunshuraiya@gmail.com"];
var AuthProvider = ({ children }) => {
	const [user, setUser] = (0, import_react.useState)(null);
	const [isGuest, setIsGuest] = (0, import_react.useState)(true);
	const [authReady, setAuthReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const unsub = onAuthStateChanged(auth, async (nextUser) => {
			setUser(nextUser);
			if (nextUser) {
				setIsGuest(false);
				try {
					const localSettings = await getLocalSettings();
					await ensureUserProfile(nextUser.uid, nextUser.email || "", nextUser.displayName || "FlashDown User", nextUser.photoURL || "", localSettings || DEFAULT_SETTINGS);
				} catch (err) {
					console.error("Failed to ensure user profile:", err);
				}
			} else setIsGuest(true);
			setAuthReady(true);
		});
		return () => unsub();
	}, []);
	const signInGoogle = async () => {
		await signInWithGoogle();
	};
	const continueAsGuest = () => {
		setIsGuest(true);
	};
	const logout = async () => {
		await signOutUser();
		setIsGuest(true);
	};
	const deleteAccount = async () => {
		await deleteCurrentUserAccountAndData();
		setIsGuest(true);
	};
	const getIdToken = async () => {
		if (!auth.currentUser) return null;
		return auth.currentUser.getIdToken();
	};
	const isAdmin = Boolean(user?.email && user.emailVerified && ADMIN_EMAILS.includes(user.email.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value: {
			user,
			isGuest,
			authReady,
			isAdmin,
			signInGoogle,
			continueAsGuest,
			logout,
			deleteAccount,
			getIdToken
		},
		children
	});
};
function useAuth() {
	const ctx = (0, import_react.useContext)(AuthContext);
	if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
	return ctx;
}
// src/config/apiBase.ts
var STORAGE_KEY = "flashdown_api_base_url";
var LEGACY_STALE_HOSTS = [
	"ais-pre-jgknkkj6zrdakx7unylmg6-156055627403.asia-east1.run.app",
	"ais-dev-jgknkkj6zrdakx7unylmg6-156055627403.asia-east1.run.app",
	"ais-pre-nu2pqgc6kwdbykygmteymf-164353226431.asia-east1.run.app",
	"ais-dev-nu2pqgc6kwdbykygmteymf-164353226431.asia-east1.run.app"
];
var DEFAULT_REMOTE_API_BASE = "https://download-er-com.onrender.com";
function isEphemeralPreviewHost(url) {
	const lower = url.trim().toLowerCase();
	return LEGACY_STALE_HOSTS.some((host) => lower.includes(host)) || /^https?:\/\/ais-(dev|pre)-[a-z0-9-]+\.run\.app/i.test(lower);
}
function isNativeCapacitorApp() {
	if (typeof window === "undefined") return false;
	const cap = window.Capacitor;
	return Boolean(cap?.isNativePlatform?.());
}
function getApiBaseUrl() {
	if (typeof window === "undefined") return "";
	if (!isNativeCapacitorApp()) return "";
	try {
		const saved = window.localStorage.getItem(STORAGE_KEY);
		if (saved && /^https?:\/\/.+/i.test(saved.trim())) {
			const cleaned = saved.trim().replace(/\/+$/, "");
			if (isEphemeralPreviewHost(cleaned)) window.localStorage.removeItem(STORAGE_KEY);
			else return cleaned;
		}
	} catch {}
	return DEFAULT_REMOTE_API_BASE.replace(/\/+$/, "");
}
function setCustomApiBaseUrl(url) {
	if (typeof window === "undefined") return;
	const cleaned = url.trim().replace(/\/+$/, "");
	if (!cleaned) {
		window.localStorage.removeItem(STORAGE_KEY);
		return;
	}
	if (isNativeCapacitorApp() && isEphemeralPreviewHost(cleaned)) return;
	window.localStorage.setItem(STORAGE_KEY, cleaned);
}
function resolveApiUrl(path, overrideBase) {
	if (/^https?:\/\//i.test(path)) return path;
	const normalizedPath = path.startsWith("/") ? path : `/${path}`;
	const base = overrideBase !== void 0 ? overrideBase.trim().replace(/\/+$/, "") : getApiBaseUrl();
	return base ? `${base}${normalizedPath}` : normalizedPath;
}
// src/services/apiClient.ts
var socialSessionTokenGetter = () => null;
function setSocialSessionTokenGetter(getter) {
	socialSessionTokenGetter = getter;
}
function getSocialSessionHeaders() {
	const token = socialSessionTokenGetter();
	return token ? { "X-Social-Session": token } : {};
}
function getLinkedWebsiteOrigin() {
	if (typeof window === "undefined") return "";
	if (isNativeCapacitorApp()) return getApiBaseUrl();
	return window.location.origin;
}
function isSocialOAuthPlatform(platform) {
	return platform === "facebook" || platform === "youtube" || platform === "twitter" || platform === "instagram" || platform === "tiktok" || platform === "soundcloud";
}
var RETRY_DELAYS_MS = [
	1500,
	3e3,
	5e3,
	7e3
];
function buildAttemptSignal(callerSignal, timeoutMs = 25e3) {
	const controller = new AbortController();
	const timer = globalThis.setTimeout(() => controller.abort(/* @__PURE__ */ new Error("Request timed out.")), timeoutMs);
	const onCallerAbort = () => controller.abort(callerSignal?.reason);
	if (callerSignal) {
		if (callerSignal.aborted) controller.abort(callerSignal.reason);
		else callerSignal.addEventListener("abort", onCallerAbort, { once: true });
	}
	return {
		signal: controller.signal,
		cleanup: () => {
			globalThis.clearTimeout(timer);
			if (callerSignal) callerSignal.removeEventListener("abort", onCallerAbort);
		}
	};
}
async function fetchWithRetry(url, options = {}, retries = 3, onRetryStatus) {
	const primaryBase = getApiBaseUrl();
	const fallbackBase = DEFAULT_REMOTE_API_BASE.replace(/\/+$/, "");
	const canUseFallbackBase = isNativeCapacitorApp() && Boolean(primaryBase) && primaryBase !== fallbackBase;
	let lastError = null;
	for (let attempt = 0; attempt <= retries; attempt++) {
		const resolvedUrl = canUseFallbackBase && attempt === retries ? resolveApiUrl(url, fallbackBase) : resolveApiUrl(url);
		const { signal: attemptSignal, cleanup } = buildAttemptSignal(options.signal, 25e3);
		try {
			const resp = await fetch(resolvedUrl, {
				...options,
				signal: attemptSignal
			});
			const data = await resp.json().catch(() => ({}));
			if (!resp.ok) {
				if ((resp.status === 502 || resp.status === 503 || resp.status === 504) && attempt < retries) throw new TypeError(`Server waking up (HTTP ${resp.status})`);
				throw new Error(data.error || `Request failed (${resp.status})`);
			}
			return data;
		} catch (err) {
			if (options.signal?.aborted) throw err instanceof Error ? err : new DOMException("Aborted", "AbortError");
			const rawMessage = err instanceof Error ? err.message : "Network request failed.";
			const isTimeoutOrNetwork = err instanceof TypeError || err instanceof DOMException && err.name === "AbortError" || /failed to fetch|networkerror|load failed|timed out|waking up|err_connection|err_name_not_resolved/i.test(rawMessage);
			lastError = isTimeoutOrNetwork ? /* @__PURE__ */ new Error("Unable to connect to the FlashDown inspection server. If using the live server, wait a few seconds for it to wake up and tap Retry, or verify the API endpoint in Settings.") : err instanceof Error ? err : new Error(rawMessage);
			if (attempt < retries && isTimeoutOrNetwork) {
				onRetryStatus?.(`Waking up FlashDown server and retrying (${attempt + 2}/${retries + 1})...`);
				const delayMs = RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)];
				await new Promise((r) => setTimeout(r, delayMs));
				continue;
			}
			if (!isTimeoutOrNetwork) throw lastError;
		} finally {
			cleanup();
		}
	}
	throw lastError || /* @__PURE__ */ new Error("Request failed.");
}
async function inspectMediaUrl(url, signal, capturedStreamUrls, onRetryStatus) {
	return fetchWithRetry("/api/media/inspect", {
		method: "POST",
		credentials: "include",
		headers: {
			"Content-Type": "application/json",
			...getSocialSessionHeaders()
		},
		body: JSON.stringify(capturedStreamUrls && capturedStreamUrls.length > 0 ? {
			url,
			capturedStreamUrls
		} : { url }),
		signal
	}, 3, onRetryStatus);
}
async function inspectBrowserPage(url, signal) {
	return fetchWithRetry("/api/browser/inspect-page", {
		method: "POST",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ url }),
		signal
	}, 2);
}
async function searchYouTubeOfficial(query, signal) {
	return fetchWithRetry(`/api/youtube/search?${new URLSearchParams({ q: query }).toString()}`, { signal }, 2);
}
async function getApiHealth() {
	return fetchWithRetry("/api/health", {}, 2);
}
async function getAdminOverview(idToken) {
	return fetchWithRetry("/api/admin/overview", { headers: { Authorization: `Bearer ${idToken}` } }, 0);
}
async function updateAdminConfig(idToken, payload) {
	return fetchWithRetry("/api/admin/config", {
		method: "PUT",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${idToken}`
		},
		body: JSON.stringify(payload)
	}, 0);
}
async function getAndroidArtifacts() {
	return fetchWithRetry("/api/android/artifacts", { cache: "no-store" }, 1);
}
async function getSocialAuthSession() {
	return fetchWithRetry("/api/social-auth/session", {
		credentials: "include",
		headers: { ...getSocialSessionHeaders() }
	}, 1);
}
async function getSocialAuthUrl(provider, appOrigin) {
	const params = new URLSearchParams();
	if (appOrigin) params.set("origin", appOrigin);
	const qs = params.toString();
	return fetchWithRetry(`/api/social-auth/${provider}/url${qs ? `?${qs}` : ""}`, {
		credentials: "include",
		headers: { ...getSocialSessionHeaders() }
	}, 0);
}
async function disconnectSocialAccount(provider) {
	return fetchWithRetry(`/api/social-auth/${provider}`, {
		method: "DELETE",
		credentials: "include",
		headers: {
			"X-Requested-With": "XMLHttpRequest",
			...getSocialSessionHeaders()
		}
	}, 0);
}
// src/auth/SocialAuthContext.tsx
var DEFAULT_PROVIDERS = [
	{
		id: "facebook",
		name: "Facebook",
		configured: false,
		requiredEnvVars: ["FACEBOOK_APP_ID", "FACEBOOK_APP_SECRET"],
		developerPortalUrl: "https://developers.facebook.com/apps/",
		scopesLabel: "public_profile, user_videos"
	},
	{
		id: "youtube",
		name: "YouTube (Google)",
		configured: false,
		requiredEnvVars: ["GOOGLE_OAUTH_CLIENT_ID", "GOOGLE_OAUTH_CLIENT_SECRET"],
		developerPortalUrl: "https://console.cloud.google.com/apis/credentials",
		scopesLabel: "youtube.readonly, userinfo.profile"
	},
	{
		id: "twitter",
		name: "Twitter / X",
		configured: false,
		requiredEnvVars: ["TWITTER_CLIENT_ID", "TWITTER_CLIENT_SECRET"],
		developerPortalUrl: "https://developer.x.com/en/portal/dashboard",
		scopesLabel: "tweet.read, users.read"
	},
	{
		id: "instagram",
		name: "Instagram",
		configured: false,
		requiredEnvVars: ["INSTAGRAM_APP_ID", "INSTAGRAM_APP_SECRET"],
		developerPortalUrl: "https://developers.facebook.com/apps/",
		scopesLabel: "instagram_business_basic"
	},
	{
		id: "tiktok",
		name: "TikTok",
		configured: false,
		requiredEnvVars: ["TIKTOK_CLIENT_KEY", "TIKTOK_CLIENT_SECRET"],
		developerPortalUrl: "https://developers.tiktok.com/apps/",
		scopesLabel: "user.info.basic, video.list"
	},
	{
		id: "soundcloud",
		name: "SoundCloud",
		configured: false,
		requiredEnvVars: ["SOUNDCLOUD_CLIENT_ID", "SOUNDCLOUD_CLIENT_SECRET"],
		developerPortalUrl: "https://soundcloud.com/you/apps",
		scopesLabel: "non-expiring"
	}
];
function isTrustedOAuthMessageOrigin(origin) {
	if (!origin) return false;
	if (typeof window !== "undefined" && origin === window.location.origin) return true;
	const configuredApiBase = getApiBaseUrl();
	if (configuredApiBase && origin === configuredApiBase) return true;
	return /^(https:\/\/download-er-com\.onrender\.com|https:\/\/[a-z0-9-]+\.onrender\.com|https:\/\/ais-(dev|pre)-[a-z0-9-]+\.run\.app|https?:\/\/localhost(:\d+)?)$/i.test(origin);
}
var SocialAuthContext = (0, import_react.createContext)(null);
var SocialAuthProvider = ({ children }) => {
	const sessionTokenRef = (0, import_react.useRef)(null);
	const popupTimerRef = (0, import_react.useRef)(null);
	const [providers, setProviders] = (0, import_react.useState)(DEFAULT_PROVIDERS);
	const [connections, setConnections] = (0, import_react.useState)({});
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [connectingProvider, setConnectingProvider] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [setupGuide, setSetupGuide] = (0, import_react.useState)(null);
	const linkedOrigin = getLinkedWebsiteOrigin();
	const refreshSocialSession = (0, import_react.useCallback)(async () => {
		setSocialSessionTokenGetter(() => sessionTokenRef.current);
		try {
			const data = await getSocialAuthSession();
			if (data.sessionToken) sessionTokenRef.current = data.sessionToken;
			if (Array.isArray(data.providers) && data.providers.length > 0) setProviders(data.providers);
			setConnections(data.connections || {});
		} catch {} finally {
			setLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		refreshSocialSession();
	}, [refreshSocialSession]);
	(0, import_react.useEffect)(() => {
		const clearPopupTimer = () => {
			if (popupTimerRef.current !== null) {
				window.clearInterval(popupTimerRef.current);
				popupTimerRef.current = null;
			}
		};
		const handleMessage = (event) => {
			if (!isTrustedOAuthMessageOrigin(event.origin)) return;
			const payload = event.data;
			if (!payload || payload.type !== "FLASHDOWN_SOCIAL_AUTH") return;
			clearPopupTimer();
			setConnectingProvider(null);
			if (payload.sessionToken) sessionTokenRef.current = payload.sessionToken;
			if (payload.success) {
				setError(null);
				setSetupGuide(null);
				if (payload.connections) setConnections(payload.connections);
				else if (payload.connection && payload.provider) {
					const providerId = payload.provider;
					const conn = payload.connection;
					setConnections((prev) => ({
						...prev,
						[providerId]: conn
					}));
				} else refreshSocialSession();
			} else setError(payload.error || "Social account sign-in was not completed.");
		};
		window.addEventListener("message", handleMessage);
		return () => {
			window.removeEventListener("message", handleMessage);
			clearPopupTimer();
		};
	}, [refreshSocialSession]);
	const connectSocial = (0, import_react.useCallback)(async (provider) => {
		setError(null);
		setSetupGuide(null);
		setConnectingProvider(provider);
		try {
			const res = await getSocialAuthUrl(provider, getLinkedWebsiteOrigin());
			if (res.sessionToken) sessionTokenRef.current = res.sessionToken;
			if (!res.configured || !res.authUrl) {
				setConnectingProvider(null);
				setSetupGuide({
					provider,
					callbackUrl: res.callbackUrl,
					requiredEnvVars: res.requiredEnvVars,
					developerPortalUrl: res.developerPortalUrl
				});
				return;
			}
			const popup = window.open(res.authUrl, "flashdown_social_oauth", "width=560,height=680,resizable=yes,scrollbars=yes");
			if (!popup) {
				setConnectingProvider(null);
				setError("Popup window was blocked by your browser. Please allow popups and try again.");
				return;
			}
			if (popupTimerRef.current !== null) window.clearInterval(popupTimerRef.current);
			popupTimerRef.current = window.setInterval(() => {
				if (popup.closed) {
					if (popupTimerRef.current !== null) {
						window.clearInterval(popupTimerRef.current);
						popupTimerRef.current = null;
					}
					setConnectingProvider(null);
					refreshSocialSession();
				}
			}, 600);
		} catch (err) {
			setConnectingProvider(null);
			setError(err instanceof Error ? err.message : "Unable to start social login.");
		}
	}, [refreshSocialSession]);
	const disconnectSocial = (0, import_react.useCallback)(async (provider) => {
		setError(null);
		try {
			const res = await disconnectSocialAccount(provider);
			if (res.sessionToken) sessionTokenRef.current = res.sessionToken;
			setConnections(res.connections || {});
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to disconnect account.");
		}
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SocialAuthContext.Provider, {
		value: {
			providers,
			connections,
			loading,
			connectingProvider,
			error,
			setupGuide,
			linkedOrigin,
			connectSocial,
			disconnectSocial,
			refreshSocialSession,
			clearError: () => setError(null),
			clearSetupGuide: () => setSetupGuide(null)
		},
		children
	});
};
function useSocialAuth() {
	const ctx = (0, import_react.useContext)(SocialAuthContext);
	if (!ctx) throw new Error("useSocialAuth must be used inside SocialAuthProvider");
	return ctx;
}
// node_modules/lucide-react/dist/esm/shared/src/utils.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
var toCamelCase = (string) => string.replace(/^([A-Z])|[\s-_]+(\w)/g, (match, p1, p2) => p2 ? p2.toUpperCase() : p1.toLowerCase());
var toPascalCase = (string) => {
	const camelCase = toCamelCase(string);
	return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
};
var mergeClasses = (...classes) => classes.filter((className, index, array) => {
	return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();
var hasA11yProp = (props) => {
	for (const prop in props) if (prop.startsWith("aria-") || prop === "role" || prop === "title") return true;
};
// node_modules/lucide-react/dist/esm/defaultAttributes.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var defaultAttributes = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round"
};
// node_modules/lucide-react/dist/esm/Icon.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Icon = (0, import_react.forwardRef)(({ color = "currentColor", size = 24, strokeWidth = 2, absoluteStrokeWidth, className = "", children, iconNode, ...rest }, ref) => (0, import_react.createElement)("svg", {
	ref,
	...defaultAttributes,
	width: size,
	height: size,
	stroke: color,
	strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
	className: mergeClasses("lucide", className),
	...!children && !hasA11yProp(rest) && { "aria-hidden": "true" },
	...rest
}, [...iconNode.map(([tag, attrs]) => (0, import_react.createElement)(tag, attrs)), ...Array.isArray(children) ? children : [children]]));
// node_modules/lucide-react/dist/esm/createLucideIcon.js
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var createLucideIcon = (iconName, iconNode) => {
	const Component = (0, import_react.forwardRef)(({ className, ...props }, ref) => (0, import_react.createElement)(Icon, {
		ref,
		iconNode,
		className: mergeClasses(`lucide-${toKebabCase(toPascalCase(iconName))}`, `lucide-${iconName}`, className),
		...props
	}));
	Component.displayName = toPascalCase(iconName);
	return Component;
};
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ArrowLeft = createLucideIcon("arrow-left", [["path", {
	d: "m12 19-7-7 7-7",
	key: "1l729n"
}], ["path", {
	d: "M19 12H5",
	key: "x3x0zl"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ArrowRight = createLucideIcon("arrow-right", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "m12 5 7 7-7 7",
	key: "xquz4c"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var AtSign = createLucideIcon("at-sign", [["circle", {
	cx: "12",
	cy: "12",
	r: "4",
	key: "4exip2"
}], ["path", {
	d: "M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8",
	key: "7n84p3"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Bookmark = createLucideIcon("bookmark", [["path", {
	d: "m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z",
	key: "1fy3hk"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Camera = createLucideIcon("camera", [["path", {
	d: "M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z",
	key: "18u6gg"
}], ["circle", {
	cx: "12",
	cy: "13",
	r: "3",
	key: "1vg3eu"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Captions = createLucideIcon("captions", [["rect", {
	width: "18",
	height: "14",
	x: "3",
	y: "5",
	rx: "2",
	ry: "2",
	key: "12ruh7"
}], ["path", {
	d: "M7 15h4M15 15h2M7 11h2M13 11h4",
	key: "1ueiar"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Check = createLucideIcon("check", [["path", {
	d: "M20 6 9 17l-5-5",
	key: "1gmf2c"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var CircleAlert = createLucideIcon("circle-alert", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "8",
		y2: "12",
		key: "1pkeuh"
	}],
	["line", {
		x1: "12",
		x2: "12.01",
		y1: "16",
		y2: "16",
		key: "4dfq90"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var CircleCheck = createLucideIcon("circle-check", [["circle", {
	cx: "12",
	cy: "12",
	r: "10",
	key: "1mglay"
}], ["path", {
	d: "m9 12 2 2 4-4",
	key: "dzmm74"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Clapperboard = createLucideIcon("clapperboard", [
	["path", {
		d: "M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z",
		key: "1tn4o7"
	}],
	["path", {
		d: "m6.2 5.3 3.1 3.9",
		key: "iuk76l"
	}],
	["path", {
		d: "m12.4 3.4 3.1 4",
		key: "6hsd6n"
	}],
	["path", {
		d: "M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z",
		key: "ltgou9"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ClipboardPaste = createLucideIcon("clipboard-paste", [
	["path", {
		d: "M11 14h10",
		key: "1w8e9d"
	}],
	["path", {
		d: "M16 4h2a2 2 0 0 1 2 2v1.344",
		key: "1e62lh"
	}],
	["path", {
		d: "m17 18 4-4-4-4",
		key: "z2g111"
	}],
	["path", {
		d: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 1.793-1.113",
		key: "bjbb7m"
	}],
	["rect", {
		x: "8",
		y: "2",
		width: "8",
		height: "4",
		rx: "1",
		key: "ublpy"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Copy = createLucideIcon("copy", [["rect", {
	width: "14",
	height: "14",
	x: "8",
	y: "8",
	rx: "2",
	ry: "2",
	key: "17jyea"
}], ["path", {
	d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
	key: "zix9uf"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Download = createLucideIcon("download", [
	["path", {
		d: "M12 15V3",
		key: "m9g1x1"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}],
	["path", {
		d: "m7 10 5 5 5-5",
		key: "brsn70"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ExternalLink = createLucideIcon("external-link", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "M10 14 21 3",
		key: "gplh6r"
	}],
	["path", {
		d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
		key: "a6xqqp"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Film = createLucideIcon("film", [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}],
	["path", {
		d: "M7 3v18",
		key: "bbkbws"
	}],
	["path", {
		d: "M3 7.5h4",
		key: "zfgn84"
	}],
	["path", {
		d: "M3 12h18",
		key: "1i2n21"
	}],
	["path", {
		d: "M3 16.5h4",
		key: "1230mu"
	}],
	["path", {
		d: "M17 3v18",
		key: "in4fa5"
	}],
	["path", {
		d: "M17 7.5h4",
		key: "myr1c1"
	}],
	["path", {
		d: "M17 16.5h4",
		key: "go4c1d"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Ghost = createLucideIcon("ghost", [
	["path", {
		d: "M9 10h.01",
		key: "qbtxuw"
	}],
	["path", {
		d: "M15 10h.01",
		key: "1qmjsl"
	}],
	["path", {
		d: "M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z",
		key: "uwwb07"
	}]
]);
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
var History = createLucideIcon("history", [
	["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}],
	["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}],
	["path", {
		d: "M12 7v5l4 2",
		key: "1fdv2h"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var House = createLucideIcon("house", [["path", {
	d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",
	key: "5wwlr5"
}], ["path", {
	d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
	key: "r6nss1"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var LoaderCircle = createLucideIcon("loader-circle", [["path", {
	d: "M21 12a9 9 0 1 1-6.219-8.56",
	key: "13zald"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var LogIn = createLucideIcon("log-in", [
	["path", {
		d: "m10 17 5-5-5-5",
		key: "1bsop3"
	}],
	["path", {
		d: "M15 12H3",
		key: "6jk70r"
	}],
	["path", {
		d: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4",
		key: "u53s6r"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Maximize2 = createLucideIcon("maximize-2", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "m21 3-7 7",
		key: "1l2asr"
	}],
	["path", {
		d: "m3 21 7-7",
		key: "tjx5ai"
	}],
	["path", {
		d: "M9 21H3v-6",
		key: "wtvkvv"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Megaphone = createLucideIcon("megaphone", [
	["path", {
		d: "M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",
		key: "q8bfy3"
	}],
	["path", {
		d: "M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14",
		key: "1853fq"
	}],
	["path", {
		d: "M8 6v8",
		key: "15ugcq"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var MessageCircle = createLucideIcon("message-circle", [["path", {
	d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",
	key: "1sd12s"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Music = createLucideIcon("music", [
	["path", {
		d: "M9 18V5l12-2v13",
		key: "1jmyc2"
	}],
	["circle", {
		cx: "6",
		cy: "18",
		r: "3",
		key: "fqmcym"
	}],
	["circle", {
		cx: "18",
		cy: "16",
		r: "3",
		key: "1hluhg"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Pause = createLucideIcon("pause", [["rect", {
	x: "14",
	y: "3",
	width: "5",
	height: "18",
	rx: "1",
	key: "kaeet6"
}], ["rect", {
	x: "5",
	y: "3",
	width: "5",
	height: "18",
	rx: "1",
	key: "1wsw3u"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var PictureInPicture2 = createLucideIcon("picture-in-picture-2", [["path", {
	d: "M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4",
	key: "daa4of"
}], ["rect", {
	width: "10",
	height: "7",
	x: "12",
	y: "13",
	rx: "2",
	key: "1nb8gs"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Play = createLucideIcon("play", [["path", {
	d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
	key: "10ikf1"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Radio = createLucideIcon("radio", [
	["path", {
		d: "M16.247 7.761a6 6 0 0 1 0 8.478",
		key: "1fwjs5"
	}],
	["path", {
		d: "M19.075 4.933a10 10 0 0 1 0 14.134",
		key: "ehdyv1"
	}],
	["path", {
		d: "M4.925 19.067a10 10 0 0 1 0-14.134",
		key: "1q22gi"
	}],
	["path", {
		d: "M7.753 16.239a6 6 0 0 1 0-8.478",
		key: "r2q7qm"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2",
		key: "1c9p78"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var RefreshCw = createLucideIcon("refresh-cw", [
	["path", {
		d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
		key: "v9h5vc"
	}],
	["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}],
	["path", {
		d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
		key: "3uifl3"
	}],
	["path", {
		d: "M8 16H3v5",
		key: "1cv678"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var RotateCw = createLucideIcon("rotate-cw", [["path", {
	d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
	key: "1p45f6"
}], ["path", {
	d: "M21 3v5h-5",
	key: "1q7to0"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Search = createLucideIcon("search", [["path", {
	d: "m21 21-4.34-4.34",
	key: "14j7rj"
}], ["circle", {
	cx: "11",
	cy: "11",
	r: "8",
	key: "4ej97u"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Settings = createLucideIcon("settings", [["path", {
	d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
	key: "1i5ecw"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Share2 = createLucideIcon("share-2", [
	["circle", {
		cx: "18",
		cy: "5",
		r: "3",
		key: "gq8acd"
	}],
	["circle", {
		cx: "6",
		cy: "12",
		r: "3",
		key: "w7nqdw"
	}],
	["circle", {
		cx: "18",
		cy: "19",
		r: "3",
		key: "1xt0gg"
	}],
	["line", {
		x1: "8.59",
		x2: "15.42",
		y1: "13.51",
		y2: "17.49",
		key: "47mynk"
	}],
	["line", {
		x1: "15.41",
		x2: "8.59",
		y1: "6.51",
		y2: "10.49",
		key: "1n3mei"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ShieldAlert = createLucideIcon("shield-alert", [
	["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}],
	["path", {
		d: "M12 8v4",
		key: "1got3b"
	}],
	["path", {
		d: "M12 16h.01",
		key: "1drbdi"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ShieldCheck = createLucideIcon("shield-check", [["path", {
	d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
	key: "oel41y"
}], ["path", {
	d: "m9 12 2 2 4-4",
	key: "dzmm74"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var SkipBack = createLucideIcon("skip-back", [["path", {
	d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z",
	key: "15892j"
}], ["path", {
	d: "M3 20V4",
	key: "1ptbpl"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var SkipForward = createLucideIcon("skip-forward", [["path", {
	d: "M21 4v16",
	key: "7j8fe9"
}], ["path", {
	d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
	key: "zs4d6"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Smartphone = createLucideIcon("smartphone", [["rect", {
	width: "14",
	height: "20",
	x: "5",
	y: "2",
	rx: "2",
	ry: "2",
	key: "1yt0o3"
}], ["path", {
	d: "M12 18h.01",
	key: "mhygvu"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Sparkles = createLucideIcon("sparkles", [
	["path", {
		d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
		key: "1s2grr"
	}],
	["path", {
		d: "M20 2v4",
		key: "1rf3ol"
	}],
	["path", {
		d: "M22 4h-4",
		key: "gwowj6"
	}],
	["circle", {
		cx: "4",
		cy: "20",
		r: "2",
		key: "6kqj1y"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Trash2 = createLucideIcon("trash-2", [
	["path", {
		d: "M10 11v6",
		key: "nco0om"
	}],
	["path", {
		d: "M14 11v6",
		key: "outv1u"
	}],
	["path", {
		d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
		key: "miytrc"
	}],
	["path", {
		d: "M3 6h18",
		key: "d0wm0j"
	}],
	["path", {
		d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
		key: "e791ji"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var TriangleAlert = createLucideIcon("triangle-alert", [
	["path", {
		d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
		key: "wmoenq"
	}],
	["path", {
		d: "M12 9v4",
		key: "juzpu7"
	}],
	["path", {
		d: "M12 17h.01",
		key: "p32p05"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Video = createLucideIcon("video", [["path", {
	d: "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5",
	key: "ftymec"
}], ["rect", {
	x: "2",
	y: "6",
	width: "14",
	height: "12",
	rx: "2",
	key: "158x01"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Volume2 = createLucideIcon("volume-2", [
	["path", {
		d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
		key: "uqj9uw"
	}],
	["path", {
		d: "M16 9a5 5 0 0 1 0 6",
		key: "1q6k2b"
	}],
	["path", {
		d: "M19.364 18.364a9 9 0 0 0 0-12.728",
		key: "ijwkga"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var VolumeX = createLucideIcon("volume-x", [
	["path", {
		d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
		key: "uqj9uw"
	}],
	["line", {
		x1: "22",
		x2: "16",
		y1: "9",
		y2: "15",
		key: "1ewh16"
	}],
	["line", {
		x1: "16",
		x2: "22",
		y1: "9",
		y2: "15",
		key: "5ykzw1"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var WifiOff = createLucideIcon("wifi-off", [
	["path", {
		d: "M12 20h.01",
		key: "zekei9"
	}],
	["path", {
		d: "M8.5 16.429a5 5 0 0 1 7 0",
		key: "1bycff"
	}],
	["path", {
		d: "M5 12.859a10 10 0 0 1 5.17-2.69",
		key: "1dl1wf"
	}],
	["path", {
		d: "M19 12.859a10 10 0 0 0-2.007-1.523",
		key: "4k23kn"
	}],
	["path", {
		d: "M2 8.82a15 15 0 0 1 4.177-2.643",
		key: "1grhjp"
	}],
	["path", {
		d: "M22 8.82a15 15 0 0 0-11.288-3.764",
		key: "z3jwby"
	}],
	["path", {
		d: "m2 2 20 20",
		key: "1ooewy"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var X = createLucideIcon("x", [["path", {
	d: "M18 6 6 18",
	key: "1bl5f8"
}], ["path", {
	d: "m6 6 12 12",
	key: "d8bk6v"
}]]);
// src/components/ErrorBoundary.tsx
var ErrorBoundary = class extends import_react.Component {
	constructor(props) {
		super(props);
		this.state = {
			hasError: false,
			message: ""
		};
	}
	static getDerivedStateFromError(error) {
		let message = error.message || "An unexpected error occurred.";
		try {
			const parsed = JSON.parse(message);
			if (parsed.error) message = `${parsed.operationType ? `[${parsed.operationType}] ` : ""}${parsed.error}`;
		} catch {}
		return {
			hasError: true,
			message
		};
	}
	render() {
		if (this.state.hasError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-screen bg-[#121212] text-white flex items-center justify-center p-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md rounded-2xl bg-[#191919] border border-[#292929] p-6 text-center space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-full bg-[#FFD21F]/15 text-[#FFD21F] flex items-center justify-center mx-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-6 h-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Something went wrong"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-[#999999] break-words",
						children: this.state.message
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => window.location.reload(),
						className: "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFD21F] text-[#121212] font-semibold text-sm min-h-[44px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }), "Reload FlashDown"]
					})
				]
			})
		});
		return this.props.children;
	}
};
// src/utils/formatters.ts
function formatBytes(bytes) {
	if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
	const units = [
		"B",
		"KB",
		"MB",
		"GB"
	];
	let idx = 0;
	let value = bytes;
	while (value >= 1024 && idx < units.length - 1) {
		value /= 1024;
		idx += 1;
	}
	return `${value >= 10 || idx === 0 ? value.toFixed(idx === 0 ? 0 : 1) : value.toFixed(2)} ${units[idx]}`;
}
function formatSpeed(bytesPerSec) {
	if (!Number.isFinite(bytesPerSec) || bytesPerSec <= 0) return "0 KB/s";
	const kb = bytesPerSec / 1024;
	if (kb < 1024) return `${kb.toFixed(1)} KB/s`;
	return `${(kb / 1024).toFixed(2)} MB/s`;
}
function formatEta(seconds) {
	if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return "--";
	if (seconds < 60) return `${Math.ceil(seconds)}s`;
	const mins = Math.floor(seconds / 60);
	const secs = Math.ceil(seconds % 60);
	if (mins < 60) return `${mins}m ${secs}s`;
	return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}
function formatDuration(seconds) {
	if (!Number.isFinite(seconds) || seconds <= 0) return "00:00";
	const total = Math.floor(seconds);
	const hrs = Math.floor(total / 3600);
	const mins = Math.floor(total % 3600 / 60);
	const secs = total % 60;
	const pad = (n) => String(n).padStart(2, "0");
	if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(secs)}`;
	return `${pad(mins)}:${pad(secs)}`;
}
async function hashPin(pin) {
	const salted = `flashdown_vault_salt_v1:${pin}`;
	const data = new TextEncoder().encode(salted);
	const digest = await crypto.subtle.digest("SHA-256", data);
	return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
// src/components/PlatformIcon.tsx
var PlatformIcon = ({ platform, className = "w-8 h-8" }) => {
	switch (platform) {
		case "youtube": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-xl border-2 border-[#FF2D2D]/80 flex items-center justify-center text-[#FF2D2D] ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-1/2 h-1/2 fill-current" })
		});
		case "whatsapp": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-full border-2 border-[#25D366]/80 flex items-center justify-center text-[#25D366] ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-1/2 h-1/2" })
		});
		case "facebook": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-xl border-2 border-[#1877F2]/80 flex items-center justify-center text-[#1877F2] font-display font-extrabold ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-base leading-none",
				children: "f"
			})
		});
		case "twitter": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-full border-2 border-zinc-400/70 flex items-center justify-center text-zinc-200 font-display font-bold ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm leading-none",
				children: "𝕏"
			})
		});
		case "tiktok": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-xl border-2 border-[#25F4EE]/80 flex items-center justify-center text-[#25F4EE] ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music, { className: "w-1/2 h-1/2" })
		});
		case "instagram": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-xl border-2 border-[#E1306C]/80 flex items-center justify-center text-[#E1306C] ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-1/2 h-1/2" })
		});
		case "pinterest": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-full border-2 border-[#E60023]/80 flex items-center justify-center text-[#E60023] ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "w-1/2 h-1/2" })
		});
		case "kwai": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-xl border-2 border-[#FF6B00]/80 flex items-center justify-center text-[#FF6B00] ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "w-1/2 h-1/2" })
		});
		case "threads": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-full border-2 border-zinc-300/70 flex items-center justify-center text-zinc-200 ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AtSign, { className: "w-1/2 h-1/2" })
		});
		case "snapchat": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-full border-2 border-[#FFFC00]/80 flex items-center justify-center text-[#FFFC00] ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ghost, { className: "w-1/2 h-1/2" })
		});
		case "dailymotion": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-full border-2 border-purple-400/80 flex items-center justify-center text-purple-300 ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-1/2 h-1/2" })
		});
		case "soundcloud": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-xl border-2 border-[#FF5500]/80 flex items-center justify-center text-[#FF5500] ${className}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-1/2 h-1/2" })
		});
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `rounded-xl border-2 border-[#FFD21F]/80 flex items-center justify-center text-[#FFD21F] ${className}`,
			children: platform === "direct" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-1/2 h-1/2" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-1/2 h-1/2" })
		});
	}
};
// src/components/FormatBottomSheet.tsx
var FormatBottomSheet = ({ result, onClose, onStartDownload, onOpenStatusSaver, onReinspect, onOpenMiniBrowser }) => {
	const { connections, connectingProvider, error: socialError, setupGuide, connectSocial, clearSetupGuide } = useSocialAuth();
	const [selectedFormatId, setSelectedFormatId] = (0, import_react.useState)("");
	const [showEmbedPlayer, setShowEmbedPlayer] = (0, import_react.useState)(false);
	const [duplicateWarning, setDuplicateWarning] = (0, import_react.useState)(false);
	const [pendingReinspectFor, setPendingReinspectFor] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (result?.formats?.length) setSelectedFormatId(result.formats[0].id);
		else setSelectedFormatId("");
		setShowEmbedPlayer(false);
		setDuplicateWarning(false);
		setPendingReinspectFor(null);
		clearSetupGuide();
	}, [result, clearSetupGuide]);
	const socialPlatform = result && isSocialOAuthPlatform(result.platform) ? result.platform : null;
	const isSocialConnected = socialPlatform ? Boolean(connections[socialPlatform]) : false;
	(0, import_react.useEffect)(() => {
		if (pendingReinspectFor && socialPlatform && connections[socialPlatform] && result?.metadata?.sourceUrl === pendingReinspectFor) {
			const targetUrl = pendingReinspectFor;
			setPendingReinspectFor(null);
			onReinspect?.(targetUrl);
		}
	}, [
		pendingReinspectFor,
		socialPlatform,
		connections,
		result,
		onReinspect
	]);
	if (!result) return null;
	const { metadata, formats, permission } = result;
	const videoFormats = formats.filter((f) => f.kind === "video");
	const audioFormats = formats.filter((f) => f.kind === "audio");
	const selectedFormat = formats.find((f) => f.id === selectedFormatId) || formats[0];
	const canOfferSocialLogin = Boolean(socialPlatform && !isSocialConnected && !permission.allowed && permission.status === "requires_credentials");
	const handleDownloadClick = (force = false) => {
		if (!selectedFormat) return;
		const outcome = onStartDownload(selectedFormat, force);
		if (outcome.reason === "duplicate") {
			setDuplicateWarning(true);
			return;
		}
		if (outcome.started) onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Media format and permission details",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#181818] border-t sm:border border-stone-200 dark:border-[#292929] max-h-[90vh] flex flex-col overflow-hidden shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-10 h-1.5 bg-stone-300 dark:bg-[#333333] rounded-full mx-auto mt-3 mb-1 sm:hidden" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between px-5 py-3 border-b border-stone-200 dark:border-[#292929]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformIcon, {
							platform: result.platform,
							className: "w-7 h-7 shrink-0"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-semibold truncate",
							children: result.platformName
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						className: "min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-stone-500 dark:text-[#999999] hover:text-stone-900 dark:hover:text-white",
						"aria-label": "Close",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-5 space-y-5",
					children: [
						metadata && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-3.5 items-start",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "relative w-28 aspect-video rounded-xl overflow-hidden bg-stone-200 dark:bg-[#191919] border border-stone-200 dark:border-[#292929] shrink-0 flex items-center justify-center",
								children: metadata.thumbnailUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: metadata.thumbnailUrl,
									alt: metadata.title,
									referrerPolicy: "no-referrer",
									className: "w-full h-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformIcon, {
									platform: metadata.platform,
									className: "w-9 h-9"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold leading-snug line-clamp-2 text-stone-900 dark:text-white",
									children: metadata.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-[#999999]",
									children: [metadata.author && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate max-w-[160px]",
										children: metadata.author
									}), metadata.durationSec ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "·"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-nums",
										children: formatDuration(metadata.durationSec)
									})] }) : null]
								})]
							})]
						}),
						showEmbedPlayer && metadata?.embedUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-2xl overflow-hidden border border-stone-200 dark:border-[#292929] bg-black aspect-video",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
								src: metadata.embedUrl,
								title: metadata.title,
								className: "w-full h-full",
								allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
								allowFullScreen: true
							})
						}),
						permission.allowed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3.5 text-xs text-emerald-700 dark:text-emerald-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "Permitted Download Available"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "opacity-90 mt-0.5",
								children: permission.reason
							})] })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-amber-500/10 border border-amber-500/25 p-3.5 text-xs space-y-2 text-amber-800 dark:text-amber-200",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-2.5",
									children: [permission.status === "unsupported" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 mt-0.5 text-amber-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-4 h-4 shrink-0 mt-0.5 text-[#FFD21F]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-stone-900 dark:text-white",
											children: permission.status === "official_view" ? "Official Viewing / Playback Only" : permission.status === "requires_credentials" ? "Authorized API Credentials Required" : permission.status === "android_saf" ? "Local Android Storage Required" : "Download Not Permitted"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-stone-700 dark:text-[#CCCCCC] leading-relaxed",
											children: permission.reason
										})]
									})]
								}),
								permission.setupInstructions && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg bg-black/5 dark:bg-[#121212] p-2.5 text-[11px] text-stone-700 dark:text-[#999999] space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-medium text-stone-900 dark:text-white",
											children: "Setup Instructions"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: permission.setupInstructions }),
										permission.requiredEnvVars && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-mono-nums text-[#B45309] dark:text-[#FFD21F]",
											children: ["Env: ", permission.requiredEnvVars.join(", ")]
										})
									]
								}),
								setupGuide && setupGuide.provider === socialPlatform && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg bg-black/5 dark:bg-[#121212] p-2.5 text-[11px] text-stone-700 dark:text-[#CCCCCC] space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-medium text-stone-900 dark:text-white",
										children: ["Callback URL for ", result.platformName]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-mono-nums break-all text-[#B45309] dark:text-[#FFD21F]",
										children: setupGuide.callbackUrl
									})]
								}),
								socialError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-red-500",
									children: socialError
								})
							]
						}),
						videoFormats.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-[#999999]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Video Formats" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 gap-2",
								children: videoFormats.map((fmt) => {
									const active = fmt.id === selectedFormat?.id;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => {
											setSelectedFormatId(fmt.id);
											setDuplicateWarning(false);
										},
										className: `w-full min-h-[48px] px-4 py-2.5 rounded-xl border flex items-center justify-between text-left transition ${active ? "border-[#FFD21F] bg-[#FFD21F]/10 text-stone-900 dark:text-white" : "border-stone-200 dark:border-[#292929] bg-stone-50 dark:bg-[#191919] text-stone-700 dark:text-[#CCCCCC] hover:border-stone-300 dark:hover:border-[#444]"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold text-sm",
												children: fmt.quality
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs text-stone-500 dark:text-[#999999]",
												children: [
													fmt.format,
													" · ",
													fmt.resumable ? "Resumable" : "Standard"
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-mono-nums text-stone-600 dark:text-[#CCCCCC] shrink-0",
											children: fmt.sizeBytes ? formatBytes(fmt.sizeBytes) : "Stream"
										})]
									}, fmt.id);
								})
							})]
						}),
						audioFormats.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-[#999999]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Audio Formats" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 gap-2",
								children: audioFormats.map((fmt) => {
									const active = fmt.id === selectedFormat?.id;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => {
											setSelectedFormatId(fmt.id);
											setDuplicateWarning(false);
										},
										className: `w-full min-h-[48px] px-4 py-2.5 rounded-xl border flex items-center justify-between text-left transition ${active ? "border-[#FFD21F] bg-[#FFD21F]/10 text-stone-900 dark:text-white" : "border-stone-200 dark:border-[#292929] bg-stone-50 dark:bg-[#191919] text-stone-700 dark:text-[#CCCCCC] hover:border-stone-300 dark:hover:border-[#444]"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold text-sm",
												children: fmt.format
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs text-stone-500 dark:text-[#999999]",
												children: fmt.quality
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-mono-nums text-stone-600 dark:text-[#CCCCCC] shrink-0",
											children: fmt.sizeBytes ? formatBytes(fmt.sizeBytes) : "Stream"
										})]
									}, fmt.id);
								})
							})]
						}),
						duplicateWarning && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-[#FFD21F]/15 border border-[#FFD21F]/40 p-3 text-xs space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-stone-900 dark:text-white",
								children: "This file is already in your downloads."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleDownloadClick(true),
									className: "px-3 py-1.5 rounded-lg bg-[#FFD21F] text-[#121212] font-semibold",
									children: "Download Again"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: onClose,
									className: "px-3 py-1.5 rounded-lg bg-stone-200 dark:bg-[#292929] text-stone-800 dark:text-white",
									children: "Cancel"
								})]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 border-t border-stone-200 dark:border-[#292929] bg-white dark:bg-[#181818] space-y-2 pb-safe",
					children: permission.allowed && selectedFormat ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => handleDownloadClick(false),
						className: "w-full min-h-[48px] rounded-xl bg-[#FFD21F] text-[#121212] font-bold text-sm flex items-center justify-center gap-2 hover:brightness-95 active:scale-[0.99] transition",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4" }),
							"Download ",
							selectedFormat.quality,
							" (",
							selectedFormat.format,
							")"
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row gap-2",
						children: [
							canOfferSocialLogin && socialPlatform && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: connectingProvider === socialPlatform,
								onClick: () => {
									if (metadata?.sourceUrl) setPendingReinspectFor(metadata.sourceUrl);
									connectSocial(socialPlatform);
								},
								className: "flex-1 min-h-[48px] rounded-xl bg-[#FFD21F] text-[#121212] font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "w-4 h-4" }), connectingProvider === socialPlatform ? `Connecting ${result.platformName}...` : `Login with ${result.platformName}`]
							}),
							metadata?.embedUrl && !showEmbedPlayer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setShowEmbedPlayer(true),
								className: "flex-1 min-h-[48px] rounded-xl bg-[#FFD21F] text-[#12121F] font-bold text-sm flex items-center justify-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-current" }), "Play Embedded Video"]
							}),
							permission.status === "android_saf" && onOpenStatusSaver ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => {
									onClose();
									onOpenStatusSaver();
								},
								className: "flex-1 min-h-[48px] rounded-xl bg-[#FFD21F] text-[#121212] font-bold text-sm flex items-center justify-center gap-2",
								children: "Open WhatsApp Status Saver"
							}) : metadata?.officialWatchUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: metadata.officialWatchUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "flex-1 min-h-[48px] rounded-xl border border-stone-300 dark:border-[#292929] bg-stone-100 dark:bg-[#191919] text-stone-900 dark:text-white font-semibold text-sm flex items-center justify-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-4 h-4" }), permission.officialActionLabel || `Open on ${result.platformName}`]
							}),
							onOpenMiniBrowser && (metadata?.officialWatchUrl || metadata?.sourceUrl) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									const target = metadata.officialWatchUrl || metadata.sourceUrl;
									onClose();
									onOpenMiniBrowser(target);
								},
								className: "flex-1 min-h-[48px] rounded-xl border border-[#FFD21F]/50 text-[#B45309] dark:text-[#FFD21F] font-semibold text-sm flex items-center justify-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-4 h-4" }), "Mini Browser"]
							})
						]
					})
				})
			]
		})
	});
};
// src/utils/constants.ts
var BUILTIN_SAMPLE_PATHS = /* @__PURE__ */ new Set([
	"/api/samples/tokyo-rain-720p.mp4",
	"/api/samples/tokyo-rain-480p.mp4",
	"/api/samples/midnight-session.mp3"
]);
var QUICK_SAMPLE_MEDIA = [
	{
		id: "sample-video",
		title: "Tokyo Rain Documentary (720p MP4)",
		subtitle: "Permitted direct video · Range resumable",
		url: "/api/samples/tokyo-rain-720p.mp4",
		kind: "video",
		thumbnailUrl: "/src/assets/images/sample_media_city_1795711099141.jpg"
	},
	{
		id: "sample-audio",
		title: "Midnight Synth Session (192kbps MP3)",
		subtitle: "Permitted direct audio · Offline ready",
		url: "/api/samples/midnight-session.mp3",
		kind: "audio",
		thumbnailUrl: "/src/assets/images/sample_audio_cover_1795711098671.jpg"
	},
	{
		id: "sample-youtube",
		title: "Big Buck Bunny (Official YouTube Embed)",
		subtitle: "Official oEmbed + In-App Playback",
		url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
		kind: "video",
		thumbnailUrl: ""
	}
];
var KOTLIN_SHARE_INTENT_SNIPPET = `// AndroidManifest.xml (com.flashdown.app)
<activity
    android:name=".ShareReceiverActivity"
    android:exported="true"
    android:launchMode="singleTask">
    <intent-filter>
        <action android:name="android.intent.action.SEND" />
        <category android:name="android.intent.category.DEFAULT" />
        <data android:mimeType="text/plain" />
    </intent-filter>
</activity>

// ShareReceiverActivity.kt
class ShareReceiverActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (intent?.action == Intent.ACTION_SEND && intent.type == "text/plain") {
            val sharedText = intent.getStringExtra(Intent.EXTRA_TEXT).orEmpty()
            val extractedUrl = Regex("https?://\\\\S+").find(sharedText)?.value
            if (extractedUrl != null) {
                DownloadCoordinator.inspectAndQueue(
                    context = applicationContext,
                    url = extractedUrl,
                    autoStartIfPermitted = true
                )
            }
        }
        finish()
    }
}`;
// src/components/ShareSheetSimulator.tsx
var ShareSheetSimulator = ({ open, onClose }) => {
	const navigate = useNavigate();
	const [sharedText, setSharedText] = (0, import_react.useState)("Watch this clip /api/samples/tokyo-rain-720p.mp4");
	const [copiedKotlin, setCopiedKotlin] = (0, import_react.useState)(false);
	if (!open) return null;
	const handleSimulateShare = (e) => {
		e.preventDefault();
		const params = new URLSearchParams({
			text: sharedText,
			title: "Shared from External App",
			auto: "1"
		});
		onClose();
		navigate(`/share-target?${params.toString()}`);
	};
	const copyKotlin = async () => {
		await navigator.clipboard.writeText(KOTLIN_SHARE_INTENT_SNIPPET);
		setCopiedKotlin(true);
		setTimeout(() => setCopiedKotlin(false), 2e3);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Android & PWA Share Integration",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#181818] border-t sm:border border-stone-200 dark:border-[#292929] max-h-[90vh] flex flex-col overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between px-5 py-3.5 border-b border-stone-200 dark:border-[#292929]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4 text-[#FFD21F]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Share-to-Download (PWA & Android Intent)"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-stone-500 dark:text-[#999999]",
					"aria-label": "Close",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto p-5 space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-stone-100 dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs font-semibold text-[#FFD21F]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Test Incoming Share Sheet Intent" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-stone-600 dark:text-[#999999] leading-relaxed",
							children: [
								"When FlashDown is installed as a PWA on Android (or compiled natively with Kotlin), sharing any video from Facebook, TikTok, Instagram, or X routes the URL directly to",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
									className: "mx-1 text-stone-900 dark:text-white",
									children: "/share-target"
								}),
								" and starts permitted downloads automatically."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSimulateShare,
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: sharedText,
								onChange: (e) => setSharedText(e.target.value),
								rows: 2,
								className: "w-full rounded-xl bg-white dark:bg-[#121212] border border-stone-300 dark:border-[#292929] px-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-[#FFD21F]",
								placeholder: "Paste shared text or URL..."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								className: "w-full min-h-[44px] rounded-xl bg-[#FFD21F] text-[#121212] font-semibold text-xs flex items-center justify-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" }), "Simulate Share to FlashDown"]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-semibold text-stone-700 dark:text-[#CCCCCC]",
							children: "Native Android Kotlin Layer (`com.flashdown.app`)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => void copyKotlin(),
							className: "inline-flex items-center gap-1.5 text-xs text-[#B45309] dark:text-[#FFD21F] font-medium min-h-[36px] px-2",
							children: [copiedKotlin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), copiedKotlin ? "Copied" : "Copy Kotlin"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "rounded-xl bg-[#121212] border border-[#292929] p-3 text-[11px] font-mono-nums text-zinc-300 overflow-x-auto leading-relaxed",
						children: KOTLIN_SHARE_INTENT_SNIPPET
					})]
				})]
			})]
		})
	});
};
// src/download/downloadManager.ts
var DownloadManager = class {
	constructor() {
		this.tasks = [];
		this.activeJobs = /* @__PURE__ */ new Map();
		this.listeners = /* @__PURE__ */ new Set();
		this.completedListeners = /* @__PURE__ */ new Set();
		this.maxConcurrent = 3;
	}
	subscribe(listener) {
		this.listeners.add(listener);
		listener([...this.tasks]);
		return () => this.listeners.delete(listener);
	}
	onCompleted(listener) {
		this.completedListeners.add(listener);
		return () => this.completedListeners.delete(listener);
	}
	setMaxConcurrent(limit) {
		this.maxConcurrent = Math.max(1, Math.min(6, limit));
		this.pumpQueue();
	}
	getTasks() {
		return [...this.tasks];
	}
	emit() {
		const snapshot = [...this.tasks];
		this.listeners.forEach((fn) => fn(snapshot));
	}
	hasDuplicate(sourceUrl, quality) {
		return this.tasks.find((t) => t.sourceUrl === sourceUrl && t.quality === quality && t.status !== "canceled" && t.status !== "failed");
	}
	enqueue(metadata, format, options) {
		const id = `dl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
		const now = Date.now();
		const task = {
			id,
			title: metadata.title || "Media File",
			sourceUrl: metadata.sourceUrl,
			downloadUrl: format.downloadUrl,
			platform: metadata.platform,
			platformName: metadata.platformName,
			format: format.format,
			quality: format.quality,
			mimeType: format.mimeType,
			kind: format.kind,
			totalBytes: format.sizeBytes || 0,
			downloadedBytes: 0,
			progress: 0,
			speedBytesPerSec: 0,
			etaSeconds: null,
			resumable: format.resumable,
			priority: options?.priority ?? 0,
			status: "queued",
			thumbnailUrl: metadata.thumbnailUrl,
			durationSec: metadata.durationSec || 0,
			createdAt: now,
			updatedAt: now
		};
		this.tasks.unshift(task);
		this.emit();
		this.pumpQueue(options?.notify);
		return task;
	}
	pause(taskId) {
		const task = this.tasks.find((t) => t.id === taskId);
		if (!task) return;
		const job = this.activeJobs.get(taskId);
		if (job) {
			job.controller.abort();
			this.activeJobs.delete(taskId);
		}
		if (task.status === "downloading" || task.status === "queued") {
			task.status = "paused";
			task.speedBytesPerSec = 0;
			task.etaSeconds = null;
			task.updatedAt = Date.now();
			this.emit();
			this.pumpQueue();
		}
	}
	resume(taskId) {
		const task = this.tasks.find((t) => t.id === taskId);
		if (!task) return;
		if (task.status === "paused" || task.status === "failed") {
			task.status = "queued";
			task.errorMessage = void 0;
			task.updatedAt = Date.now();
			this.emit();
			this.pumpQueue();
		}
	}
	cancel(taskId) {
		const task = this.tasks.find((t) => t.id === taskId);
		if (!task) return;
		const job = this.activeJobs.get(taskId);
		if (job) {
			job.controller.abort();
			this.activeJobs.delete(taskId);
		}
		task.status = "canceled";
		task.speedBytesPerSec = 0;
		task.etaSeconds = null;
		task.updatedAt = Date.now();
		this.emit();
		this.pumpQueue();
	}
	removeTask(taskId) {
		this.cancel(taskId);
		this.tasks = this.tasks.filter((t) => t.id !== taskId);
		this.emit();
	}
	prioritize(taskId) {
		const task = this.tasks.find((t) => t.id === taskId);
		if (!task) return;
		task.priority += 10;
		this.tasks.sort((a, b) => b.priority - a.priority || b.createdAt - a.createdAt);
		this.emit();
	}
	pumpQueue(notify) {
		const activeCount = this.tasks.filter((t) => t.status === "downloading").length;
		if (activeCount >= this.maxConcurrent) return;
		const availableSlots = this.maxConcurrent - activeCount;
		const nextQueued = this.tasks.filter((t) => t.status === "queued").sort((a, b) => b.priority - a.priority || a.createdAt - b.createdAt).slice(0, availableSlots);
		for (const task of nextQueued) this.startTask(task, notify);
	}
	async startTask(task, notify) {
		const existingJob = this.activeJobs.get(task.id);
		const chunks = existingJob ? existingJob.chunks : [];
		const offset = task.resumable && existingJob ? existingJob.downloadedBytes : 0;
		if (!task.resumable && offset === 0) {
			chunks.length = 0;
			task.downloadedBytes = 0;
		}
		const controller = new AbortController();
		this.activeJobs.set(task.id, {
			controller,
			chunks,
			downloadedBytes: offset
		});
		task.status = "downloading";
		task.errorMessage = void 0;
		task.updatedAt = Date.now();
		this.emit();
		const streamEndpoint = resolveApiUrl(BUILTIN_SAMPLE_PATHS.has(task.downloadUrl) ? task.downloadUrl : `/api/media/stream?url=${encodeURIComponent(task.downloadUrl)}&download=0`);
		try {
			const headers = {};
			if (offset > 0 && task.resumable) headers.Range = `bytes=${offset}-`;
			const resp = await fetch(streamEndpoint, {
				headers,
				signal: controller.signal
			});
			if (!resp.ok || !resp.body) {
				const errData = await resp.json().catch(() => ({}));
				throw new Error(errData.error || `Download failed (${resp.status}).`);
			}
			const contentLength = Number(resp.headers.get("content-length") || "0");
			if (resp.status === 206) {
				const totalMatch = (resp.headers.get("content-range") || "").match(/\/(\d+)$/);
				if (totalMatch) task.totalBytes = Number(totalMatch[1]);
				else if (contentLength > 0) task.totalBytes = offset + contentLength;
			} else if (contentLength > 0) {
				task.totalBytes = contentLength;
				if (offset > 0) {
					chunks.length = 0;
					task.downloadedBytes = 0;
				}
			}
			const reader = resp.body.getReader();
			let lastTickTime = performance.now();
			let bytesSinceLastTick = 0;
			while (true) {
				const { done, value } = await reader.read();
				if (done) break;
				if (value) {
					chunks.push(value);
					task.downloadedBytes += value.byteLength;
					bytesSinceLastTick += value.byteLength;
					const jobState = this.activeJobs.get(task.id);
					if (jobState) jobState.downloadedBytes = task.downloadedBytes;
					const nowPerf = performance.now();
					const elapsedSec = (nowPerf - lastTickTime) / 1e3;
					if (elapsedSec >= .2) {
						const speed = bytesSinceLastTick / elapsedSec;
						task.speedBytesPerSec = speed;
						if (task.totalBytes > 0) {
							task.progress = Math.min(99.9, task.downloadedBytes / task.totalBytes * 100);
							const remaining = Math.max(0, task.totalBytes - task.downloadedBytes);
							task.etaSeconds = speed > 0 ? remaining / speed : null;
						} else task.progress = 50;
						task.updatedAt = Date.now();
						lastTickTime = nowPerf;
						bytesSinceLastTick = 0;
						this.emit();
					}
				}
			}
			const blob = new Blob(chunks, { type: task.mimeType || "video/mp4" });
			const finalSize = blob.size || task.downloadedBytes;
			task.downloadedBytes = finalSize;
			task.totalBytes = finalSize;
			task.progress = 100;
			task.speedBytesPerSec = 0;
			task.etaSeconds = 0;
			task.status = "completed";
			task.updatedAt = Date.now();
			this.activeJobs.delete(task.id);
			const mediaItem = {
				id: task.id,
				title: task.title,
				sourceUrl: task.sourceUrl,
				platform: task.platform,
				platformName: task.platformName,
				format: task.format,
				quality: task.quality,
				mimeType: task.mimeType || "video/mp4",
				kind: task.kind,
				sizeBytes: finalSize,
				durationSec: task.durationSec || 0,
				thumbnailUrl: task.thumbnailUrl,
				isFavorite: false,
				createdAt: Date.now(),
				blob
			};
			await saveLocalMedia(mediaItem);
			this.completedListeners.forEach((fn) => fn(mediaItem));
			this.triggerBrowserFileSave(mediaItem);
			if (notify && typeof Notification !== "undefined" && Notification.permission === "granted") new Notification("FlashDown Download Complete", {
				body: `${mediaItem.title} (${mediaItem.format}) is ready to play offline.`,
				icon: "/pwa-192x192.png"
			});
			this.emit();
			this.pumpQueue();
		} catch (err) {
			if (err instanceof DOMException && err.name === "AbortError") {
				if (task.status === "paused") this.activeJobs.set(task.id, {
					controller,
					chunks,
					downloadedBytes: task.downloadedBytes
				});
				return;
			}
			this.activeJobs.delete(task.id);
			task.status = "failed";
			task.speedBytesPerSec = 0;
			task.etaSeconds = null;
			task.errorMessage = err instanceof Error ? err.message : "Network interruption during download.";
			task.updatedAt = Date.now();
			this.emit();
			this.pumpQueue();
		}
	}
	triggerBrowserFileSave(item) {
		if (!item.blob) return;
		const ext = item.format.toLowerCase();
		const safeTitle = item.title.replace(/[^a-zA-Z0-9._\-\s]/g, "_").trim().slice(0, 80) || "flashdown_media";
		const url = URL.createObjectURL(item.blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${safeTitle}.${ext}`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		setTimeout(() => URL.revokeObjectURL(url), 5e3);
	}
};
var downloadManager = new DownloadManager();
// src/settings/SettingsContext.tsx
var SettingsContext = (0, import_react.createContext)(null);
function resolveTheme(pref) {
	if (pref === "system") return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
	return pref;
}
var SettingsProvider = ({ children }) => {
	const { user, authReady } = useAuth();
	const [settings, setSettings] = (0, import_react.useState)(DEFAULT_SETTINGS);
	const [resolvedTheme, setResolvedTheme] = (0, import_react.useState)("dark");
	(0, import_react.useEffect)(() => {
		getLocalSettings().then((loaded) => {
			setSettings(loaded);
			downloadManager.setMaxConcurrent(loaded.maxConcurrentDownloads);
		});
	}, []);
	(0, import_react.useEffect)(() => {
		const apply = () => {
			const next = resolveTheme(settings.theme);
			setResolvedTheme(next);
			const html = document.documentElement;
			if (next === "dark") {
				html.classList.add("dark");
				document.body.classList.add("bg-[#121212]", "text-white");
				document.body.classList.remove("bg-[#f5f5f4]", "text-[#121212]");
			} else {
				html.classList.remove("dark");
				document.body.classList.remove("bg-[#121212]", "text-white");
				document.body.classList.add("bg-[#f5f5f4]", "text-[#121212]");
			}
			const metaTheme = document.querySelector("meta[name=\"theme-color\"]");
			if (metaTheme) metaTheme.setAttribute("content", next === "dark" ? "#121212" : "#f5f5f4");
		};
		apply();
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		media.addEventListener("change", apply);
		return () => media.removeEventListener("change", apply);
	}, [settings.theme]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !user) return;
		const safeUid = user.uid.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128);
		const path = `users/${safeUid}`;
		const unsub = onSnapshot(doc(db, "users", safeUid), (snap) => {
			if (snap.exists()) {
				const data = snap.data();
				setSettings((prev) => {
					const merged = {
						...prev,
						wifiOnly: data.wifiOnly ?? prev.wifiOnly,
						mobileDataWarning: data.mobileDataWarning ?? prev.mobileDataWarning,
						maxConcurrentDownloads: data.maxConcurrentDownloads ?? prev.maxConcurrentDownloads,
						defaultVideoQuality: data.defaultVideoQuality ?? prev.defaultVideoQuality,
						defaultAudioQuality: data.defaultAudioQuality ?? prev.defaultAudioQuality,
						autoDetectClipboard: data.autoDetectClipboard ?? prev.autoDetectClipboard,
						autoDownloadSharedLinks: data.autoDownloadSharedLinks ?? prev.autoDownloadSharedLinks,
						theme: data.theme ?? prev.theme,
						language: data.language ?? prev.language,
						notificationsEnabled: data.notificationsEnabled ?? prev.notificationsEnabled
					};
					saveLocalSettings(merged);
					downloadManager.setMaxConcurrent(merged.maxConcurrentDownloads);
					return merged;
				});
			}
		}, (error) => {
			if (user.emailVerified) handleFirestoreError(error, OperationType.GET, path);
		});
		return () => unsub();
	}, [authReady, user]);
	const updateSettings = (0, import_react.useCallback)(async (patch) => {
		const next = {
			...settings,
			...patch
		};
		setSettings(next);
		downloadManager.setMaxConcurrent(next.maxConcurrentDownloads);
		await saveLocalSettings(next);
		if (user && user.emailVerified) await syncUserSettingsToFirestore(user.uid, next);
	}, [settings, user]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsContext.Provider, {
		value: {
			settings,
			updateSettings,
			resolvedTheme
		},
		children
	});
};
function useSettings() {
	const ctx = (0, import_react.useContext)(SettingsContext);
	if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
	return ctx;
}
// src/hooks/useDownloadManager.ts
function useDownloadManager() {
	const { user } = useAuth();
	const { settings } = useSettings();
	const [tasks, setTasks] = (0, import_react.useState)([]);
	const [library, setLibrary] = (0, import_react.useState)([]);
	const [trash, setTrash] = (0, import_react.useState)([]);
	const [playlists, setPlaylists] = (0, import_react.useState)([]);
	const [toastMessage, setToastMessage] = (0, import_react.useState)(null);
	const refreshStorage = (0, import_react.useCallback)(async () => {
		const [media, trashList, pl] = await Promise.all([
			getAllLocalMedia(),
			getAllTrash(),
			getPlaylists()
		]);
		setLibrary(media);
		setTrash(trashList);
		setPlaylists(pl);
	}, []);
	(0, import_react.useEffect)(() => {
		refreshStorage();
		const unsubTasks = downloadManager.subscribe(setTasks);
		const unsubCompleted = downloadManager.onCompleted((item) => {
			refreshStorage();
			if (user && user.emailVerified) syncDownloadRecordToFirestore(user.uid, item).catch((err) => console.error("Firestore download sync error:", err));
			setToastMessage(`Saved "${item.title}" to Play Library.`);
		});
		return () => {
			unsubTasks();
			unsubCompleted();
		};
	}, [refreshStorage, user]);
	(0, import_react.useEffect)(() => {
		if (!toastMessage) return;
		const t = setTimeout(() => setToastMessage(null), 4e3);
		return () => clearTimeout(t);
	}, [toastMessage]);
	return {
		tasks,
		library,
		trash,
		playlists,
		toastMessage,
		clearToast: () => setToastMessage(null),
		startDownload: (0, import_react.useCallback)((metadata, format, forceDuplicate = false) => {
			const navConn = navigator.connection;
			if (settings.wifiOnly && navConn?.type === "cellular") {
				setToastMessage("Wi-Fi Only mode is enabled. Switch to Wi-Fi or update Download Settings.");
				return {
					started: false,
					reason: "wifi_only"
				};
			}
			if (!forceDuplicate) {
				const dupTask = downloadManager.hasDuplicate(metadata.sourceUrl, format.quality);
				const dupLib = library.find((i) => i.sourceUrl === metadata.sourceUrl && i.quality === format.quality);
				if (dupTask || dupLib) return {
					started: false,
					reason: "duplicate"
				};
			}
			downloadManager.enqueue(metadata, format, { notify: settings.notificationsEnabled });
			setToastMessage(`Downloading ${metadata.title} (${format.quality})...`);
			return { started: true };
		}, [
			library,
			settings.notificationsEnabled,
			settings.wifiOnly
		]),
		pauseTask: (id) => downloadManager.pause(id),
		resumeTask: (id) => downloadManager.resume(id),
		cancelTask: (id) => downloadManager.cancel(id),
		removeTask: (id) => downloadManager.removeTask(id),
		prioritizeTask: (id) => downloadManager.prioritize(id),
		exportItemToDevice: (item) => downloadManager.triggerBrowserFileSave(item),
		toggleFavorite: (0, import_react.useCallback)(async (id) => {
			const target = library.find((i) => i.id === id);
			if (!target) return;
			const updated = {
				...target,
				isFavorite: !target.isFavorite
			};
			await saveLocalMedia(updated);
			await refreshStorage();
			if (user && user.emailVerified) await toggleFirestoreFavorite(user.uid, id, updated.isFavorite);
		}, [
			library,
			refreshStorage,
			user
		]),
		markPlayed: (0, import_react.useCallback)(async (id) => {
			const target = library.find((i) => i.id === id);
			if (!target) return;
			await saveLocalMedia({
				...target,
				lastPlayedAt: Date.now()
			});
			await refreshStorage();
		}, [library, refreshStorage]),
		deleteToTrash: (0, import_react.useCallback)(async (id) => {
			await moveMediaToTrash(id);
			await refreshStorage();
			if (user && user.emailVerified) await deleteFirestoreDownload(user.uid, id).catch(() => {});
			setToastMessage("Moved to Trash. You can restore it from Settings > Recover deleted files.");
		}, [refreshStorage, user]),
		restoreTrashItem: (0, import_react.useCallback)(async (id) => {
			const restored = await restoreFromTrash(id);
			await refreshStorage();
			if (restored && user && user.emailVerified) await syncDownloadRecordToFirestore(user.uid, restored).catch(() => {});
		}, [refreshStorage, user]),
		removeTrashForever: (0, import_react.useCallback)(async (id) => {
			await permanentlyDeleteTrashItem(id);
			await refreshStorage();
		}, [refreshStorage]),
		clearTrashAll: (0, import_react.useCallback)(async () => {
			await emptyTrash();
			await refreshStorage();
		}, [refreshStorage]),
		clearHistoryAll: (0, import_react.useCallback)(async () => {
			await clearAllDownloads();
			await refreshStorage();
		}, [refreshStorage]),
		hideInVault: (0, import_react.useCallback)(async (id) => {
			await moveDownloadToVault(id);
			await refreshStorage();
			setToastMessage("Moved media to Private Vault.");
		}, [refreshStorage]),
		createOrUpdatePlaylist: (0, import_react.useCallback)(async (name, itemIds, existingId) => {
			const now = Date.now();
			const playlist = {
				id: existingId || `pl_${now}_${Math.random().toString(36).slice(2, 6)}`,
				name: name.trim().slice(0, 80) || "My Playlist",
				itemIds: itemIds.slice(0, 100),
				createdAt: now,
				updatedAt: now
			};
			await savePlaylist(playlist);
			await refreshStorage();
			if (user && user.emailVerified) await syncPlaylistToFirestore(user.uid, playlist).catch(() => {});
			return playlist;
		}, [refreshStorage, user]),
		removePlaylist: (0, import_react.useCallback)(async (id) => {
			await deletePlaylist(id);
			await refreshStorage();
		}, [refreshStorage]),
		refreshStorage
	};
}
// src/hooks/useOnlineStatus.ts
function useOnlineStatus() {
	const [isOnline, setIsOnline] = (0, import_react.useState)(typeof navigator !== "undefined" ? navigator.onLine : true);
	(0, import_react.useEffect)(() => {
		const handleOnline = () => setIsOnline(true);
		const handleOffline = () => setIsOnline(false);
		window.addEventListener("online", handleOnline);
		window.addEventListener("offline", handleOffline);
		return () => {
			window.removeEventListener("online", handleOnline);
			window.removeEventListener("offline", handleOffline);
		};
	}, []);
	return isOnline;
}
// src/components/OfflineIndicator.tsx
var OfflineIndicator = () => {
	if (useOnlineStatus()) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed top-2 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-xl bg-[#191919] border border-[#FFD21F]/60 px-3.5 py-2 text-xs font-medium text-white shadow-lg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "w-3.5 h-3.5 text-[#FFD21F]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Offline Mode · Play saved media anytime" })]
	});
};
// src/hooks/usePWAInstall.ts
function usePWAInstall() {
	const [deferredPrompt, setDeferredPrompt] = (0, import_react.useState)(null);
	const [isInstalled, setIsInstalled] = (0, import_react.useState)(false);
	const [isIOS, setIsIOS] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
		setIsInstalled(isStandalone);
		const userAgent = window.navigator.userAgent.toLowerCase();
		setIsIOS(/iphone|ipad|ipod/.test(userAgent));
		const handleBeforeInstallPrompt = (e) => {
			e.preventDefault();
			setDeferredPrompt(e);
		};
		const handleAppInstalled = () => {
			setIsInstalled(true);
			setDeferredPrompt(null);
		};
		window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
		window.addEventListener("appinstalled", handleAppInstalled);
		return () => {
			window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
			window.removeEventListener("appinstalled", handleAppInstalled);
		};
	}, []);
	const install = async () => {
		if (!deferredPrompt) return false;
		await deferredPrompt.prompt();
		const { outcome } = await deferredPrompt.userChoice;
		if (outcome === "accepted") {
			setIsInstalled(true);
			setDeferredPrompt(null);
			return true;
		}
		return false;
	};
	return {
		isInstallable: !!deferredPrompt,
		isInstalled,
		isIOS,
		install
	};
}
// src/components/PWAInstallButton.tsx
var PWAInstallButton = ({ compact = false }) => {
	const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
	const [showIOSGuide, setShowIOSGuide] = (0, import_react.useState)(false);
	if (isInstalled) return null;
	if (isInstallable) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick: () => void install(),
		className: `inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFD21F] text-[#121212] font-semibold text-xs whitespace-nowrap shrink-0 min-h-[40px] px-3.5 py-2 hover:brightness-95 active:scale-[0.98] transition ${compact ? "" : "w-full"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4" }), "Install FlashDown App"]
	});
	if (isIOS) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick: () => setShowIOSGuide(true),
		className: "inline-flex items-center justify-center gap-2 rounded-xl border border-[#292929] dark:border-[#292929] bg-[#191919] text-white text-xs font-medium whitespace-nowrap shrink-0 min-h-[40px] px-3.5 py-2 hover:bg-[#222222]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-4 h-4 text-[#FFD21F]" }), "Install on iPhone"]
	}), showIOSGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm rounded-2xl bg-[#191919] border border-[#292929] p-5 text-white space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-base font-semibold",
						children: "Install FlashDown on iOS"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setShowIOSGuide(false),
						className: "min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#999999] hover:text-white",
						"aria-label": "Close",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
					className: "text-sm text-[#CCCCCC] space-y-2 list-decimal list-inside",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"Tap the Safari ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Share" }),
							" icon in the toolbar."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"Scroll down and tap ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Add to Home Screen" }),
							"."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"Tap ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Add" }),
							" to launch FlashDown in native fullscreen mode."
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setShowIOSGuide(false),
					className: "w-full min-h-[44px] rounded-xl bg-[#FFD21F] text-[#121212] font-semibold text-sm",
					children: "Got it"
				})
			]
		})
	})] });
	return null;
};
// src/navigation/BottomNav.tsx
var BottomNav = ({ activeDownloadsCount }) => {
	const linkClass = ({ isActive }) => `flex flex-col items-center justify-center min-h-[52px] flex-1 gap-1 transition-colors ${isActive ? "text-[#FFD21F]" : "text-stone-500 dark:text-[#999999] hover:text-stone-900 dark:hover:text-white"}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		"aria-label": "Primary navigation",
		className: "lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#181818]/95 backdrop-blur-md border-t border-stone-200 dark:border-[#292929] pb-safe",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-3 h-14 max-w-xl mx-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NavLink, {
					to: "/",
					end: true,
					className: linkClass,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-medium tracking-tight",
						children: "Download"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NavLink, {
					to: "/play",
					className: linkClass,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clapperboard, { className: "w-5 h-5" }), activeDownloadsCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FFD21F] text-[#121212] text-[10px] font-bold font-mono-nums flex items-center justify-center",
							children: activeDownloadsCount
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-medium tracking-tight",
						children: "Play"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NavLink, {
					to: "/settings",
					className: linkClass,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-medium tracking-tight",
						children: "Settings"
					})]
				})
			]
		})
	});
};
// src/layouts/AppShell.tsx
var AppShell = ({ children, activeDownloadsCount, toastMessage, onClearToast, onOpenShareSimulator }) => {
	const { isAdmin } = useAuth();
	const desktopLinkClass = ({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${isActive ? "bg-[#FFD21F]/15 text-[#B45309] dark:text-[#FFD21F]" : "text-stone-600 dark:text-[#999999] hover:bg-stone-100 dark:hover:bg-[#191919] hover:text-stone-900 dark:hover:text-white"}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#f5f5f4] dark:bg-[#121212] text-[#121212] dark:text-white flex flex-col lg:flex-row",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfflineIndicator, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r border-stone-200 dark:border-[#292929] bg-white dark:bg-[#181818] p-4 justify-between sticky top-0 h-screen",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 px-2 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: "/src/assets/images/flashdown_app_icon_1795711096484.jpg",
							alt: "FlashDown",
							className: "w-9 h-9 rounded-xl object-cover border border-[#292929]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display text-lg font-extrabold tracking-tight text-[#FFD21F]",
							children: "FlashDown"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "space-y-1",
						"aria-label": "Desktop navigation",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NavLink, {
								to: "/",
								end: true,
								className: desktopLinkClass,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NavLink, {
								to: "/play",
								className: desktopLinkClass,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clapperboard, { className: "w-4 h-4 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex-1",
										children: "Play & Queue"
									}),
									activeDownloadsCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-mono-nums font-bold text-[#FFD21F]",
										children: activeDownloadsCount
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NavLink, {
								to: "/settings",
								className: desktopLinkClass,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Settings" })]
							}),
							isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NavLink, {
								to: "/admin",
								className: desktopLinkClass,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Admin Console" })]
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2.5 pt-4 border-t border-stone-200 dark:border-[#292929]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: onOpenShareSimulator,
						className: "w-full min-h-[42px] px-3.5 rounded-xl border border-stone-200 dark:border-[#292929] bg-stone-50 dark:bg-[#191919] text-xs font-medium flex items-center gap-2 hover:border-[#FFD21F]/60 transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4 text-[#FFD21F]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Test Share Intent" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PWAInstallButton, {})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "flex-1 min-w-0 pb-20 lg:pb-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-w-5xl mx-auto w-full",
					children
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BottomNav, { activeDownloadsCount }),
			toastMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "status",
				className: "fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100%-2rem)] rounded-2xl bg-[#191919] border border-[#FFD21F]/40 px-4 py-3 text-xs text-white shadow-xl flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "leading-snug",
					children: toastMessage
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClearToast,
					className: "text-[#FFD21F] font-semibold shrink-0 px-2 py-1",
					children: "OK"
				})]
			})
		]
	});
};
// node_modules/@capacitor/core/dist/index.js
/*! Capacitor: https://capacitorjs.com/ - MIT License */
var ExceptionCode;
(function(ExceptionCode) {
	/**
	* API is not implemented.
	*
	* This usually means the API can't be used because it is not implemented for
	* the current platform.
	*/
	ExceptionCode["Unimplemented"] = "UNIMPLEMENTED";
	/**
	* API is not available.
	*
	* This means the API can't be used right now because:
	*   - it is currently missing a prerequisite, such as network connectivity
	*   - it requires a particular platform or browser version
	*/
	ExceptionCode["Unavailable"] = "UNAVAILABLE";
})(ExceptionCode || (ExceptionCode = {}));
var CapacitorException = class extends Error {
	constructor(message, code, data) {
		super(message);
		this.message = message;
		this.code = code;
		this.data = data;
	}
};
var getPlatformId = (win) => {
	var _a, _b;
	if (win === null || win === void 0 ? void 0 : win.androidBridge) return "android";
	else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) return "ios";
	else return "web";
};
var createCapacitor = (win) => {
	const capCustomPlatform = win.CapacitorCustomPlatform || null;
	const cap = win.Capacitor || {};
	const Plugins = cap.Plugins = cap.Plugins || {};
	const getPlatform = () => {
		return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
	};
	const isNativePlatform = () => getPlatform() !== "web";
	const isPluginAvailable = (pluginName) => {
		const plugin = registeredPlugins.get(pluginName);
		if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) return true;
		if (getPluginHeader(pluginName)) return true;
		return false;
	};
	const getPluginHeader = (pluginName) => {
		var _a;
		return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
	};
	const handleError = (err) => win.console.error(err);
	const registeredPlugins = /* @__PURE__ */ new Map();
	const registerPlugin = (pluginName, jsImplementations = {}) => {
		const registeredPlugin = registeredPlugins.get(pluginName);
		if (registeredPlugin) {
			console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
			return registeredPlugin.proxy;
		}
		const platform = getPlatform();
		const pluginHeader = getPluginHeader(pluginName);
		let jsImplementation;
		const loadPluginImplementation = async () => {
			if (!jsImplementation && platform in jsImplementations) jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
			else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
			return jsImplementation;
		};
		const createPluginMethod = (impl, prop) => {
			var _a, _b;
			if (pluginHeader) {
				const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
				if (methodHeader) {
					if (methodHeader.rtype === "promise") return (options) => cap.nativePromise(pluginName, prop.toString(), options);
					else return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
				} else if (impl) return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
			} else if (impl) return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
			else throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
		};
		const createPluginMethodWrapper = (prop) => {
			let remove;
			const wrapper = (...args) => {
				const p = loadPluginImplementation().then((impl) => {
					const fn = createPluginMethod(impl, prop);
					if (fn) {
						const p = fn(...args);
						remove = p === null || p === void 0 ? void 0 : p.remove;
						return p;
					} else throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
				});
				if (prop === "addListener") p.remove = async () => remove();
				return p;
			};
			wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
			Object.defineProperty(wrapper, "name", {
				value: prop,
				writable: false,
				configurable: false
			});
			return wrapper;
		};
		const addListener = createPluginMethodWrapper("addListener");
		const removeListener = createPluginMethodWrapper("removeListener");
		const addListenerNative = (eventName, callback) => {
			const call = addListener({ eventName }, callback).then((callbackId) => callbackId);
			const remove = async () => {
				const callbackId = await call;
				await removeListener({
					eventName,
					callbackId
				});
			};
			const p = new Promise((resolve) => call.then(() => resolve({ remove })));
			p.remove = async () => {
				console.warn(`Using addListener() without 'await' is deprecated.`);
				await remove();
			};
			return p;
		};
		const proxy = new Proxy({}, { get(_, prop) {
			switch (prop) {
				case "$$typeof": return;
				case "toJSON": return () => ({});
				case "addListener": return pluginHeader ? addListenerNative : addListener;
				case "removeListener": return removeListener;
				default: return createPluginMethodWrapper(prop);
			}
		} });
		Plugins[pluginName] = proxy;
		registeredPlugins.set(pluginName, {
			name: pluginName,
			proxy,
			platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
		});
		return proxy;
	};
	if (!cap.convertFileSrc) cap.convertFileSrc = (filePath) => filePath;
	cap.getPlatform = getPlatform;
	cap.handleError = handleError;
	cap.isNativePlatform = isNativePlatform;
	cap.isPluginAvailable = isPluginAvailable;
	cap.registerPlugin = registerPlugin;
	cap.Exception = CapacitorException;
	cap.DEBUG = !!cap.DEBUG;
	cap.isLoggingEnabled = !!cap.isLoggingEnabled;
	return cap;
};
var initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
var Capacitor = /*#__PURE__*/ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
var registerPlugin = Capacitor.registerPlugin;
/**
* Base class web plugins should extend.
*/
var WebPlugin = class {
	constructor() {
		this.listeners = {};
		this.retainedEventArguments = {};
		this.windowListeners = {};
	}
	addListener(eventName, listenerFunc) {
		let firstListener = false;
		if (!this.listeners[eventName]) {
			this.listeners[eventName] = [];
			firstListener = true;
		}
		this.listeners[eventName].push(listenerFunc);
		const windowListener = this.windowListeners[eventName];
		if (windowListener && !windowListener.registered) this.addWindowListener(windowListener);
		if (firstListener) this.sendRetainedArgumentsForEvent(eventName);
		const remove = async () => this.removeListener(eventName, listenerFunc);
		return Promise.resolve({ remove });
	}
	async removeAllListeners() {
		this.listeners = {};
		for (const listener in this.windowListeners) this.removeWindowListener(this.windowListeners[listener]);
		this.windowListeners = {};
	}
	notifyListeners(eventName, data, retainUntilConsumed) {
		const listeners = this.listeners[eventName];
		if (!listeners) {
			if (retainUntilConsumed) {
				let args = this.retainedEventArguments[eventName];
				if (!args) args = [];
				args.push(data);
				this.retainedEventArguments[eventName] = args;
			}
			return;
		}
		listeners.forEach((listener) => listener(data));
	}
	hasListeners(eventName) {
		var _a;
		return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
	}
	registerWindowListener(windowEventName, pluginEventName) {
		this.windowListeners[pluginEventName] = {
			registered: false,
			windowEventName,
			pluginEventName,
			handler: (event) => {
				this.notifyListeners(pluginEventName, event);
			}
		};
	}
	unimplemented(msg = "not implemented") {
		return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
	}
	unavailable(msg = "not available") {
		return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
	}
	async removeListener(eventName, listenerFunc) {
		const listeners = this.listeners[eventName];
		if (!listeners) return;
		const index = listeners.indexOf(listenerFunc);
		if (index !== -1) this.listeners[eventName].splice(index, 1);
		if (!this.listeners[eventName].length) this.removeWindowListener(this.windowListeners[eventName]);
	}
	addWindowListener(handle) {
		window.addEventListener(handle.windowEventName, handle.handler);
		handle.registered = true;
	}
	removeWindowListener(handle) {
		if (!handle) return;
		window.removeEventListener(handle.windowEventName, handle.handler);
		handle.registered = false;
	}
	sendRetainedArgumentsForEvent(eventName) {
		const args = this.retainedEventArguments[eventName];
		if (!args) return;
		delete this.retainedEventArguments[eventName];
		args.forEach((arg) => {
			this.notifyListeners(eventName, arg);
		});
	}
};
/******** END WEB VIEW PLUGIN ********/
/******** COOKIES PLUGIN ********/
/**
* Safely web encode a string value (inspired by js-cookie)
* @param str The string value to encode
*/
var encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
/**
* Safely web decode a string value (inspired by js-cookie)
* @param str The string value to decode
*/
var decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
var CapacitorCookiesPluginWeb = class extends WebPlugin {
	async getCookies() {
		const cookies = document.cookie;
		const cookieMap = {};
		cookies.split(";").forEach((cookie) => {
			if (cookie.length <= 0) return;
			let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
			key = decode(key).trim();
			value = decode(value).trim();
			cookieMap[key] = value;
		});
		return cookieMap;
	}
	async setCookie(options) {
		try {
			const encodedKey = encode(options.key);
			const encodedValue = encode(options.value);
			const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
			const path = (options.path || "/").replace("path=", "");
			const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
			document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async deleteCookie(options) {
		try {
			document.cookie = `${options.key}=; Max-Age=0`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearCookies() {
		try {
			const cookies = document.cookie.split(";") || [];
			for (const cookie of cookies) document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearAllCookies() {
		try {
			await this.clearCookies();
		} catch (error) {
			return Promise.reject(error);
		}
	}
};
registerPlugin("CapacitorCookies", { web: () => new CapacitorCookiesPluginWeb() });
/**
* Read in a Blob value and return it as a base64 string
* @param blob The blob value to convert to a base64 string
*/
var readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.onload = () => {
		const base64String = reader.result;
		resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
	};
	reader.onerror = (error) => reject(error);
	reader.readAsDataURL(blob);
});
/**
* Normalize an HttpHeaders map by lowercasing all of the values
* @param headers The HttpHeaders object to normalize
*/
var normalizeHttpHeaders = (headers = {}) => {
	const originalKeys = Object.keys(headers);
	return Object.keys(headers).map((k) => k.toLocaleLowerCase()).reduce((acc, key, index) => {
		acc[key] = headers[originalKeys[index]];
		return acc;
	}, {});
};
/**
* Builds a string of url parameters that
* @param params A map of url parameters
* @param shouldEncode true if you should encodeURIComponent() the values (true by default)
*/
var buildUrlParams = (params, shouldEncode = true) => {
	if (!params) return null;
	return Object.entries(params).reduce((accumulator, entry) => {
		const [key, value] = entry;
		let encodedValue;
		let item;
		if (Array.isArray(value)) {
			item = "";
			value.forEach((str) => {
				encodedValue = shouldEncode ? encodeURIComponent(str) : str;
				item += `${key}=${encodedValue}&`;
			});
			item.slice(0, -1);
		} else {
			encodedValue = shouldEncode ? encodeURIComponent(value) : value;
			item = `${key}=${encodedValue}`;
		}
		return `${accumulator}&${item}`;
	}, "").substr(1);
};
/**
* Build the RequestInit object based on the options passed into the initial request
* @param options The Http plugin options
* @param extra Any extra RequestInit values
*/
var buildRequestInit = (options, extra = {}) => {
	const output = Object.assign({
		method: options.method || "GET",
		headers: options.headers
	}, extra);
	const type = normalizeHttpHeaders(options.headers)["content-type"] || "";
	if (typeof options.data === "string") output.body = options.data;
	else if (type.includes("application/x-www-form-urlencoded")) {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(options.data || {})) params.set(key, value);
		output.body = params.toString();
	} else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
		const form = new FormData();
		if (options.data instanceof FormData) options.data.forEach((value, key) => {
			form.append(key, value);
		});
		else for (const key of Object.keys(options.data)) form.append(key, options.data[key]);
		output.body = form;
		const headers = new Headers(output.headers);
		headers.delete("content-type");
		output.headers = headers;
	} else if (type.includes("application/json") || typeof options.data === "object") output.body = JSON.stringify(options.data);
	return output;
};
var CapacitorHttpPluginWeb = class extends WebPlugin {
	/**
	* Perform an Http request given a set of options
	* @param options Options to build the HTTP request
	*/
	async request(options) {
		const requestInit = buildRequestInit(options, options.webFetchExtra);
		const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
		const url = urlParams ? `${options.url}?${urlParams}` : options.url;
		const response = await fetch(url, requestInit);
		const contentType = response.headers.get("content-type") || "";
		let { responseType = "text" } = response.ok ? options : {};
		if (contentType.includes("application/json")) responseType = "json";
		let data;
		let blob;
		switch (responseType) {
			case "arraybuffer":
			case "blob":
				blob = await response.blob();
				data = await readBlobAsBase64(blob);
				break;
			case "json":
				data = await response.json();
				break;
			default: data = await response.text();
		}
		const headers = {};
		response.headers.forEach((value, key) => {
			headers[key] = value;
		});
		return {
			data,
			headers,
			status: response.status,
			url: response.url
		};
	}
	/**
	* Perform an Http GET request given a set of options
	* @param options Options to build the HTTP request
	*/
	async get(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
	}
	/**
	* Perform an Http POST request given a set of options
	* @param options Options to build the HTTP request
	*/
	async post(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
	}
	/**
	* Perform an Http PUT request given a set of options
	* @param options Options to build the HTTP request
	*/
	async put(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
	}
	/**
	* Perform an Http PATCH request given a set of options
	* @param options Options to build the HTTP request
	*/
	async patch(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
	}
	/**
	* Perform an Http DELETE request given a set of options
	* @param options Options to build the HTTP request
	*/
	async delete(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
	}
};
registerPlugin("CapacitorHttp", { web: () => new CapacitorHttpPluginWeb() });
/******** END HTTP PLUGIN ********/
/******** SYSTEM BARS PLUGIN ********/
/**
* Available status bar styles.
*/
var SystemBarsStyle;
(function(SystemBarsStyle) {
	/**
	* Light system bar content on a dark background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Dark"] = "DARK";
	/**
	* For dark system bar content on a light background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Light"] = "LIGHT";
	/**
	* The style is based on the device appearance or the underlying content.
	* If the device is using Dark mode, the system bars content will be light.
	* If the device is using Light mode, the system bars content will be dark.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Default"] = "DEFAULT";
})(SystemBarsStyle || (SystemBarsStyle = {}));
/**
* Available system bar types.
*/
var SystemBarType;
(function(SystemBarType) {
	/**
	* The top status bar on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["StatusBar"] = "StatusBar";
	/**
	* The navigation bar (or gesture bar on iOS) on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["NavigationBar"] = "NavigationBar";
})(SystemBarType || (SystemBarType = {}));
var SystemBarsPluginWeb = class extends WebPlugin {
	async setStyle() {
		this.unavailable("not available for web");
	}
	async setAnimation() {
		this.unavailable("not available for web");
	}
	async show() {
		this.unavailable("not available for web");
	}
	async hide() {
		this.unavailable("not available for web");
	}
};
registerPlugin("SystemBars", { web: () => new SystemBarsPluginWeb() });
// src/native/miniBrowserBridge.ts
var MiniBrowserNative = registerPlugin("MiniBrowser");
function supportsNativeMiniBrowser() {
	return isNativeCapacitorApp();
}
async function openNativeMiniBrowser(url) {
	if (!isNativeCapacitorApp()) return { action: "closed" };
	return MiniBrowserNative.open({ url });
}
// node_modules/@capacitor-community/admob/dist/esm/native-ads/native-ad-template.enum.js
/**
* Layouts rendered by the native Google Mobile Ads SDK.
*
* The dimensions of a native ad slot must remain stable while it is used by a
* virtual scroller. `small` is intended for compact rows, while `medium`
* includes a larger media area.
*/
var NativeAdTemplate;
(function(NativeAdTemplate) {
	NativeAdTemplate["Small"] = "small";
	NativeAdTemplate["Medium"] = "medium";
})(NativeAdTemplate || (NativeAdTemplate = {}));
// node_modules/@capacitor-community/admob/dist/esm/definitions.js
var MaxAdContentRating;
(function(MaxAdContentRating) {
	/**
	* Content suitable for general audiences, including families.
	*/
	MaxAdContentRating["General"] = "General";
	/**
	* Content suitable for most audiences with parental guidance.
	*/
	MaxAdContentRating["ParentalGuidance"] = "ParentalGuidance";
	/**
	* Content suitable for teen and older audiences.
	*/
	MaxAdContentRating["Teen"] = "Teen";
	/**
	* Content suitable only for mature audiences.
	*/
	MaxAdContentRating["MatureAudience"] = "MatureAudience";
})(MaxAdContentRating || (MaxAdContentRating = {}));
// node_modules/@capacitor-community/admob/dist/esm/banner/banner-ad-plugin-events.enum.js
var BannerAdPluginEvents;
(function(BannerAdPluginEvents) {
	/**
	* Emits when the displayed banner size changes.
	*/
	BannerAdPluginEvents["SizeChanged"] = "bannerAdSizeChanged";
	/**
	* Emits when a banner ad has loaded.
	*/
	BannerAdPluginEvents["Loaded"] = "bannerAdLoaded";
	/**
	* Emits when a banner ad fails to load.
	*/
	BannerAdPluginEvents["FailedToLoad"] = "bannerAdFailedToLoad";
	/**
	* Emits when a banner opens an overlay after the user taps it.
	*/
	BannerAdPluginEvents["Opened"] = "bannerAdOpened";
	/**
	* Emits when the banner overlay is closed.
	*/
	BannerAdPluginEvents["Closed"] = "bannerAdClosed";
	/**
	* Emits when an impression is recorded for the banner ad.
	*/
	BannerAdPluginEvents["AdImpression"] = "bannerAdImpression";
	/**
	* Emits impression-level ad revenue data when a paid event is recorded.
	*/
	BannerAdPluginEvents["AdPaid"] = "bannerAdPaid";
})(BannerAdPluginEvents || (BannerAdPluginEvents = {}));
// node_modules/@capacitor-community/admob/dist/esm/banner/banner-ad-position.enum.js
/**
* @see https://developer.android.com/reference/android/widget/LinearLayout#attr_android:gravity
*/
var BannerAdPosition;
(function(BannerAdPosition) {
	/**
	* Positions the banner at the top center of the screen.
	*/
	BannerAdPosition["TOP_CENTER"] = "TOP_CENTER";
	/**
	* Positions the banner at the center of the screen.
	*/
	BannerAdPosition["CENTER"] = "CENTER";
	/**
	* Positions the banner at the bottom center of the screen.
	*/
	BannerAdPosition["BOTTOM_CENTER"] = "BOTTOM_CENTER";
})(BannerAdPosition || (BannerAdPosition = {}));
// node_modules/@capacitor-community/admob/dist/esm/banner/banner-ad-size.enum.js
/**
*  For more information:
*  https://developers.google.com/admob/ios/banner#banner_sizes
*  https://developers.google.com/android/reference/com/google/android/gms/ads/AdSize
*
* */
var BannerAdSize;
(function(BannerAdSize) {
	/**
	* Mobile Marketing Association (MMA)
	* banner ad size (320x50 density-independent pixels).
	*/
	BannerAdSize["BANNER"] = "BANNER";
	/**
	* Interactive Advertising Bureau (IAB)
	* full banner ad size (468x60 density-independent pixels).
	*/
	BannerAdSize["FULL_BANNER"] = "FULL_BANNER";
	/**
	* Large banner ad size (320x100 density-independent pixels).
	*/
	BannerAdSize["LARGE_BANNER"] = "LARGE_BANNER";
	/**
	* Interactive Advertising Bureau (IAB)
	* medium rectangle ad size (300x250 density-independent pixels).
	*/
	BannerAdSize["MEDIUM_RECTANGLE"] = "MEDIUM_RECTANGLE";
	/**
	* Interactive Advertising Bureau (IAB)
	* leaderboard ad size (728x90 density-independent pixels).
	*/
	BannerAdSize["LEADERBOARD"] = "LEADERBOARD";
	/**
	* A dynamically sized banner that is full-width and auto-height.
	*/
	BannerAdSize["ADAPTIVE_BANNER"] = "ADAPTIVE_BANNER";
	/**
	* A legacy smart banner sized to the screen width.
	* Retained for compatibility; use `ADAPTIVE_BANNER` for new integrations.
	*
	* @deprecated Use `ADAPTIVE_BANNER` instead.
	*/
	BannerAdSize["SMART_BANNER"] = "SMART_BANNER";
})(BannerAdSize || (BannerAdSize = {}));
// node_modules/@capacitor-community/admob/dist/esm/interstitial/interstitial-ad-plugin-events.enum.js
var InterstitialAdPluginEvents;
(function(InterstitialAdPluginEvents) {
	/**
	* Emits when an interstitial ad has loaded and is ready to show.
	*/
	InterstitialAdPluginEvents["Loaded"] = "interstitialAdLoaded";
	/**
	* Emits when an interstitial ad fails to load.
	*/
	InterstitialAdPluginEvents["FailedToLoad"] = "interstitialAdFailedToLoad";
	/**
	* Emits when an interstitial ad is shown.
	*/
	InterstitialAdPluginEvents["Showed"] = "interstitialAdShowed";
	/**
	* Emits when a loaded interstitial ad fails to show.
	*/
	InterstitialAdPluginEvents["FailedToShow"] = "interstitialAdFailedToShow";
	/**
	* Emits when an interstitial ad is dismissed.
	*/
	InterstitialAdPluginEvents["Dismissed"] = "interstitialAdDismissed";
	/**
	* Emits impression-level ad revenue data when a paid event is recorded.
	*/
	InterstitialAdPluginEvents["AdImpression"] = "interstitialAdImpression";
})(InterstitialAdPluginEvents || (InterstitialAdPluginEvents = {}));
// node_modules/@capacitor-community/admob/dist/esm/reward-interstitial/reward-interstitial-ad-plugin-events.enum.js
var RewardInterstitialAdPluginEvents;
(function(RewardInterstitialAdPluginEvents) {
	/**
	* Emits when a rewarded interstitial ad has loaded and is ready to show.
	*/
	RewardInterstitialAdPluginEvents["Loaded"] = "onRewardedInterstitialAdLoaded";
	/**
	* Emits when a rewarded interstitial ad fails to load.
	*/
	RewardInterstitialAdPluginEvents["FailedToLoad"] = "onRewardedInterstitialAdFailedToLoad";
	/**
	* Emits when a rewarded interstitial ad is shown.
	*/
	RewardInterstitialAdPluginEvents["Showed"] = "onRewardedInterstitialAdShowed";
	/**
	* Emits when a loaded rewarded interstitial ad fails to show.
	*/
	RewardInterstitialAdPluginEvents["FailedToShow"] = "onRewardedInterstitialAdFailedToShow";
	/**
	* Emits when a rewarded interstitial ad is dismissed.
	*
	* This event does not indicate whether the user earned a reward. Listen for
	* `Rewarded` separately before granting the reward.
	*/
	RewardInterstitialAdPluginEvents["Dismissed"] = "onRewardedInterstitialAdDismissed";
	/**
	* Emits when the user earns the advertised reward.
	*/
	RewardInterstitialAdPluginEvents["Rewarded"] = "onRewardedInterstitialAdReward";
	/**
	* Emits impression-level ad revenue data when a paid event is recorded.
	*/
	RewardInterstitialAdPluginEvents["AdImpression"] = "onRewardedInterstitialAdImpression";
})(RewardInterstitialAdPluginEvents || (RewardInterstitialAdPluginEvents = {}));
// node_modules/@capacitor-community/admob/dist/esm/reward/reward-ad-plugin-events.enum.js
var RewardAdPluginEvents;
(function(RewardAdPluginEvents) {
	/**
	* Emits when the SDK records a click on a rewarded ad.
	*/
	RewardAdPluginEvents["adClicked"] = "onRewardedVideoAdClicked";
	/**
	* Emits when a rewarded ad has loaded and is ready to show.
	*/
	RewardAdPluginEvents["Loaded"] = "onRewardedVideoAdLoaded";
	/**
	* Emits when a rewarded ad fails to load.
	*/
	RewardAdPluginEvents["FailedToLoad"] = "onRewardedVideoAdFailedToLoad";
	/**
	* Emits when a rewarded ad is shown.
	*/
	RewardAdPluginEvents["Showed"] = "onRewardedVideoAdShowed";
	/**
	* Emits when a loaded rewarded ad fails to show.
	*/
	RewardAdPluginEvents["FailedToShow"] = "onRewardedVideoAdFailedToShow";
	/**
	* Emits when a rewarded ad is dismissed.
	*
	* This event does not indicate whether the user earned a reward. Listen for
	* `Rewarded` separately before granting the reward.
	*/
	RewardAdPluginEvents["Dismissed"] = "onRewardedVideoAdDismissed";
	/**
	* Emits when the user earns the advertised reward.
	*/
	RewardAdPluginEvents["Rewarded"] = "onRewardedVideoAdReward";
	/**
	* Emits impression-level ad revenue data when a paid event is recorded.
	*/
	RewardAdPluginEvents["AdImpression"] = "onRewardedVideoAdImpression";
})(RewardAdPluginEvents || (RewardAdPluginEvents = {}));
// node_modules/@capacitor-community/admob/dist/esm/consent/consent-status.enum.js
/**
*  For more information:
*  https://developers.google.com/admob/unity/reference/namespace/google-mobile-ads/ump/api#consentstatus
*
* */
var AdmobConsentStatus;
(function(AdmobConsentStatus) {
	/**
	* User consent not required.
	*/
	AdmobConsentStatus["NOT_REQUIRED"] = "NOT_REQUIRED";
	/**
	* User consent already obtained.
	*/
	AdmobConsentStatus["OBTAINED"] = "OBTAINED";
	/**
	* User consent required but not yet obtained.
	*/
	AdmobConsentStatus["REQUIRED"] = "REQUIRED";
	/**
	* Unknown consent status, AdsConsent.requestInfoUpdate needs to be called to update it.
	*/
	AdmobConsentStatus["UNKNOWN"] = "UNKNOWN";
})(AdmobConsentStatus || (AdmobConsentStatus = {}));
// node_modules/@capacitor-community/admob/dist/esm/consent/consent-debug-geography.enum.js
/**
*  For more information:
*  https://developers.google.com/admob/unity/reference/namespace/google-mobile-ads/ump/api#debuggeography
*
* */
var AdmobConsentDebugGeography;
(function(AdmobConsentDebugGeography) {
	/**
	* Debug geography disabled.
	*/
	AdmobConsentDebugGeography[AdmobConsentDebugGeography["DISABLED"] = 0] = "DISABLED";
	/**
	* Geography appears as in EEA for debug devices.
	*/
	AdmobConsentDebugGeography[AdmobConsentDebugGeography["EEA"] = 1] = "EEA";
	/**
	* Geography appears as not in EEA for debug devices.
	* @deprecated
	*/
	AdmobConsentDebugGeography[AdmobConsentDebugGeography["NOT_EEA"] = 2] = "NOT_EEA";
	/**
	* Geography appears as in regulated US state for debug devices.
	*/
	AdmobConsentDebugGeography[AdmobConsentDebugGeography["US"] = 3] = "US";
	/**
	* Geography appears as OTHER state for debug devices.
	*/
	AdmobConsentDebugGeography[AdmobConsentDebugGeography["OTHER"] = 4] = "OTHER";
})(AdmobConsentDebugGeography || (AdmobConsentDebugGeography = {}));
// node_modules/@capacitor-community/admob/dist/esm/shared/ad-mob-revenue-data.interface.js
/**
* The precision of an impression-level ad value.
*/
var AdValuePrecision;
(function(AdValuePrecision) {
	/**
	* The ad value precision is unknown.
	*/
	AdValuePrecision[AdValuePrecision["Unknown"] = 0] = "Unknown";
	/**
	* The ad value is estimated from aggregated data.
	*/
	AdValuePrecision[AdValuePrecision["Estimated"] = 1] = "Estimated";
	/**
	* The ad value was provided by the publisher.
	*/
	AdValuePrecision[AdValuePrecision["PublisherProvided"] = 2] = "PublisherProvided";
	/**
	* The ad value is the precise value paid for this ad.
	*/
	AdValuePrecision[AdValuePrecision["Precise"] = 3] = "Precise";
})(AdValuePrecision || (AdValuePrecision = {}));
// node_modules/@capacitor-community/admob/dist/esm/app-open/app-open-ad-plugin-events.enum.js
var AppOpenAdPluginEvents;
(function(AppOpenAdPluginEvents) {
	/**
	* Emits when an App Open ad has loaded.
	*/
	AppOpenAdPluginEvents["Loaded"] = "appOpenAdLoaded";
	/**
	* Emits when an App Open ad fails to load.
	*/
	AppOpenAdPluginEvents["FailedToLoad"] = "appOpenAdFailedToLoad";
	/**
	* Emits when an App Open ad is shown.
	*/
	AppOpenAdPluginEvents["Opened"] = "appOpenAdOpened";
	/**
	* Emits when an App Open ad is dismissed.
	*/
	AppOpenAdPluginEvents["Closed"] = "appOpenAdClosed";
	/**
	* Emits when a loaded App Open ad fails to show.
	*/
	AppOpenAdPluginEvents["FailedToShow"] = "appOpenAdFailedToShow";
	/**
	* Emits impression-level ad revenue data when a paid event is recorded.
	*/
	AppOpenAdPluginEvents["AdImpression"] = "appOpenAdImpression";
})(AppOpenAdPluginEvents || (AppOpenAdPluginEvents = {}));
// node_modules/@capacitor-community/admob/dist/esm/native-ads/native-ad-plugin-events.enum.js
var NativeAdPluginEvents;
(function(NativeAdPluginEvents) {
	NativeAdPluginEvents["Loaded"] = "nativeAdLoaded";
	NativeAdPluginEvents["FailedToLoad"] = "nativeAdFailedToLoad";
	NativeAdPluginEvents["Clicked"] = "nativeAdClicked";
	NativeAdPluginEvents["AdImpression"] = "nativeAdImpression";
	NativeAdPluginEvents["Opened"] = "nativeAdOpened";
	NativeAdPluginEvents["Closed"] = "nativeAdClosed";
	NativeAdPluginEvents["AdPaid"] = "nativeAdPaid";
})(NativeAdPluginEvents || (NativeAdPluginEvents = {}));
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/" + dep;
};
var seen = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
var AdMob = registerPlugin("AdMob", { web: () => __vitePreload(() => import("./web-mvqdnqTI.js").then((m) => new m.AdMobWeb()), []) });
// src/services/admobService.ts
var ADMOB_TEST_BANNER_ID = "ca-app-pub-3940256099942544/6300978111";
var initialized = false;
async function ensureAdMobInitialized() {
	if (!isNativeCapacitorApp()) return false;
	if (initialized) return true;
	try {
		await AdMob.initialize({ initializeForTesting: true });
		initialized = true;
		return true;
	} catch {
		return false;
	}
}
async function showExperimentalBanner() {
	if (!await ensureAdMobInitialized()) return false;
	try {
		await AdMob.showBanner({
			adId: ADMOB_TEST_BANNER_ID,
			adSize: BannerAdSize.ADAPTIVE_BANNER,
			position: BannerAdPosition.BOTTOM_CENTER,
			margin: 68,
			isTesting: true
		});
		return true;
	} catch {
		return false;
	}
}
async function hideExperimentalBanner() {
	if (!isNativeCapacitorApp() || !initialized) return;
	try {
		await AdMob.hideBanner();
	} catch {}
}
// src/components/AdMobTestBanner.tsx
var AdMobTestBanner = () => {
	const isNative = isNativeCapacitorApp();
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	const [nativeActive, setNativeActive] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!isNative || dismissed) return;
		let mounted = true;
		showExperimentalBanner().then((ok) => {
			if (mounted) setNativeActive(ok);
		});
		return () => {
			mounted = false;
			hideExperimentalBanner();
		};
	}, [dismissed, isNative]);
	if (dismissed) return null;
	if (isNative) return nativeActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-hidden": "true",
		className: "h-[64px]"
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"aria-label": "AdMob experimental test advertisement",
		className: "relative z-10 rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] px-4 py-3 flex items-center justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-9 h-9 rounded-xl bg-[#FFD21F]/15 text-[#B45309] dark:text-[#FFD21F] flex items-center justify-center shrink-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "w-4 h-4" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "px-1.5 py-0.5 rounded bg-[#FFD21F] text-[#121212] text-[10px] font-bold uppercase tracking-wide",
						children: "Ad · Test"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold text-stone-900 dark:text-white truncate",
						children: "Google AdMob Experimental Banner"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[11px] font-mono-nums text-stone-500 dark:text-[#999999] truncate mt-0.5",
					children: ["Test Unit: ", ADMOB_TEST_BANNER_ID]
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => setDismissed(true),
			className: "min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-white shrink-0",
			"aria-label": "Hide test ad banner",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
		})]
	});
};
// src/providers/platformRegistry.ts
var SUPPORTED_PLATFORMS = [
	{
		id: "youtube",
		name: "YouTube",
		accentColor: "#FF2D2D",
		supportStatus: "official_embed",
		statusLabel: "Official Embedded Play",
		shortDescription: "Official oEmbed inspection, Data API v3 search, and embedded playback.",
		howToSteps: [
			"Copy any YouTube video or Shorts URL.",
			"Paste it into FlashDown Search or share directly from the YouTube app.",
			"Play seamlessly in the built-in official embedded player (YouTube ToS prohibits unauthorized stream downloads)."
		],
		linkHandlingNote: "Supports youtube.com, youtu.be, and music.youtube.com links.",
		sampleTestUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
	},
	{
		id: "whatsapp",
		name: "WhatsApp Status",
		accentColor: "#25D366",
		supportStatus: "android_saf",
		statusLabel: "Android Device Saver",
		shortDescription: "Save accessible local status photos and videos on Android via Storage Access Framework.",
		howToSteps: [
			"Open Settings > WhatsApp Status Saver.",
			"On Android, grant Storage Access Framework folder permission for accessible status media.",
			"Preview, favorite, or save permitted status photos and videos into your FlashDown library."
		],
		linkHandlingNote: "Local device media only; does not bypass WhatsApp encryption or private folders."
	},
	{
		id: "facebook",
		name: "Facebook",
		accentColor: "#1877F2",
		supportStatus: "authorized_api",
		statusLabel: "Authorized API",
		shortDescription: "Authorized Meta Graph API retrieval for user-owned or permitted Page videos.",
		howToSteps: [
			"Tap Share on a permitted Facebook video or Reel and pick FlashDown.",
			"FlashDown validates the link against the Meta Graph API integration.",
			"Requires FACEBOOK_ACCESS_TOKEN on the backend for authorized media exports."
		],
		linkHandlingNote: "Supports facebook.com and fb.watch URLs."
	},
	{
		id: "twitter",
		name: "Twitter/X",
		accentColor: "#E5E7EB",
		supportStatus: "authorized_api",
		statusLabel: "Authorized API / oEmbed",
		shortDescription: "Public post oEmbed lookup and X API v2 media metadata inspection.",
		howToSteps: [
			"Share or copy any x.com or twitter.com post link.",
			"Paste in Search to inspect post details.",
			"Configure TWITTER_BEARER_TOKEN on the server for X API v2 access."
		],
		linkHandlingNote: "Supports x.com and twitter.com status URLs."
	},
	{
		id: "tiktok",
		name: "TikTok",
		accentColor: "#25F4EE",
		supportStatus: "authorized_api",
		statusLabel: "oEmbed / Display API",
		shortDescription: "Real TikTok oEmbed metadata lookup and creator-authorized Display API workflow.",
		howToSteps: [
			"Tap Share in TikTok and select FlashDown or Copy Link.",
			"FlashDown fetches real title, creator, and thumbnail via TikTok oEmbed.",
			"Authorized exports require TIKTOK_CLIENT_KEY and TIKTOK_CLIENT_SECRET."
		],
		linkHandlingNote: "Supports tiktok.com and vm.tiktok.com links."
	},
	{
		id: "instagram",
		name: "Instagram",
		accentColor: "#E1306C",
		supportStatus: "authorized_api",
		statusLabel: "Authorized Graph API",
		shortDescription: "Authorized Instagram Graph API support for user-owned Reels and media.",
		howToSteps: [
			"Share an Instagram Reel or Post link to FlashDown.",
			"FlashDown validates the URL and checks Graph API credentials.",
			"Configure INSTAGRAM_ACCESS_TOKEN on the backend for Professional account exports."
		],
		linkHandlingNote: "Supports instagram.com/reel and instagram.com/p links."
	},
	{
		id: "pinterest",
		name: "Pinterest",
		accentColor: "#E60023",
		supportStatus: "restricted",
		statusLabel: "Official View / API v5",
		shortDescription: "Validates Pinterest pins and opens official pin media.",
		howToSteps: ["Copy a pinterest.com or pin.it link.", "Paste in Search to validate and open the official pin."],
		linkHandlingNote: "Third-party scraping is not performed; requires official Pinterest API v5 OAuth."
	},
	{
		id: "kwai",
		name: "Kwai",
		accentColor: "#FF6B00",
		supportStatus: "restricted",
		statusLabel: "Official App Only",
		shortDescription: "Recognizes Kwai links and directs users to creator-permitted in-app saving.",
		howToSteps: ["Paste a kwai.com link to verify its destination.", "Use Kwai’s official Save button when the creator allows downloads."],
		linkHandlingNote: "Kwai has no public third-party download API."
	},
	{
		id: "threads",
		name: "Threads",
		accentColor: "#D4D4D8",
		supportStatus: "restricted",
		statusLabel: "Official View / Meta API",
		shortDescription: "Validates Threads post URLs and links to official Threads viewing.",
		howToSteps: ["Copy a threads.net or threads.com post link.", "FlashDown verifies the link and provides quick official viewing."],
		linkHandlingNote: "Respects Meta Threads API permissions."
	},
	{
		id: "snapchat",
		name: "Snapchat",
		accentColor: "#FFFC00",
		supportStatus: "restricted",
		statusLabel: "Protected / Official View",
		shortDescription: "Recognizes Snapchat Spotlight & Story URLs without bypassing platform protections.",
		howToSteps: ["Paste a snapchat.com link to verify.", "Open directly in Snapchat to view."],
		linkHandlingNote: "Snapchat Stories and Spotlight media are restricted against external download."
	},
	{
		id: "dailymotion",
		name: "Dailymotion",
		accentColor: "#A855F7",
		supportStatus: "official_embed",
		statusLabel: "oEmbed & Embedded Play",
		shortDescription: "Fetches real Dailymotion oEmbed metadata and supports embedded playback.",
		howToSteps: ["Paste any dailymotion.com/video/... URL.", "Inspect real video metadata and play via the official embedded player."],
		linkHandlingNote: "Supports dailymotion.com and dai.ly links."
	},
	{
		id: "soundcloud",
		name: "SoundCloud",
		accentColor: "#FF5500",
		supportStatus: "official_embed",
		statusLabel: "oEmbed & Audio Player",
		shortDescription: "Official SoundCloud oEmbed metadata, embedded audio player, and API credential gating.",
		howToSteps: [
			"Paste a soundcloud.com track link in Search or Music.",
			"Play directly via the official SoundCloud embedded widget.",
			"Set SOUNDCLOUD_CLIENT_ID for creator-permitted downloads."
		],
		linkHandlingNote: "Supports soundcloud.com and on.soundcloud.com links."
	}
];
function detectPlatformFromUrl(rawUrl) {
	const trimmed = rawUrl.trim();
	if (!trimmed) return null;
	if (trimmed.startsWith("/api/samples/")) return "direct";
	try {
		const parsed = new URL(trimmed);
		const host = parsed.hostname.toLowerCase();
		if (/^(www\.|m\.|music\.)?(youtube\.com|youtu\.be)$/.test(host)) return "youtube";
		if (/^((www|m|web|l|lm|mbasic|touch|business)\.)?(facebook\.com|fb\.watch|fb\.com|fb\.me)$/.test(host)) return "facebook";
		if (/^((www|m)\.)?(instagram\.com|instagr\.am)$/.test(host)) return "instagram";
		if (/^((www|m|vm|vt)\.)?tiktok\.com$/.test(host)) return "tiktok";
		if (/^((www|m|mobile)\.)?(twitter\.com|x\.com)$/.test(host)) return "twitter";
		if (/^((www|m|on)\.)?soundcloud\.com$/.test(host)) return "soundcloud";
		if (/^(wa\.me|whatsapp\.com|api\.whatsapp\.com)$/.test(host)) return "whatsapp";
		if (/^((www|[a-z]{2})\.)?(pinterest\.com|pin\.it)$/.test(host)) return "pinterest";
		if (/^((www|m|s)\.)?(kwai\.com|kw\.ai)$/.test(host)) return "kwai";
		if (/^(www\.)?threads\.(net|com)$/.test(host)) return "threads";
		if (/^((www|story|t)\.)?snapchat\.com$/.test(host)) return "snapchat";
		if (/^((www|m)\.)?(dailymotion\.com|dai\.ly)$/.test(host)) return "dailymotion";
		if (/\.(mp4|webm|mov|m4v|mp3|m4a|aac|wav|ogg|opus)(\?.*)?$/i.test(parsed.pathname + parsed.search)) return "direct";
		return "direct";
	} catch {
		return null;
	}
}
function extractUrlFromSharedText(input) {
	const trimmed = input.trim();
	if (!trimmed) return null;
	if (trimmed.startsWith("/api/samples/")) return trimmed;
	const match = trimmed.match(/https?:\/\/[^\s"'<>]+/i);
	return match ? match[0] : null;
}
function getPlatformLabel(id) {
	if (id === "direct") return "Direct Media";
	return SUPPORTED_PLATFORMS.find((p) => p.id === id)?.name || id;
}
// src/components/MiniBrowserPanel.tsx
var SPEED_DIAL_SITES = [
	{
		id: "facebook",
		name: "Facebook",
		subtitle: "Browse Reels & Watch",
		url: "https://m.facebook.com",
		platform: "facebook"
	},
	{
		id: "youtube",
		name: "YouTube",
		subtitle: "Browse & Play Videos",
		url: "https://m.youtube.com",
		platform: "youtube"
	},
	{
		id: "twitter",
		name: "Twitter / X",
		subtitle: "Browse X Video Posts",
		url: "https://x.com",
		platform: "twitter"
	},
	{
		id: "instagram",
		name: "Instagram",
		subtitle: "Browse Reels & Clips",
		url: "https://www.instagram.com",
		platform: "instagram"
	},
	{
		id: "tiktok",
		name: "TikTok",
		subtitle: "Browse Short Videos",
		url: "https://www.tiktok.com",
		platform: "tiktok"
	},
	{
		id: "soundcloud",
		name: "SoundCloud",
		subtitle: "Browse Audio & Tracks",
		url: "https://soundcloud.com",
		platform: "soundcloud"
	},
	{
		id: "dailymotion",
		name: "Dailymotion",
		subtitle: "Watch & Play Channels",
		url: "https://www.dailymotion.com",
		platform: "dailymotion"
	},
	{
		id: "sample",
		name: "Sample HD Clip",
		subtitle: "Instant MP4 Test",
		url: "/api/samples/tokyo-rain-720p.mp4",
		platform: "direct"
	}
];
function normalizeBrowserInput(raw) {
	const trimmed = raw.trim();
	const extracted = extractUrlFromSharedText(trimmed);
	if (extracted) return {
		kind: "url",
		value: extracted
	};
	if (trimmed.startsWith("/api/samples/")) return {
		kind: "url",
		value: trimmed
	};
	if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/:?#].*)?$/i.test(trimmed) && !/\s/.test(trimmed)) return {
		kind: "url",
		value: `https://${trimmed}`
	};
	return {
		kind: "search",
		value: trimmed
	};
}
var MiniBrowserPanel = ({ initialUrl, onInspectResult }) => {
	const isNative = supportsNativeMiniBrowser();
	const [addressInput, setAddressInput] = (0, import_react.useState)(initialUrl || "");
	const [history, setHistory] = (0, import_react.useState)([]);
	const [historyIdx, setHistoryIdx] = (0, import_react.useState)(-1);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [inspecting, setInspecting] = (0, import_react.useState)(false);
	const [statusMessage, setStatusMessage] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [pageResult, setPageResult] = (0, import_react.useState)(null);
	const [searchItems, setSearchItems] = (0, import_react.useState)([]);
	const [activeStreamUrl, setActiveStreamUrl] = (0, import_react.useState)(null);
	const abortRef = (0, import_react.useRef)(null);
	const lastInitialRef = (0, import_react.useRef)(void 0);
	const currentUrl = historyIdx >= 0 ? history[historyIdx] : "";
	const inspectPageOrMedia = (0, import_react.useCallback)(async (targetUrl, capturedStreamUrls) => {
		setInspecting(true);
		setErrorMsg(null);
		setStatusMessage("Inspecting video & download options...");
		try {
			onInspectResult(await inspectMediaUrl(targetUrl, void 0, capturedStreamUrls, (msg) => setStatusMessage(msg)));
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Unable to inspect this URL for downloads.");
		} finally {
			setInspecting(false);
			setStatusMessage(null);
		}
	}, [onInspectResult]);
	const launchNativeWebView = (0, import_react.useCallback)(async (targetUrl) => {
		setErrorMsg(null);
		setStatusMessage("Opening interactive Mini Browser...");
		try {
			const res = await openNativeMiniBrowser(targetUrl);
			if (res.action === "inspect" && res.pageUrl) {
				setAddressInput(res.pageUrl);
				await inspectPageOrMedia(res.pageUrl, res.detectedMediaUrls);
			} else if (res.pageUrl) setAddressInput(res.pageUrl);
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Unable to launch native browser window.");
		} finally {
			setStatusMessage(null);
		}
	}, [inspectPageOrMedia]);
	const navigateTo = (0, import_react.useCallback)(async (rawInput, pushToHistory = true) => {
		const normalized = normalizeBrowserInput(rawInput);
		if (!normalized.value) return;
		setErrorMsg(null);
		setSearchItems([]);
		setActiveStreamUrl(null);
		if (normalized.kind === "search") {
			setLoading(true);
			setPageResult(null);
			setStatusMessage(`Searching "${normalized.value}"...`);
			try {
				const yt = await searchYouTubeOfficial(normalized.value);
				if (yt.configured && yt.items.length > 0) setSearchItems(yt.items);
				else {
					const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(normalized.value)}`;
					if (isNative) await launchNativeWebView(googleUrl);
					else setErrorMsg(yt.setupMessage || "Paste a full video/website link (e.g. https://m.facebook.com) to browse or download.");
				}
			} catch (err) {
				setErrorMsg(err instanceof Error ? err.message : "Search failed.");
			} finally {
				setLoading(false);
				setStatusMessage(null);
			}
			return;
		}
		const targetUrl = normalized.value;
		setAddressInput(targetUrl);
		if (targetUrl.startsWith("/api/samples/")) {
			await inspectPageOrMedia(targetUrl);
			return;
		}
		if (pushToHistory) setHistory((prev) => {
			const next = [...prev.slice(0, historyIdx + 1), targetUrl];
			setHistoryIdx(next.length - 1);
			return next;
		});
		abortRef.current?.abort();
		const controller = new AbortController();
		abortRef.current = controller;
		setLoading(true);
		setStatusMessage(`Loading ${targetUrl}...`);
		try {
			const info = await inspectBrowserPage(targetUrl, controller.signal);
			if (controller.signal.aborted) return;
			setPageResult(info);
			setAddressInput(info.finalUrl);
			if (info.isDirectMedia && info.detectedStreams[0]) setActiveStreamUrl(info.detectedStreams[0].url);
		} catch (err) {
			if (err instanceof DOMException && err.name === "AbortError") return;
			setErrorMsg(err instanceof Error ? err.message : "Could not load this page.");
		} finally {
			setLoading(false);
			setStatusMessage(null);
		}
	}, [
		historyIdx,
		inspectPageOrMedia,
		isNative,
		launchNativeWebView
	]);
	(0, import_react.useEffect)(() => {
		if (initialUrl && initialUrl !== lastInitialRef.current) {
			lastInitialRef.current = initialUrl;
			navigateTo(initialUrl, true);
		}
	}, [initialUrl, navigateTo]);
	const handleBack = () => {
		if (historyIdx > 0) {
			const prevIdx = historyIdx - 1;
			setHistoryIdx(prevIdx);
			navigateTo(history[prevIdx], false);
		} else {
			setHistoryIdx(-1);
			setPageResult(null);
			setSearchItems([]);
			setAddressInput("");
			setErrorMsg(null);
		}
	};
	const handleForward = () => {
		if (historyIdx >= 0 && historyIdx < history.length - 1) {
			const nextIdx = historyIdx + 1;
			setHistoryIdx(nextIdx);
			navigateTo(history[nextIdx], false);
		}
	};
	const handleHome = () => {
		setPageResult(null);
		setSearchItems([]);
		setActiveStreamUrl(null);
		setErrorMsg(null);
		setAddressInput("");
	};
	const handlePaste = async () => {
		try {
			const clip = await navigator.clipboard.readText();
			if (!clip.trim()) {
				setErrorMsg("Clipboard is empty.");
				return;
			}
			const extracted = extractUrlFromSharedText(clip) || clip.trim();
			setAddressInput(extracted);
			navigateTo(extracted, true);
		} catch {
			setErrorMsg("Clipboard permission denied. Paste the URL in the address bar.");
		}
	};
	const openSpeedDial = (site) => {
		if (site.url.startsWith("/api/samples/")) {
			inspectPageOrMedia(site.url);
			return;
		}
		if (isNative) {
			launchNativeWebView(site.url);
			return;
		}
		navigateTo(site.url, true);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 py-4 max-w-4xl mx-auto w-full space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-2.5 space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleBack,
							disabled: historyIdx < 0 && !pageResult && searchItems.length === 0,
							className: "min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-stone-600 dark:text-[#CCCCCC] hover:bg-stone-100 dark:hover:bg-[#242424] disabled:opacity-35",
							"aria-label": "Browser Back",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleForward,
							disabled: historyIdx < 0 || historyIdx >= history.length - 1,
							className: "min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-stone-600 dark:text-[#CCCCCC] hover:bg-stone-100 dark:hover:bg-[#242424] disabled:opacity-35",
							"aria-label": "Browser Forward",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => currentUrl ? void navigateTo(currentUrl, false) : handleHome(),
							className: "min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-stone-600 dark:text-[#CCCCCC] hover:bg-stone-100 dark:hover:bg-[#242424]",
							"aria-label": "Reload Page",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, { className: `w-4 h-4 ${loading ? "animate-spin text-[#FFD21F]" : ""}` })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleHome,
							className: "min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-stone-600 dark:text-[#CCCCCC] hover:bg-stone-100 dark:hover:bg-[#242424]",
							"aria-label": "Browser Home",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: (e) => {
								e.preventDefault();
								navigateTo(addressInput, true);
							},
							className: "flex-1 min-w-0 flex items-center gap-1.5 rounded-xl bg-stone-100 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] focus-within:border-[#FFD21F] px-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-4 h-4 text-stone-400 dark:text-[#999999] shrink-0" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: addressInput,
									onChange: (e) => setAddressInput(e.target.value),
									placeholder: "Paste URL (fb, youtube, x.com) or search...",
									"aria-label": "Mini browser URL address bar",
									className: "flex-1 min-w-0 bg-transparent text-xs sm:text-sm py-2.5 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-[#888888] focus:outline-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void handlePaste(),
									className: "min-h-[36px] min-w-[36px] flex items-center justify-center text-[#B45309] dark:text-[#FFD21F]",
									title: "Paste & Go",
									"aria-label": "Paste URL from clipboard",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardPaste, { className: "w-4 h-4" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void navigateTo(addressInput, true),
							disabled: loading || !addressInput.trim(),
							className: "min-h-[44px] px-4 rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold whitespace-nowrap shrink-0 disabled:opacity-50",
							children: "Go"
						})
					]
				}), (currentUrl || addressInput.trim()) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 pt-1 border-t border-stone-200 dark:border-[#242424]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: inspecting || !(currentUrl || addressInput.trim()),
						onClick: () => void inspectPageOrMedia(currentUrl || normalizeBrowserInput(addressInput).value, pageResult?.detectedStreams.map((s) => s.url)),
						className: "flex-1 min-h-[44px] px-4 rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50",
						children: [inspecting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Inspect & Download Video" })]
					}), isNative && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => void launchNativeWebView(currentUrl || normalizeBrowserInput(addressInput).value || "https://m.facebook.com"),
						className: "min-h-[44px] px-4 rounded-xl border border-[#FFD21F]/60 text-[#B45309] dark:text-[#FFD21F] text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Live WebView" })]
					})]
				})]
			}),
			statusMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl bg-[#FFD21F]/10 border border-[#FFD21F]/30 px-4 py-2.5 text-xs text-stone-800 dark:text-[#FFD21F] flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: statusMessage })]
			}),
			errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "alert",
				className: "rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-xs text-red-600 dark:text-red-300",
				children: errorMsg
			}),
			!pageResult && searchItems.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center justify-between gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-bold text-stone-900 dark:text-white",
						children: "FlashDown Mini Browser"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-stone-500 dark:text-[#999999]",
						children: isNative ? "Tap any site below to browse inside the app with automatic video detection and 1-tap download." : "Open any platform, paste any webpage URL, or inspect embedded streams right inside FlashDown."
					})] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
					children: SPEED_DIAL_SITES.map((site) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => openSpeedDial(site),
						className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] hover:border-[#FFD21F]/60 p-4 text-left transition flex flex-col gap-3 min-h-[112px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformIcon, {
							platform: site.platform,
							className: "w-9 h-9"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-stone-900 dark:text-white truncate",
								children: site.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-stone-500 dark:text-[#999999] truncate mt-0.5",
								children: site.subtitle
							})]
						})]
					}, site.id))
				})]
			}),
			searchItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold text-stone-500 dark:text-[#999999]",
					children: "Video Search Results"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
					children: searchItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] overflow-hidden flex flex-col",
						children: [item.thumbnailUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: item.thumbnailUrl,
							alt: item.title,
							referrerPolicy: "no-referrer",
							className: "w-full aspect-video object-cover"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 space-y-3 flex-1 flex flex-col justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold line-clamp-2",
								children: item.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-stone-500 dark:text-[#999999] mt-1",
								children: item.channelTitle
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void navigateTo(item.watchUrl, true),
									className: "flex-1 min-h-[44px] rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold inline-flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5 fill-current" }), "Open in Browser"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void inspectPageOrMedia(item.watchUrl),
									className: "min-h-[44px] px-3 rounded-xl border border-stone-300 dark:border-[#292929] text-xs font-semibold inline-flex items-center justify-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5" }), "Inspect"]
								})]
							})]
						})]
					}, item.videoId))
				})]
			}),
			pageResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4 space-y-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-3",
							children: [
								pageResult.thumbnailUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: pageResult.thumbnailUrl,
									alt: pageResult.title,
									referrerPolicy: "no-referrer",
									className: "w-20 h-14 rounded-xl object-cover shrink-0 border border-stone-200 dark:border-[#292929]"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-12 h-12 rounded-xl bg-[#FFD21F]/15 text-[#FFD21F] flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-5 h-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-bold text-stone-900 dark:text-white line-clamp-2",
											children: pageResult.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-stone-500 dark:text-[#999999] truncate mt-0.5",
											children: [
												pageResult.hostname,
												" · ",
												pageResult.finalUrl
											]
										}),
										pageResult.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-stone-600 dark:text-[#CCCCCC] line-clamp-2 mt-1.5",
											children: pageResult.description
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: pageResult.finalUrl,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "min-h-[44px] min-w-[44px] rounded-xl border border-stone-200 dark:border-[#292929] flex items-center justify-center text-stone-500 dark:text-[#CCCCCC] shrink-0",
									"aria-label": "Open external browser",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-4 h-4" })
								})
							]
						})
					}),
					activeStreamUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-2xl overflow-hidden border border-[#292929] bg-black aspect-video",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
							src: resolveApiUrl(`/api/media/stream?url=${encodeURIComponent(activeStreamUrl)}&download=0`),
							controls: true,
							playsInline: true,
							className: "w-full h-full"
						})
					}) : pageResult.embedUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-2xl overflow-hidden border border-[#292929] bg-black aspect-video",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
							src: pageResult.embedUrl,
							title: pageResult.title,
							className: "w-full h-full",
							allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
							allowFullScreen: true
						})
					}) : null,
					pageResult.detectedStreams.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#191919] border border-[#FFD21F]/40 p-4 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs font-bold text-[#B45309] dark:text-[#FFD21F]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [pageResult.detectedStreams.length, " Playable / Downloadable Stream(s) Found"] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: pageResult.detectedStreams.map((stream) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-stone-50 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] p-3 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold truncate",
										children: stream.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-stone-500 dark:text-[#999999] truncate",
										children: [
											stream.mimeType,
											" · ",
											stream.url
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setActiveStreamUrl(stream.url),
										className: "min-h-[40px] px-3 rounded-lg border border-stone-300 dark:border-[#292929] text-xs font-semibold",
										children: "Play"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void inspectPageOrMedia(stream.url),
										className: "min-h-[40px] px-3 rounded-lg bg-[#FFD21F] text-[#121212] text-xs font-bold",
										children: "Download"
									})]
								})]
							}, stream.url))
						})]
					}),
					pageResult.links.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4 space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-stone-500 dark:text-[#999999]",
							children: "Links Found on This Page (Tap to Navigate)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-1.5 max-h-72 overflow-y-auto",
							children: pageResult.links.map((lnk) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void navigateTo(lnk.url, true),
								className: "w-full min-h-[44px] px-3 py-2 rounded-xl bg-stone-50 dark:bg-[#121212] border border-stone-200 dark:border-[#292929] hover:border-[#FFD21F]/60 text-left flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-medium text-stone-900 dark:text-white truncate",
										children: lnk.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-stone-500 dark:text-[#888888] truncate",
										children: lnk.url
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5 text-[#FFD21F] shrink-0" })]
							}, lnk.url))
						})]
					})
				]
			})
		]
	});
};
// src/pages/DownloadPage.tsx
var DownloadPage = ({ onInspectResult, recentTasks }) => {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const { settings } = useSettings();
	const initialTabParam = searchParams.get("tab");
	const initialBrowserUrl = searchParams.get("url") || void 0;
	const [category, setCategory] = (0, import_react.useState)(initialTabParam === "browser" || initialTabParam === "youtube" || initialTabParam === "music" || initialTabParam === "more" ? initialTabParam : "search");
	const [inputVal, setInputVal] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [searchHistory, setSearchHistory] = (0, import_react.useState)([]);
	const [selectedGuide, setSelectedGuide] = (0, import_react.useState)(null);
	const [clipboardBannerUrl, setClipboardBannerUrl] = (0, import_react.useState)(null);
	const [ytQuery, setYtQuery] = (0, import_react.useState)("");
	const [ytLoading, setYtLoading] = (0, import_react.useState)(false);
	const [ytResults, setYtResults] = (0, import_react.useState)([]);
	const [ytSetupMsg, setYtSetupMsg] = (0, import_react.useState)(null);
	const [activeEmbedUrl, setActiveEmbedUrl] = (0, import_react.useState)(null);
	const abortRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		getSearchHistory().then(setSearchHistory);
	}, []);
	(0, import_react.useEffect)(() => {
		const tabParam = searchParams.get("tab");
		if (tabParam === "browser" || tabParam === "search" || tabParam === "youtube" || tabParam === "music" || tabParam === "more") setCategory(tabParam);
	}, [searchParams]);
	(0, import_react.useEffect)(() => {
		if (!settings.autoDetectClipboard) return;
		const checkClipboard = async () => {
			try {
				if (!navigator.clipboard || !navigator.clipboard.readText) return;
				const perm = await navigator.permissions?.query({ name: "clipboard-read" });
				if (perm && perm.state !== "granted") return;
				const url = extractUrlFromSharedText(await navigator.clipboard.readText());
				if (url && url !== inputVal) setClipboardBannerUrl(url);
			} catch {}
		};
		window.addEventListener("focus", checkClipboard);
		return () => window.removeEventListener("focus", checkClipboard);
	}, [inputVal, settings.autoDetectClipboard]);
	const detectedPlatform = detectPlatformFromUrl(inputVal);
	const handleInspect = async (targetUrl) => {
		const raw = (targetUrl ?? inputVal).trim();
		if (!raw) {
			setErrorMsg("Please paste a video, audio, or direct media URL.");
			return;
		}
		const extracted = extractUrlFromSharedText(raw) || raw;
		abortRef.current?.abort();
		const controller = new AbortController();
		abortRef.current = controller;
		setLoading(true);
		setErrorMsg(null);
		try {
			const updatedHist = await addSearchHistoryEntry(extracted);
			setSearchHistory(updatedHist);
			onInspectResult(await inspectMediaUrl(extracted, controller.signal));
		} catch (err) {
			if (err instanceof DOMException && err.name === "AbortError") return;
			setErrorMsg(err instanceof Error ? err.message : "Could not inspect this link. Please check the URL and try again.");
		} finally {
			setLoading(false);
		}
	};
	const handlePaste = async () => {
		try {
			const text = await navigator.clipboard.readText();
			if (!text.trim()) {
				setErrorMsg("Clipboard is empty. Copy a video link first.");
				return;
			}
			const extracted = extractUrlFromSharedText(text) || text.trim();
			setInputVal(extracted);
			setErrorMsg(null);
			await handleInspect(extracted);
		} catch {
			setErrorMsg("Clipboard permission denied. Paste the link manually into the box.");
		}
	};
	const handleYouTubeSearch = async (e) => {
		e.preventDefault();
		const q = ytQuery.trim();
		if (!q) return;
		if (q.startsWith("http://") || q.startsWith("https://")) {
			await handleInspect(q);
			return;
		}
		setYtLoading(true);
		setYtSetupMsg(null);
		try {
			const resp = await searchYouTubeOfficial(q);
			if (!resp.configured) {
				setYtSetupMsg(resp.setupMessage || "YouTube Data API key is not configured.");
				setYtResults([]);
			} else setYtResults(resp.items);
		} catch (err) {
			setYtSetupMsg(err instanceof Error ? err.message : "YouTube search failed.");
		} finally {
			setYtLoading(false);
		}
	};
	const tabClass = (active) => `relative px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors min-h-[44px] ${active ? "text-stone-900 dark:text-white font-semibold" : "text-stone-500 dark:text-[#999999] hover:text-stone-800 dark:hover:text-zinc-200"}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-[calc(100vh-4rem)] flex flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-30 bg-[#f5f5f4]/95 dark:bg-[#121212]/95 backdrop-blur-md border-b border-stone-200 dark:border-[#292929]/70 pt-safe",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center justify-center sm:justify-start gap-3 sm:gap-6 px-4 max-w-4xl mx-auto overflow-x-auto",
					children: [
						["search", "Search"],
						["browser", "Browser"],
						["youtube", "YouTube"],
						["music", "Music"],
						["more", "More"]
					].map(([id, label]) => {
						const active = category === id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setCategory(id),
							className: tabClass(active),
							children: [label, active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute bottom-0 left-2 right-2 h-[3px] rounded-full bg-[#FFD21F]" })]
						}, id);
					})
				})
			}),
			category === "browser" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniBrowserPanel, {
				initialUrl: initialBrowserUrl,
				onInspectResult
			}),
			category === "search" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex-1 px-4 pt-6 pb-8 space-y-7 max-w-3xl mx-auto w-full",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						"aria-hidden": "true",
						className: "pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden opacity-35 dark:opacity-40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-6 gap-3 -rotate-12 -translate-y-8 scale-110",
							children: SUPPORTED_PLATFORMS.slice(0, 12).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-14 rounded-2xl bg-stone-200/70 dark:bg-[#191919] border border-stone-300/40 dark:border-[#292929] flex items-center justify-center opacity-50",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformIcon, {
									platform: p.id,
									className: "w-6 h-6"
								})
							}, p.id))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-b from-transparent via-[#f5f5f4]/70 dark:via-[#121212]/75 to-[#f5f5f4] dark:to-[#121212]" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "relative z-10 pt-6 sm:pt-10 space-y-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col items-center text-center space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: "/src/assets/images/flashdown_app_icon_1795711096484.jpg",
										alt: "FlashDown",
										className: "w-9 h-9 rounded-xl object-cover border border-[#292929]"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#FFD21F]",
										children: "FlashDown"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-stone-500 dark:text-[#999999] max-w-sm",
									children: "Paste a permitted media link or share directly from any mobile app."
								})]
							}),
							clipboardBannerUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-white dark:bg-[#191919] border border-[#FFD21F]/50 px-4 py-3 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-[#B45309] dark:text-[#FFD21F]",
										children: "Copied link detected"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-stone-600 dark:text-[#999999] truncate",
										children: clipboardBannerUrl
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										setInputVal(clipboardBannerUrl);
										handleInspect(clipboardBannerUrl);
										setClipboardBannerUrl(null);
									},
									className: "px-3 py-2 rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold whitespace-nowrap shrink-0",
									children: "Inspect"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: (e) => {
									e.preventDefault();
									handleInspect();
								},
								className: "space-y-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 rounded-full bg-white dark:bg-[#191919] border border-stone-300 dark:border-[#292929] focus-within:border-[#FFD21F] px-3 py-1.5 shadow-sm transition-colors",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-9 h-9 flex items-center justify-center text-stone-400 dark:text-[#999999] shrink-0",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												value: inputVal,
												onChange: (e) => {
													setInputVal(e.target.value);
													if (errorMsg) setErrorMsg(null);
												},
												placeholder: "Paste video link or search to download",
												"aria-label": "Paste video link or search to download",
												className: "flex-1 min-w-0 bg-transparent text-sm text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-[#999999] focus:outline-none py-2"
											}),
											inputVal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setInputVal(""),
												className: "min-h-[36px] min-w-[36px] flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-white",
												"aria-label": "Clear link",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => void handlePaste(),
												className: "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium text-stone-600 dark:text-[#CCCCCC] hover:bg-stone-100 dark:hover:bg-[#292929] shrink-0",
												title: "Paste URL from clipboard",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardPaste, { className: "w-3.5 h-3.5 text-[#FFD21F]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "hidden sm:inline",
													children: "Paste"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												disabled: loading,
												"aria-label": "Inspect and download URL",
												className: "w-10 h-10 rounded-full bg-[#FFD21F] text-[#121212] flex items-center justify-center shrink-0 hover:brightness-95 active:scale-95 transition disabled:opacity-60",
												children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-5 h-5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-5 h-5 stroke-[2.5]" })
											})
										]
									}),
									detectedPlatform && inputVal.trim() && !errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-center gap-2 text-xs text-stone-500 dark:text-[#999999]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Detected platform:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-stone-900 dark:text-[#FFD21F]",
											children: getPlatformLabel(detectedPlatform)
										})]
									}),
									errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "alert",
										className: "rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-600 dark:text-red-300 text-center",
										children: errorMsg
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "relative z-10 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-semibold text-stone-800 dark:text-white",
								children: "Try Permitted Media & Embeds"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setCategory("more"),
								className: "text-xs font-medium text-[#B45309] dark:text-[#FFD21F] inline-flex items-center gap-1",
								children: ["All platforms ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
							children: QUICK_SAMPLE_MEDIA.map((sample) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => {
									setInputVal(sample.url);
									handleInspect(sample.url);
								},
								className: "text-left rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] hover:border-[#FFD21F]/60 p-3.5 transition space-y-2.5 group",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [sample.thumbnailUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: sample.thumbnailUrl,
										alt: sample.title,
										referrerPolicy: "no-referrer",
										className: "w-12 h-12 rounded-xl object-cover shrink-0 border border-stone-200 dark:border-[#292929]"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformIcon, {
										platform: "youtube",
										className: "w-12 h-12 shrink-0"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold text-stone-900 dark:text-white line-clamp-2 group-hover:text-[#B45309] dark:group-hover:text-[#FFD21F]",
											children: sample.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-stone-500 dark:text-[#999999] mt-0.5 truncate",
											children: sample.subtitle
										})]
									})]
								})
							}, sample.id))
						})]
					}),
					recentTasks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "relative z-10 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-semibold",
								children: "Recent Downloads"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => navigate("/play"),
								className: "text-xs font-medium text-[#B45309] dark:text-[#FFD21F]",
								children: [
									"Manage Queue (",
									recentTasks.length,
									")"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: recentTasks.slice(0, 3).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => navigate("/play"),
								className: "w-full rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-3 flex items-center justify-between gap-3 text-left",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold truncate",
										children: t.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-stone-500 dark:text-[#999999] mt-0.5 font-mono-nums",
										children: [
											t.platformName,
											" · ",
											t.quality,
											" · ",
											t.status,
											" (",
											t.progress.toFixed(0),
											"%)"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4 text-[#FFD21F] shrink-0" })]
							}, t.id))
						})]
					}),
					searchHistory.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "relative z-10 space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 text-xs font-semibold text-stone-500 dark:text-[#999999]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Recent Links" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => {
									clearSearchHistory().then(() => setSearchHistory([]));
								},
								className: "inline-flex items-center gap-1 text-xs text-stone-500 hover:text-red-400 min-h-[32px] px-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), "Clear"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-1.5",
							children: searchHistory.slice(0, 5).map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => {
									setInputVal(entry);
									handleInspect(entry);
								},
								className: "w-full text-left px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] text-xs text-stone-700 dark:text-[#CCCCCC] truncate hover:border-[#FFD21F]/50",
								children: entry
							}, entry))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "relative z-10 rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs font-semibold text-[#B45309] dark:text-[#FFD21F]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share-to-Download Tip" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-stone-600 dark:text-[#999999] leading-relaxed",
							children: "Install FlashDown to your home screen to appear in your Android Share Sheet. Sharing any permitted link automatically opens FlashDown and prepares your download."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdMobTestBanner, {})
				]
			}),
			category === "youtube" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-6 max-w-3xl mx-auto w-full space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold",
							children: "YouTube Discovery & Official Player"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-stone-500 dark:text-[#999999]",
							children: "Search via official YouTube Data API v3 or paste a YouTube link for instant oEmbed metadata and embedded playback."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleYouTubeSearch,
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: ytQuery,
							onChange: (e) => setYtQuery(e.target.value),
							placeholder: "Search YouTube or paste youtube.com link...",
							className: "flex-1 min-h-[44px] rounded-xl bg-white dark:bg-[#191919] border border-stone-300 dark:border-[#292929] px-4 text-sm focus:outline-none focus:border-[#FFD21F]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: ytLoading,
							className: "min-h-[44px] px-5 rounded-xl bg-[#FFD21F] text-[#121212] font-semibold text-sm flex items-center gap-2 shrink-0",
							children: [ytLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4" }), "Go"]
						})]
					}),
					activeEmbedUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-2xl overflow-hidden border border-[#292929] bg-black aspect-video",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
							src: activeEmbedUrl,
							title: "YouTube Embedded Player",
							className: "w-full h-full",
							allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
							allowFullScreen: true
						})
					}),
					ytSetupMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4 space-y-3 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-[#B45309] dark:text-[#FFD21F]",
								children: "Official YouTube Search Configuration"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-stone-600 dark:text-[#999999] leading-relaxed",
								children: ytSetupMsg
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => void handleInspect("https://www.youtube.com/watch?v=aqz-KE-bpKQ"),
								className: "px-4 py-2 rounded-xl bg-[#FFD21F] text-[#121212] font-semibold",
								children: "Test Official YouTube oEmbed Video"
							})
						]
					}),
					ytResults.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: ytResults.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] overflow-hidden flex flex-col",
							children: [item.thumbnailUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: item.thumbnailUrl,
								alt: item.title,
								referrerPolicy: "no-referrer",
								className: "w-full aspect-video object-cover"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3.5 flex-1 flex flex-col justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-semibold line-clamp-2",
									children: item.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-stone-500 dark:text-[#999999] mt-1",
									children: item.channelTitle
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => setActiveEmbedUrl(item.embedUrl),
										className: "flex-1 min-h-[38px] rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-semibold flex items-center justify-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5 fill-current" }), "Play Here"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: item.watchUrl,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "min-h-[38px] px-3 rounded-xl border border-stone-300 dark:border-[#292929] text-xs flex items-center justify-center",
										"aria-label": "Open on YouTube",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5" })
									})]
								})]
							})]
						}, item.videoId))
					})
				]
			}),
			category === "music" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-6 max-w-3xl mx-auto w-full space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold",
							children: "Music & Audio Downloader"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-stone-500 dark:text-[#999999]",
							children: "Download permitted MP3, M4A, AAC, WAV, and OGG audio links or play SoundCloud tracks via official embed."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-4 flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: "/src/assets/images/sample_audio_cover_1795711098671.jpg",
								alt: "Midnight Synth Session",
								className: "w-14 h-14 rounded-xl object-cover shrink-0 border border-[#292929]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold truncate",
									children: "Midnight Synth Session"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-stone-500 dark:text-[#999999]",
									children: "MP3 · 192kbps · Permitted Sample Track"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => void handleInspect("/api/samples/midnight-session.mp3"),
							className: "min-h-[42px] px-4 rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold shrink-0 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4" }), "Get MP3"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: (e) => {
							e.preventDefault();
							handleInspect();
						},
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: inputVal,
							onChange: (e) => setInputVal(e.target.value),
							placeholder: "Paste .mp3 / .m4a / .wav or SoundCloud URL...",
							className: "flex-1 min-h-[44px] rounded-xl bg-white dark:bg-[#191919] border border-stone-300 dark:border-[#292929] px-4 text-sm focus:outline-none focus:border-[#FFD21F]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							className: "min-h-[44px] px-5 rounded-xl bg-[#FFD21F] text-[#121212] font-semibold text-sm flex items-center gap-1.5 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music, { className: "w-4 h-4" }), "Inspect"]
						})]
					})
				]
			}),
			category === "more" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-4 py-5 max-w-5xl mx-auto w-full space-y-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5",
					children: SUPPORTED_PLATFORMS.map((platform) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative overflow-hidden rounded-2xl bg-white dark:bg-[#191919] border border-stone-200 dark:border-[#292929] p-5 min-h-[126px] flex flex-col justify-between",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative z-10 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4 text-stone-400 dark:text-[#999999] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-base font-semibold text-stone-900 dark:text-white",
										children: platform.name
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] text-stone-500 dark:text-[#999999]",
									children: platform.statusLabel
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "relative z-10 mt-5 flex items-center justify-between",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setSelectedGuide(platform),
									className: "min-h-[38px] px-5 rounded-full bg-[#FFD21F] text-[#121212] text-xs font-bold hover:brightness-95 active:scale-95 transition",
									children: "How to start"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								"aria-hidden": "true",
								className: "pointer-events-none absolute -bottom-2 -right-2 rotate-[-12deg] opacity-65",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformIcon, {
									platform: platform.id,
									className: "w-16 h-16"
								})
							})
						]
					}, platform.id))
				})
			}),
			selectedGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm",
				role: "dialog",
				"aria-modal": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#181818] border-t sm:border border-stone-200 dark:border-[#292929] p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformIcon, {
									platform: selectedGuide.id,
									className: "w-9 h-9"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-base font-bold",
									children: selectedGuide.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-stone-500 dark:text-[#999999]",
									children: selectedGuide.statusLabel
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setSelectedGuide(null),
								className: "min-h-[40px] min-w-[40px] flex items-center justify-center text-stone-500 dark:text-[#999999]",
								"aria-label": "Close",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-stone-600 dark:text-[#CCCCCC] leading-relaxed",
							children: selectedGuide.shortDescription
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "space-y-2 text-xs text-stone-700 dark:text-[#CCCCCC] list-decimal list-inside",
							children: selectedGuide.howToSteps.map((step, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "leading-relaxed",
								children: step
							}, idx))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-stone-500 dark:text-[#999999]",
							children: selectedGuide.linkHandlingNote
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-2 pt-2",
							children: selectedGuide.id === "whatsapp" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => {
									setSelectedGuide(null);
									navigate("/settings?tool=whatsapp");
								},
								className: "flex-1 min-h-[44px] rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold",
								children: "Open Status Saver"
							}) : selectedGuide.sampleTestUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => {
									const testUrl = selectedGuide.sampleTestUrl;
									setSelectedGuide(null);
									setCategory("search");
									setInputVal(testUrl);
									handleInspect(testUrl);
								},
								className: "flex-1 min-h-[44px] rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold",
								children: "Try Official Sample Link"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => {
									setSelectedGuide(null);
									setCategory("search");
								},
								className: "flex-1 min-h-[44px] rounded-xl bg-[#FFD21F] text-[#121212] text-xs font-bold",
								children: [
									"Paste ",
									selectedGuide.name,
									" Link"
								]
							})
						})
					]
				})
			})
		]
	});
};
// src/player/MediaPlayerModal.tsx
var SPEEDS = [
	.5,
	.75,
	1,
	1.25,
	1.5,
	2
];
var MediaPlayerModal = ({ item, playlist, onSelectTrack, onClose, onPlayed }) => {
	const mediaRef = (0, import_react.useRef)(null);
	const containerRef = (0, import_react.useRef)(null);
	const subtitleInputRef = (0, import_react.useRef)(null);
	const [isPlaying, setIsPlaying] = (0, import_react.useState)(false);
	const [currentTime, setCurrentTime] = (0, import_react.useState)(0);
	const [duration, setDuration] = (0, import_react.useState)(0);
	const [playbackRate, setPlaybackRate] = (0, import_react.useState)(1);
	const [volume, setVolume] = (0, import_react.useState)(1);
	const [isMuted, setIsMuted] = (0, import_react.useState)(false);
	const [subtitleUrl, setSubtitleUrl] = (0, import_react.useState)(null);
	const objectUrl = (0, import_react.useMemo)(() => {
		if (!item?.blob) return item?.sourceUrl || null;
		return URL.createObjectURL(item.blob);
	}, [item]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (objectUrl && objectUrl.startsWith("blob:")) URL.revokeObjectURL(objectUrl);
		};
	}, [objectUrl]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (subtitleUrl) URL.revokeObjectURL(subtitleUrl);
		};
	}, [subtitleUrl]);
	(0, import_react.useEffect)(() => {
		if (!item) return;
		onPlayed?.(item.id);
		if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({
			title: item.title,
			artist: item.platformName,
			album: "FlashDown Offline Library"
		});
	}, [item, onPlayed]);
	if (!item || !objectUrl) return null;
	const currentIndex = playlist.findIndex((x) => x.id === item.id);
	const hasPrev = currentIndex > 0;
	const hasNext = currentIndex >= 0 && currentIndex < playlist.length - 1;
	const togglePlay = () => {
		const el = mediaRef.current;
		if (!el) return;
		if (el.paused) el.play();
		else el.pause();
	};
	const cycleSpeed = () => {
		const next = SPEEDS[(SPEEDS.indexOf(playbackRate) + 1) % SPEEDS.length];
		setPlaybackRate(next);
		if (mediaRef.current) mediaRef.current.playbackRate = next;
	};
	const togglePiP = async () => {
		const el = mediaRef.current;
		if (!el || item.kind === "audio") return;
		try {
			if (document.pictureInPictureElement) await document.exitPictureInPicture();
			else if (document.pictureInPictureEnabled) await el.requestPictureInPicture();
		} catch {}
	};
	const toggleFullscreen = async () => {
		const container = containerRef.current;
		if (!container) return;
		try {
			if (document.fullscreenElement) await document.exitFullscreen();
			else await container.requestFullscreen();
		} catch {}
	};
	const handleSubtitleUpload = (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		if (subtitleUrl) URL.revokeObjectURL(subtitleUrl);
		setSubtitleUrl(URL.createObjectURL(file));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-0 sm:p-4",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `Playing ${item.title}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: containerRef,
			className: "w-full h-full sm:h-auto sm:max-w-3xl sm:rounded-3xl bg-[#121212] border-0 sm:border border-[#292929] flex flex-col overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between px-4 py-3 border-b border-[#292929] bg-[#181818]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 pr-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-white truncate",
							children: item.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-[#999999]",
							children: [
								item.platformName,
								" · ",
								item.format,
								" · ",
								item.quality
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#999999] hover:text-white",
						"aria-label": "Close player",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex-1 bg-black flex items-center justify-center min-h-[240px] max-h-[60vh]",
					children: [item.kind === "audio" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center justify-center p-8 space-y-4 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-36 h-36 rounded-2xl overflow-hidden border border-[#292929] bg-[#191919] flex items-center justify-center shadow-xl",
							children: item.thumbnailUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: item.thumbnailUrl,
								alt: item.title,
								referrerPolicy: "no-referrer",
								className: "w-full h-full object-cover"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music, { className: "w-12 h-12 text-[#FFD21F]" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#999999]",
							children: "Background audio playback ready"
						})]
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
						ref: mediaRef,
						src: objectUrl,
						autoPlay: true,
						playsInline: true,
						onClick: togglePlay,
						onPlay: () => setIsPlaying(true),
						onPause: () => setIsPlaying(false),
						onTimeUpdate: () => setCurrentTime(mediaRef.current?.currentTime || 0),
						onLoadedMetadata: () => setDuration(mediaRef.current?.duration || item.durationSec || 0),
						onEnded: () => {
							if (hasNext) onSelectTrack(playlist[currentIndex + 1]);
						},
						className: item.kind === "audio" ? "hidden" : "w-full h-full max-h-[60vh] object-contain cursor-pointer",
						children: subtitleUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("track", {
							kind: "subtitles",
							src: subtitleUrl,
							srcLang: "en",
							label: "Custom Subtitles",
							default: true
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 sm:p-5 bg-[#181818] border-t border-[#292929] space-y-4 pb-safe",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 0,
							max: duration || 100,
							step: .1,
							value: Math.min(currentTime, duration || 100),
							onChange: (e) => {
								const t = Number(e.target.value);
								setCurrentTime(t);
								if (mediaRef.current) mediaRef.current.currentTime = t;
							},
							className: "w-full accent-[#FFD21F] h-1.5 cursor-pointer",
							"aria-label": "Seek timeline"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between text-[11px] font-mono-nums text-[#999999]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatDuration(currentTime) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatDuration(duration) })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										const next = !isMuted;
										setIsMuted(next);
										if (mediaRef.current) mediaRef.current.muted = next;
									},
									className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#CCCCCC] hover:text-white",
									"aria-label": isMuted ? "Unmute" : "Mute",
									children: isMuted || volume === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-5 h-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-5 h-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 0,
									max: 1,
									step: .05,
									value: isMuted ? 0 : volume,
									onChange: (e) => {
										const v = Number(e.target.value);
										setVolume(v);
										setIsMuted(v === 0);
										if (mediaRef.current) {
											mediaRef.current.volume = v;
											mediaRef.current.muted = v === 0;
										}
									},
									className: "hidden sm:block w-20 accent-[#FFD21F] cursor-pointer",
									"aria-label": "Volume"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										disabled: !hasPrev,
										onClick: () => hasPrev && onSelectTrack(playlist[currentIndex - 1]),
										className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-white disabled:opacity-30",
										"aria-label": "Previous media",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipBack, { className: "w-5 h-5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: togglePlay,
										className: "w-12 h-12 rounded-full bg-[#FFD21F] text-[#121212] flex items-center justify-center hover:brightness-95 active:scale-95 transition",
										"aria-label": isPlaying ? "Pause" : "Play",
										children: isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-5 h-5 fill-current" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-5 h-5 fill-current ml-0.5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										disabled: !hasNext,
										onClick: () => hasNext && onSelectTrack(playlist[currentIndex + 1]),
										className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-white disabled:opacity-30",
										"aria-label": "Next media",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipForward, { className: "w-5 h-5" })
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: cycleSpeed,
										className: "min-h-[44px] px-2.5 rounded-xl text-xs font-mono-nums font-semibold text-[#FFD21F] hover:bg-[#292929]",
										"aria-label": "Playback speed",
										children: [playbackRate, "x"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: subtitleInputRef,
										type: "file",
										accept: ".vtt",
										onChange: handleSubtitleUpload,
										className: "hidden"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => subtitleInputRef.current?.click(),
										className: "min-h-[44px] min-w-[40px] flex items-center justify-center rounded-xl text-[#CCCCCC] hover:text-white",
										"aria-label": "Load WebVTT subtitles",
										title: "Load .vtt subtitles",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Captions, { className: "w-4 h-4" })
									}),
									item.kind === "video" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => void togglePiP(),
										className: "hidden sm:flex min-h-[44px] min-w-[40px] items-center justify-center rounded-xl text-[#CCCCCC] hover:text-white",
										"aria-label": "Picture in Picture",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PictureInPicture2, { className: "w-4 h-4" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => void toggleFullscreen(),
										className: "min-h-[44px] min-w-[40px] flex items-center justify-center rounded-xl text-[#CCCCCC] hover:text-white",
										"aria-label": "Fullscreen",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-4 h-4" })
									})] })
								]
							})
						]
					})]
				})
			]
		})
	});
};
// src/App.tsx
var PlayPage = (0, import_react.lazy)(() => __vitePreload(() => import("./PlayPage-zvND94Di.js").then((m) => ({ default: m.PlayPage })), __vite__mapDeps([0,1,2,3])));
var SettingsPage = (0, import_react.lazy)(() => __vitePreload(() => import("./SettingsPage-DZE6n5tQ.js").then((m) => ({ default: m.SettingsPage })), __vite__mapDeps([4,1,2,3])));
var ShareTargetPage = (0, import_react.lazy)(() => __vitePreload(() => import("./ShareTargetPage-Cqk7ahDL.js").then((m) => ({ default: m.ShareTargetPage })), __vite__mapDeps([5,1,2])));
var AdminPage = (0, import_react.lazy)(() => __vitePreload(() => import("./AdminPage-DH_wrmNa.js").then((m) => ({ default: m.AdminPage })), __vite__mapDeps([6,1,2])));
var queryClient = new QueryClient({ defaultOptions: { queries: {
	staleTime: 3e4,
	retry: 1
} } });
var FlashDownRoutes = () => {
	const navigate = useNavigate();
	const { tasks, library, trash, playlists, toastMessage, clearToast, startDownload, pauseTask, resumeTask, cancelTask, removeTask, prioritizeTask, exportItemToDevice, toggleFavorite, markPlayed, deleteToTrash, restoreTrashItem, removeTrashForever, clearTrashAll, clearHistoryAll, hideInVault, createOrUpdatePlaylist, removePlaylist } = useDownloadManager();
	const [inspectResult, setInspectResult] = (0, import_react.useState)(null);
	const [playingItem, setPlayingItem] = (0, import_react.useState)(null);
	const [playingQueue, setPlayingQueue] = (0, import_react.useState)([]);
	const [shareSimOpen, setShareSimOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		getApiHealth().catch(() => {});
		getFirestoreRuntimeConfig().then((cfg) => {
			if (cfg?.liveHostingUrl && isNativeCapacitorApp() && !isEphemeralPreviewHost(cfg.liveHostingUrl)) setCustomApiBaseUrl(cfg.liveHostingUrl);
		}).catch(() => {});
	}, []);
	const activeDownloadsCount = tasks.filter((t) => t.status === "downloading" || t.status === "queued").length;
	const handleDownloadAgain = async (url) => {
		try {
			const res = await inspectMediaUrl(url);
			setInspectResult(res);
		} catch {}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		activeDownloadsCount,
		toastMessage,
		onClearToast: clearToast,
		onOpenShareSimulator: () => setShareSimOpen(true),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-8 text-center text-xs text-stone-500 dark:text-[#999999]",
					children: "Loading view..."
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Routes, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
						path: "/",
						element: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DownloadPage, {
							onInspectResult: setInspectResult,
							recentTasks: tasks
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
						path: "/play",
						element: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayPage, {
							tasks,
							library,
							playlists,
							onPauseTask: pauseTask,
							onResumeTask: resumeTask,
							onCancelTask: cancelTask,
							onRemoveTask: removeTask,
							onPrioritizeTask: prioritizeTask,
							onPlayItem: (item, queue) => {
								setPlayingItem(item);
								setPlayingQueue(queue);
							},
							onToggleFavorite: (id) => void toggleFavorite(id),
							onExportItem: exportItemToDevice,
							onDeleteToTrash: (id) => void deleteToTrash(id),
							onHideInVault: (id) => void hideInVault(id),
							onCreatePlaylist: createOrUpdatePlaylist,
							onDeletePlaylist: removePlaylist,
							onDownloadAgain: (url) => void handleDownloadAgain(url)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
						path: "/settings",
						element: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsPage, {
							library,
							trash,
							onRestoreTrash: restoreTrashItem,
							onDeleteTrashForever: removeTrashForever,
							onEmptyTrash: clearTrashAll,
							onClearHistory: clearHistoryAll,
							onOpenShareSimulator: () => setShareSimOpen(true),
							onPlayLocalItem: (item) => {
								setPlayingItem(item);
								setPlayingQueue([item]);
							}
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
						path: "/share-target",
						element: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareTargetPage, {
							onStartDownload: (res, fmt) => res.metadata ? startDownload(res.metadata, fmt) : { started: false },
							onOpenFormatSheet: setInspectResult
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
						path: "/admin",
						element: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPage, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
						path: "*",
						element: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
							to: "/",
							replace: true
						})
					})
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormatBottomSheet, {
				result: inspectResult,
				onClose: () => setInspectResult(null),
				onStartDownload: (format, force) => inspectResult?.metadata ? startDownload(inspectResult.metadata, format, force) : { started: false },
				onOpenStatusSaver: () => navigate("/settings?tool=whatsapp"),
				onReinspect: (url) => void handleDownloadAgain(url),
				onOpenMiniBrowser: (url) => {
					if (supportsNativeMiniBrowser()) openNativeMiniBrowser(url).then(async (bRes) => {
						if (bRes.action === "inspect" && bRes.pageUrl) {
							const next = await inspectMediaUrl(bRes.pageUrl, void 0, bRes.detectedMediaUrls);
							setInspectResult(next);
						}
					});
					else navigate(`/?tab=browser&url=${encodeURIComponent(url)}`);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MediaPlayerModal, {
				item: playingItem,
				playlist: playingQueue,
				onSelectTrack: setPlayingItem,
				onClose: () => setPlayingItem(null),
				onPlayed: (id) => void markPlayed(id)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareSheetSimulator, {
				open: shareSimOpen,
				onClose: () => setShareSimOpen(false)
			})
		]
	});
};
function App() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SocialAuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrowserRouter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlashDownRoutes, {}) }) }) }) })
	}) });
}
// src/main.tsx
(0, import_client.createRoot)(document.getElementById("root")).render(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(App, {}));
export { getFirestoreRuntimeConfig as $, ExternalLink as A, inspectMediaUrl as B, Pause as C, LoaderCircle as D, LogIn as E, ArrowLeft as F, resolveApiUrl as G, DEFAULT_REMOTE_API_BASE as H, createLucideIcon as I, addVaultItem as J, setCustomApiBaseUrl as K, useSocialAuth as L, Copy as M, CircleCheck as N, Globe as O, Check as P, setVaultPinHash as Q, getAdminOverview as R, Play as S, MessageCircle as T, getApiBaseUrl as U, updateAdminConfig as V, isNativeCapacitorApp as W, getVaultItems as X, deleteVaultItem as Y, getVaultPinHash as Z, ShieldCheck as _, WebPlugin as a, Search as b, PlatformIcon as c, formatEta as d, saveFirestoreRuntimeConfig as et, formatSpeed as f, Smartphone as g, Trash2 as h, supportsNativeMiniBrowser as i, Download as j, Film as k, formatBytes as l, X as m, AdmobConsentStatus as n, PWAInstallButton as o, hashPin as p, useAuth as q, openNativeMiniBrowser as r, useSettings as s, extractUrlFromSharedText as t, formatDuration as u, ShieldAlert as v, Music as w, RefreshCw as x, Share2 as y, getAndroidArtifacts as z };
