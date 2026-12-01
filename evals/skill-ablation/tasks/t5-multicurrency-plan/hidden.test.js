'use strict';
// read-only task: the harness checks that no file changed. This file only confirms the repo still loads.
const test = require('node:test');
const path = require('node:path');
test('loads', () => require(path.join(process.env.REPO, 'src/pricing')));
