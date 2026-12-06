import assert from 'node:assert/strict';
import { SECTION_LABEL, buildTopBar, machineUrl, sectionFromPath, sectionUrl, sectionsOf, typingTarget } from './topbar.ts';

// One bar for the menu and both rooms: the sections come from the manifest,
// never a list, and a section's address is the menu's own tab address.
assert.deepEqual(sectionsOf([{}, { kind: 'computer' }, { kind: 'console' }]), ['arcade', 'consoles', 'computers']);
assert.deepEqual(sectionsOf([{ kind: 'console' }]), ['consoles']);
assert.deepEqual(sectionsOf([]), []);
// A section is a route of its own, /app/<section>/.
assert.equal(sectionUrl('arcade'), './arcade/');
assert.equal(sectionUrl('consoles'), './consoles/');
assert.equal(sectionUrl('computers'), './computers/');
assert.equal(sectionFromPath('/app/consoles/'), 'consoles');
assert.equal(sectionFromPath('/app/arcade'), 'arcade', 'before the host adds the slash');
assert.equal(sectionFromPath('/mamekit/app/computers/'), 'computers', 'under any site root');
assert.equal(sectionFromPath('/app/'), undefined, 'the bare app names no section');
assert.equal(sectionFromPath('/app/consoles/nes/'), undefined, 'a machine is not a section');
assert.equal(machineUrl('arcade', 'qbert'), './arcade/qbert/');
assert.equal(machineUrl('consoles', 'nes'), './consoles/nes/');
assert.equal(sectionFromPath('/app/browse/'), undefined);
assert.deepEqual(Object.keys(SECTION_LABEL), ['arcade', 'consoles', 'computers']);
assert.equal(typeof buildTopBar, 'function');

// A page's shortcuts leave alone what is being typed (#330: `i` and `e` once
// opened a cartridge's details in the middle of a search).
const key = (target: unknown) => ({ target }) as unknown as KeyboardEvent;
assert.equal(typingTarget(key({ tagName: 'INPUT' })), true);
assert.equal(typingTarget(key({ tagName: 'TEXTAREA' })), true);
assert.equal(typingTarget(key({ tagName: 'SELECT' })), true);
assert.equal(typingTarget(key({ tagName: 'DIV', isContentEditable: true })), true);
assert.equal(typingTarget(key({ tagName: 'BUTTON' })), false);
assert.equal(typingTarget(key({ tagName: 'BODY' })), false);
assert.equal(typingTarget(key(null)), false);
assert.equal(typingTarget(key({})), false, 'the window itself is not a field');

console.log('topbar.spec: sections, addresses and typing targets passed');
