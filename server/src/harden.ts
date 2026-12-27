// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/**
 * Process hardening, applied by importing this module before anything else. Removing the
 * `Object.prototype.__proto__` accessor closes a common way to pollute prototypes, the same as
 * `node --disable-proto=delete`, and also covers the server started from the npm package.
 */
Reflect.deleteProperty(Object.prototype, "__proto__");
