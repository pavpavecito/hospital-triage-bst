/**
 * Binary Search Tree implementation for Hospital Patient Triage.
 * Keyed by severity (1 = highest urgency, 10 = lowest), with deterministic
 * tie-breaking by patient id so equal-severity patients maintain FIFO order.
 */

export function getSeverityMeta(severity) {
  if (severity <= 2) {
    return {
      label: 'Critical',
      short: 'CRIT',
      badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/40',
      dotClass: 'bg-rose-500',
      stroke: '#f43f5e',
      fill: '#1f1218',
      glow: 'rgba(244, 63, 94, 0.45)',
      text: '#fda4af',
    };
  }
  if (severity <= 4) {
    return {
      label: 'Urgent',
      short: 'URG',
      badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/40',
      dotClass: 'bg-amber-400',
      stroke: '#f59e0b',
      fill: '#1d180e',
      glow: 'rgba(245, 158, 11, 0.45)',
      text: '#fcd34d',
    };
  }
  if (severity <= 7) {
    return {
      label: 'Standard',
      short: 'STD',
      badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40',
      dotClass: 'bg-emerald-400',
      stroke: '#10b981',
      fill: '#0e1b18',
      glow: 'rgba(16, 185, 129, 0.4)',
      text: '#6ee7b7',
    };
  }
  return {
    label: 'Non-Urgent',
    short: 'NON',
    badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/40',
    dotClass: 'bg-slate-400',
    stroke: '#64748b',
    fill: '#141820',
    glow: 'rgba(100, 116, 139, 0.35)',
    text: '#cbd5e1',
  };
}

export class PatientNode {
  constructor(patient) {
    this.id = patient.id;
    this.name = patient.name;
    this.age = Number(patient.age);
    this.symptom = patient.symptom;
    this.severity = Number(patient.severity);
    this.arrivalTime = patient.arrivalTime;
    this.left = null;
    this.right = null;
  }

  toData() {
    return {
      id: this.id,
      name: this.name,
      age: this.age,
      symptom: this.symptom,
      severity: this.severity,
      arrivalTime: this.arrivalTime,
    };
  }
}

function comparePatientKeys(a, b) {
  if (a.severity !== b.severity) {
    return a.severity - b.severity;
  }
  return a.id.localeCompare(b.id, undefined, { numeric: true });
}

function cloneNode(node) {
  if (!node) return null;
  const copy = new PatientNode(node);
  copy.left = cloneNode(node.left);
  copy.right = cloneNode(node.right);
  return copy;
}

export class TriageBST {
  constructor(root = null) {
    this.root = root;
  }

  clone() {
    return new TriageBST(cloneNode(this.root));
  }

  /**
   * Insert a patient into the BST by severity score.
   * Returns { tree, path, inserted } where path is visited node IDs.
   */
  insert(patient) {
    const nextTree = this.clone();
    const newNode = new PatientNode(patient);
    const path = [];

    if (!nextTree.root) {
      nextTree.root = newNode;
      path.push(newNode.id);
      return { tree: nextTree, path, inserted: newNode.toData() };
    }

    let current = nextTree.root;
    while (current) {
      path.push(current.id);
      if (comparePatientKeys(newNode, current) < 0) {
        if (!current.left) {
          current.left = newNode;
          path.push(newNode.id);
          break;
        }
        current = current.left;
      } else {
        if (!current.right) {
          current.right = newNode;
          path.push(newNode.id);
          break;
        }
        current = current.right;
      }
    }

    return { tree: nextTree, path, inserted: newNode.toData() };
  }

  /**
   * Extract-Min: Removes and returns the leftmost node (lowest severity score).
   */
  extractMin() {
    if (!this.root) {
      return { tree: this.clone(), extracted: null, path: [] };
    }

    const nextTree = this.clone();
    const path = [];
    let parent = null;
    let current = nextTree.root;

    while (current.left) {
      path.push(current.id);
      parent = current;
      current = current.left;
    }
    path.push(current.id);

    const extracted = current.toData();
    if (!parent) {
      nextTree.root = current.right;
    } else {
      parent.left = current.right;
    }

    return { tree: nextTree, extracted, path };
  }

  /**
   * Search by severity score (1-10) using BST property.
   * Returns { matches, path } where path is the BST search path.
   */
  searchBySeverity(targetSeverity) {
    const score = Number(targetSeverity);
    const path = [];
    const matches = [];
    let current = this.root;

    while (current) {
      path.push(current.id);
      if (score === current.severity) {
        matches.push(current.toData());
        // Check right subtree in case duplicate severities exist
        current = current.right;
      } else if (score < current.severity) {
        current = current.left;
      } else {
        current = current.right;
      }
    }

    return { matches, path };
  }

  /**
   * Search by patient name (case-insensitive substring) or ID.
   * Returns { matches, path } where path is root-to-first-match IDs.
   */
  searchByName(query) {
    const q = query.trim().toLowerCase();
    if (!q) return { matches: [], path: [] };

    const matches = [];
    let firstPath = [];

    const dfs = (node, currentPath) => {
      if (!node) return;
      const nextPath = [...currentPath, node.id];
      const nameHit = node.name.toLowerCase().includes(q);
      const idHit = node.id.toLowerCase().includes(q);
      if (nameHit || idHit) {
        matches.push(node.toData());
        if (firstPath.length === 0) {
          firstPath = nextPath;
        }
      }
      dfs(node.left, nextPath);
      dfs(node.right, nextPath);
    };

    dfs(this.root, []);
    return { matches, path: firstPath };
  }

  /**
   * Delete a patient node by ID, handling all 3 BST deletion cases:
   * 1. Leaf node
   * 2. One child
   * 3. Two children (inorder successor replacement)
   */
  deleteById(targetId) {
    const nextTree = this.clone();
    const path = [];
    let deleted = null;
    let caseType = null;
    let successorId = null;

    const findPath = (node) => {
      if (!node) return false;
      path.push(node.id);
      if (node.id === targetId) return true;
      if (findPath(node.left)) return true;
      if (findPath(node.right)) return true;
      path.pop();
      return false;
    };

    if (!findPath(nextTree.root)) {
      return { tree: nextTree, deleted: null, path: [], caseType: null, successorId: null };
    }

    const removeNode = (node, id) => {
      if (!node) return null;

      if (node.id === id) {
        deleted = node.toData();

        // Case 1: Leaf node
        if (!node.left && !node.right) {
          caseType = 'leaf';
          return null;
        }

        // Case 2: One child
        if (!node.left) {
          caseType = 'one-child';
          return node.right;
        }
        if (!node.right) {
          caseType = 'one-child';
          return node.left;
        }

        // Case 3: Two children -> replace with inorder successor
        caseType = 'two-children';
        let successor = node.right;
        while (successor.left) {
          successor = successor.left;
        }
        successorId = successor.id;

        node.id = successor.id;
        node.name = successor.name;
        node.age = successor.age;
        node.symptom = successor.symptom;
        node.severity = successor.severity;
        node.arrivalTime = successor.arrivalTime;

        // Remove the duplicate successor node from right subtree without overwriting `deleted`
        const removeSuccessor = (subNode, succId) => {
          if (!subNode) return null;
          if (subNode.id === succId) {
            return subNode.right;
          }
          subNode.left = removeSuccessor(subNode.left, succId);
          subNode.right = removeSuccessor(subNode.right, succId);
          return subNode;
        };

        node.right = removeSuccessor(node.right, successor.id);
        return node;
      }

      node.left = removeNode(node.left, id);
      node.right = removeNode(node.right, id);
      return node;
    };

    nextTree.root = removeNode(nextTree.root, targetId);
    return { tree: nextTree, deleted, path, caseType, successorId };
  }

  traverse(order = 'inorder') {
    const result = [];
    const visit = (node) => {
      if (!node) return;
      if (order === 'preorder') result.push(node.toData());
      visit(node.left);
      if (order === 'inorder') result.push(node.toData());
      visit(node.right);
      if (order === 'postorder') result.push(node.toData());
    };
    visit(this.root);
    return result;
  }

  getHeight(node = this.root) {
    if (!node) return 0;
    return 1 + Math.max(this.getHeight(node.left), this.getHeight(node.right));
  }

  getNextPatient() {
    if (!this.root) return null;
    let curr = this.root;
    while (curr.left) curr = curr.left;
    return curr.toData();
  }

  getStats() {
    const all = this.traverse('inorder');
    const total = all.length;
    const criticalCount = all.filter((p) => p.severity <= 2).length;
    const avgSeverity =
      total > 0 ? Number((all.reduce((acc, p) => acc + p.severity, 0) / total).toFixed(1)) : 0;

    return {
      total,
      criticalCount,
      nextPatient: this.getNextPatient(),
      height: this.getHeight(),
      avgSeverity,
    };
  }
}

export const SAMPLE_PATIENTS = [
  {
    id: 'PT-101',
    name: 'Marcus Vance',
    age: 58,
    symptom: 'Acute chest tightness, diaphoresis',
    severity: 5,
    arrivalTime: '02:14',
  },
  {
    id: 'PT-102',
    name: 'Elena Rostova',
    age: 34,
    symptom: 'Anaphylaxis, airway swelling',
    severity: 2,
    arrivalTime: '02:19',
  },
  {
    id: 'PT-103',
    name: 'Julian Mercer',
    age: 27,
    symptom: 'Minor forearm laceration, 3cm',
    severity: 8,
    arrivalTime: '02:22',
  },
  {
    id: 'PT-104',
    name: 'Arthur Pendelton',
    age: 71,
    symptom: 'STEMI alert, BP 82/50',
    severity: 1,
    arrivalTime: '02:28',
  },
  {
    id: 'PT-105',
    name: 'Priya Nair',
    age: 45,
    symptom: 'RLQ abdominal pain, febrile',
    severity: 4,
    arrivalTime: '02:35',
  },
  {
    id: 'PT-106',
    name: 'Devon Brooks',
    age: 19,
    symptom: 'Suspected radial fracture',
    severity: 6,
    arrivalTime: '02:41',
  },
  {
    id: 'PT-107',
    name: 'Clara Chen',
    age: 62,
    symptom: 'Prescription refill & mild cough',
    severity: 9,
    arrivalTime: '02:46',
  },
];

export function createInitialTree() {
  let bst = new TriageBST();
  for (const patient of SAMPLE_PATIENTS) {
    bst = bst.insert(patient).tree;
  }
  return bst;
}
