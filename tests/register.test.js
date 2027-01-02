// @ts-nocheck -- existing strict-lint exception, tracked in #53
// Run with: node --test
// The page reloads when a new worker takes over only if this tab asked for the update:
// on a first visit the worker claims the page too, and an update applied in another tab
// shows the Reload banner instead of discarding this tab's active game.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

// The registration script is the last inline script in index.html.
function registrationScript() {
	const scripts = [...readFileSync(join(__dirname, '../index.html'), 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)];
	return scripts[scripts.length - 1][1];
}

function fakeWorker(state = 'installed') {
	const messages = [];
	return Object.assign(new EventTarget(), {
		state,
		messages,
		postMessage: msg => messages.push(msg)
	});
}

// `controlled` is whether a worker already controls the page when it loads.
async function visit({ controlled, waiting = null }) {
	const page = new EventTarget();
	const reg = Object.assign(new EventTarget(), {
		waiting,
		installing: null,
		update: async () => {}
	});
	const serviceWorker = Object.assign(new EventTarget(), {
		controller: controlled ? fakeWorker('activated') : null,
		register: async () => reg
	});
	let reloads = 0;
	const banner = { hidden: true };
	const btn = { onclick: null };
	vm.runInContext(registrationScript(), vm.createContext({
		navigator: { serviceWorker },
		addEventListener: page.addEventListener.bind(page),
		document: {
			getElementById(id) {
				if (id === 'update') return banner;
				if (id === 'updateBtn') return btn;
				return null;
			},
			addEventListener() {},
			hidden: false
		},
		location: { reload: () => { reloads++; } },
		setInterval() {}
	}));
	page.dispatchEvent(new Event('load'));
	await new Promise(resolve => setImmediate(resolve));
	// The worker takes control, as clients.claim() does on activate (and again after SKIP_WAITING).
	const takeOver = (worker = fakeWorker('activated')) => {
		reg.waiting = null;
		worker.state = 'activated';
		serviceWorker.controller = worker;
		serviceWorker.dispatchEvent(new Event('controllerchange'));
	};
	return { reg, banner, btn, takeOver, reloads: () => reloads };
}

test('a first visit does not reload when the worker claims the page', async () => {
	const visitor = await visit({ controlled: false });
	visitor.takeOver();
	assert.equal(visitor.reloads(), 0);
	assert.equal(visitor.banner.hidden, true);
});

test('an update requested in this tab sends SKIP_WAITING and reloads exactly once when it takes over', async () => {
	const waiting = fakeWorker('installed');
	const visitor = await visit({ controlled: true, waiting });
	assert.equal(visitor.banner.hidden, false);
	visitor.btn.onclick();
	assert.deepEqual(waiting.messages, ['SKIP_WAITING']);
	assert.equal(visitor.reloads(), 0);
	visitor.takeOver(waiting);
	visitor.takeOver(waiting);
	assert.equal(visitor.reloads(), 1);
});

test('another tab applying an update does not reload this tab until Reload is clicked', async () => {
	const waiting = fakeWorker('installed');
	const visitor = await visit({ controlled: true, waiting });
	visitor.takeOver(waiting);
	assert.equal(visitor.reloads(), 0);
	assert.equal(visitor.banner.hidden, false);
	visitor.btn.onclick();
	assert.deepEqual(waiting.messages, []);
	assert.equal(visitor.reloads(), 1);
	visitor.btn.onclick();
	assert.equal(visitor.reloads(), 1);
});

test('an update found in a tab that was first controlled this visit still reloads once requested', async () => {
	const visitor = await visit({ controlled: false });
	visitor.takeOver();
	assert.equal(visitor.reloads(), 0);
	const next = fakeWorker('installing');
	visitor.reg.installing = next;
	visitor.reg.dispatchEvent(new Event('updatefound'));
	next.state = 'installed';
	next.dispatchEvent(new Event('statechange'));
	assert.equal(visitor.banner.hidden, false);
	visitor.btn.onclick();
	assert.deepEqual(next.messages, ['SKIP_WAITING']);
	visitor.takeOver(next);
	assert.equal(visitor.reloads(), 1);
});
