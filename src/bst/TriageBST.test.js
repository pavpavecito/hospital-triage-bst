import assert from 'node:assert/strict';
import test from 'node:test';
import { TriageBST, createInitialTree } from './TriageBST.js';

test('BST maintains sorted inorder sequence and extracts min', () => {
  const bst = createInitialTree();
  const inorder = bst.traverse('inorder').map((p) => p.severity);
  assert.deepEqual(inorder, [1, 2, 4, 5, 6, 8, 9]);

  const { tree: afterMin, extracted, path } = bst.extractMin();
  assert.equal(extracted.severity, 1);
  assert.equal(extracted.name, 'Arthur Pendelton');
  assert.ok(path.includes('PT-104'));
  assert.deepEqual(
    afterMin.traverse('inorder').map((p) => p.severity),
    [2, 4, 5, 6, 8, 9],
  );
});

test('BST deleteById handles leaf, one-child, and two-children cases', () => {
  const bst = createInitialTree();

  // 1. Leaf deletion (PT-107, severity 9)
  const leafRes = bst.deleteById('PT-107');
  assert.equal(leafRes.caseType, 'leaf');
  assert.deepEqual(
    leafRes.tree.traverse('inorder').map((p) => p.severity),
    [1, 2, 4, 5, 6, 8],
  );

  // 2. Two-children deletion (PT-101, root severity 5 -> inorder successor 6)
  const twoChildRes = bst.deleteById('PT-101');
  assert.equal(twoChildRes.caseType, 'two-children');
  assert.equal(twoChildRes.deleted.id, 'PT-101');
  assert.equal(twoChildRes.successorId, 'PT-106');
  assert.deepEqual(
    twoChildRes.tree.traverse('inorder').map((p) => p.severity),
    [1, 2, 4, 6, 8, 9],
  );

  // 3. One-child deletion: remove PT-107 first so PT-103 (sev 8) has only left child PT-106 (sev 6)
  const oneChildPrep = leafRes.tree;
  const oneChildRes = oneChildPrep.deleteById('PT-103');
  assert.equal(oneChildRes.caseType, 'one-child');
  assert.deepEqual(
    oneChildRes.tree.traverse('inorder').map((p) => p.severity),
    [1, 2, 4, 5, 6],
  );
});

test('BST searchBySeverity and searchByName return accurate paths', () => {
  const bst = createInitialTree();
  const sevSearch = bst.searchBySeverity(4);
  assert.equal(sevSearch.matches.length, 1);
  assert.equal(sevSearch.matches[0].name, 'Priya Nair');
  assert.deepEqual(sevSearch.path, ['PT-101', 'PT-102', 'PT-105']);

  const nameSearch = bst.searchByName('elena');
  assert.equal(nameSearch.matches.length, 1);
  assert.equal(nameSearch.matches[0].id, 'PT-102');
  assert.deepEqual(nameSearch.path, ['PT-101', 'PT-102']);
});
