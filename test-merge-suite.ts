import { mergeItems } from './src/utils/mergeUtils';
import type { WishlistItem } from './src/types';

// Deterministic timestamps
const time1 = "2026-07-15T00:00:00.000Z";
const time2 = "2026-07-15T01:00:00.000Z";
const time3 = "2026-07-15T02:00:00.000Z";

// Test 1: Self-merge
function testSelfMerge() {
  const items: WishlistItem[] = [
    { productId: 'p1', qty: 2, addedAt: time2 },
    { productId: 'p2', qty: 1, addedAt: time1 }
  ];
  const result = mergeItems(items, items);
  const ok = result.length === 2 && 
             result.find(i => i.productId === 'p1')?.qty === 2 &&
             result.find(i => i.productId === 'p1')?.addedAt === time2 &&
             result.find(i => i.productId === 'p2')?.qty === 1 &&
             result.find(i => i.productId === 'p2')?.addedAt === time1;
  console.log(ok ? "CHECK 1: PASS" : "CHECK 1: FAIL");
  console.log(`Observed: ${JSON.stringify(result)}`);
}

// Test 2: Empty + populated
function testEmptyPopulated() {
  const empty: WishlistItem[] = [];
  const populated: WishlistItem[] = [
    { productId: 'p1', qty: 3, addedAt: time3 }
  ];
  const result1 = mergeItems(empty, populated);
  const result2 = mergeItems(populated, empty);
  const ok = result1.length === 1 && result1[0].productId === 'p1' && result1[0].qty === 3 && result1[0].addedAt === time3 &&
             result2.length === 1 && result2[0].productId === 'p1' && result2[0].qty === 3 && result2[0].addedAt === time3;
  console.log(ok ? "CHECK 2: PASS" : "CHECK 2: FAIL");
  console.log(`Observed: A+B: ${JSON.stringify(result1)}, B+A: ${JSON.stringify(result2)}`);
}

// Test 3: Zero overlap
function testZeroOverlap() {
  const itemsA: WishlistItem[] = [{ productId: 'p1', qty: 1, addedAt: time1 }];
  const itemsB: WishlistItem[] = [{ productId: 'p2', qty: 2, addedAt: time2 }];
  const result = mergeItems(itemsA, itemsB);
  const ok = result.length === 2 && 
             result.some(i => i.productId === 'p1' && i.qty === 1) &&
             result.some(i => i.productId === 'p2' && i.qty === 2);
  console.log(ok ? "CHECK 3: PASS" : "CHECK 3: FAIL");
  console.log(`Observed: ${JSON.stringify(result)}`);
}

// Test 4: Overlap with different quantities (higher qty and its timestamp wins)
function testOverlapDiffQty() {
  const itemsA: WishlistItem[] = [{ productId: 'p1', qty: 2, addedAt: time1 }];
  const itemsB: WishlistItem[] = [{ productId: 'p1', qty: 5, addedAt: time2 }];
  
  const result1 = mergeItems(itemsA, itemsB);
  const result2 = mergeItems(itemsB, itemsA);
  
  const ok1 = result1.length === 1 && result1[0].qty === 5 && result1[0].addedAt === time2;
  const ok2 = result2.length === 1 && result2[0].qty === 5 && result2[0].addedAt === time2;
  
  console.log((ok1 && ok2) ? "CHECK 4: PASS" : "CHECK 4: FAIL");
  console.log(`Observed A+B: ${JSON.stringify(result1)}, B+A: ${JSON.stringify(result2)}`);
}

// Test 5: Overlap with equal quantities (earlier timestamp wins)
function testOverlapEqualQty() {
  const itemsA: WishlistItem[] = [{ productId: 'p1', qty: 2, addedAt: time2 }];
  const itemsB: WishlistItem[] = [{ productId: 'p1', qty: 2, addedAt: time1 }];
  
  const result1 = mergeItems(itemsA, itemsB);
  const result2 = mergeItems(itemsB, itemsA);
  
  const ok1 = result1.length === 1 && result1[0].qty === 2 && result1[0].addedAt === time1;
  const ok2 = result2.length === 1 && result2[0].qty === 2 && result2[0].addedAt === time1;
  
  console.log((ok1 && ok2) ? "CHECK 5: PASS" : "CHECK 5: FAIL");
  console.log(`Observed A+B: ${JSON.stringify(result1)}, B+A: ${JSON.stringify(result2)}`);
}

testSelfMerge();
testEmptyPopulated();
testZeroOverlap();
testOverlapDiffQty();
testOverlapEqualQty();
