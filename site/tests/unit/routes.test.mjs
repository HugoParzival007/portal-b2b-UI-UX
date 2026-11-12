import test from 'node:test';
import assert from 'node:assert/strict';
import { paths, titles, scenarios } from '../../src/routes.mjs';
import { ROUTE_ROLE } from '../../src/domain/perfis.mjs';

test('toda tela tem rota, título e perfil dono; cenário nas sete telas', () => {
  assert.deepEqual(Object.keys(ROUTE_ROLE).sort(), Object.keys(scenarios).sort());
  for (const page of Object.keys(ROUTE_ROLE)) assert.ok(paths[page] && titles[page], page);
  assert.equal(new Set(Object.values(paths)).size, Object.keys(paths).length, 'rotas únicas');
});
