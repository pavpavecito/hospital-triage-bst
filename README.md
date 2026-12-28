# Aegis ER — Hospital Patient Triage Management System

An obsidian-dark, clinical-grade **Hospital Patient Triage Dashboard** powered by a true **Binary Search Tree (BST)** engine in JavaScript, built with **React**, **Vite**, and **Tailwind CSS**.

## Features

- **True BST Triage Engine (`src/bst/TriageBST.js`)**
  - Nodes store `id`, `name`, `age`, `symptom`, `severity` (`1` = Critical to `10` = Non-Urgent), and `arrivalTime`, with deterministic FIFO tie-breaking.
  - **Insert Patient**: Places patients by severity score and animates the exact root-to-leaf traversal path.
  - **Treat Next (Extract-Min)**: Pops the leftmost node (highest urgency), re-links the tree, and logs the treatment.
  - **BST Search**: Search by severity score (`1–10`) or patient name/ID with live path highlighting.
  - **Discharge (BST Delete)**: Handles all 3 BST deletion cases — leaf removal, 1-child relinking, and 2-child replacement via inorder successor.
- **Live Clinical Dashboard**
  - **Top KPI Bar**: Total waiting, Critical count (`1–2`), Next patient to treat, BST height, and Average severity.
  - **Toggleable Main Stage**: Auto-spaced **Live SVG Tree View** (with node inspector popover) and **Priority Queue Table** (inorder sorted).
  - **Interactive Traversal Bar**: One-click animated **Inorder**, **Preorder**, and **Postorder** traversals.
  - **Compact Sidebar**: Treat Next CTA, BST search, Admit Patient form, and Clinical Activity Log.

## Getting Started

```bash
npm install
npm run dev
```

## Run BST Unit Tests

```bash
node --test src/bst/TriageBST.test.js
```
