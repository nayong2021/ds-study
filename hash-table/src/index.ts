import { ChainingHashTable, AoSHashTable, SoAHashTable } from "./hash-table";

function runBenchmarks() {
  console.log("\n--- Performance Benchmark: HashTable ---\n");

  const size = 12582912;

  console.log(`\n[ Data Size: ${size.toLocaleString()} ]`);

  const hitKeys: string[] = [];
  const missKeys: string[] = [];

  for (let i = 0; i < size; i++) {
    const index = Math.floor(Math.random() * size * 10000);
    hitKeys.push(`hit_key_${index}`);
    missKeys.push(`miss_key_${index}`);
  }

  const hitSearchList: string[] = [];
  const missSearchList: string[] = [];
  for (let i = 0; i < size; i++) {
    const index = Math.floor(Math.random() * size);
    hitSearchList.push(hitKeys[index]);
    missSearchList.push(missKeys[index]);
  }

  const myChHt = new ChainingHashTable<string, number>();

  // 데이터 준비 (키 생성 시간 제외하기 위해 미리 배열 생성)

  // 1. Insert Performance
  if (global.gc) {
    global.gc();
  }

  let start = performance.now();
  for (let i = 0; i < size; i++) {
    myChHt.insert(hitKeys[i], i);
  }
  let end = performance.now();
  const myChHtInsertTime = (end - start).toFixed(2);
  console.log(`${myChHtInsertTime}`);

  const myHt = new AoSHashTable<string, number>();

  if (global.gc) {
    global.gc();
  }

  start = performance.now();
  for (let i = 0; i < size; i++) {
    myHt.insert(hitKeys[i], i);
  }
  end = performance.now();
  const myHtInsertTime = (end - start).toFixed(2);
  // console.log(`MyHashTable(Threshold: ${threshold}) Insert: ${myHtInsertTime} ms`);
  console.log(`${myHtInsertTime}`);

  const myOAHt = new SoAHashTable<string, number>();

  if (global.gc) {
    global.gc();
  }

  start = performance.now();
  for (let i = 0; i < size; i++) {
    myOAHt.insert(hitKeys[i], i);
  }
  end = performance.now();
  const myOAHtInsertTime = (end - start).toFixed(2);
  console.log(`${myOAHtInsertTime}`);

  // 2. GET (Search) Performance (Random Access)
  // 랜덤하게 10% 정도의 키를 조회
  if (global.gc) {
    global.gc();
  }
  start = performance.now();
  for (let i = 0; i < size; i++) {
    myChHt.get(hitSearchList[i]);
  }
  end = performance.now();
  const myChHtHitGetTime = (end - start).toFixed(2);
  console.log(`${myChHtHitGetTime}`);

  if (global.gc) {
    global.gc();
  }
  start = performance.now();
  for (let i = 0; i < size; i++) {
    myHt.get(hitSearchList[i]);
  }
  end = performance.now();
  const myHtHitGetTime = (end - start).toFixed(2);
  console.log(`${myHtHitGetTime}`);

  if (global.gc) {
    global.gc();
  }
  start = performance.now();
  for (let i = 0; i < size; i++) {
    myOAHt.get(hitSearchList[i]);
  }
  end = performance.now();
  const myOAHtHitGetTime = (end - start).toFixed(2);
  console.log(`${myOAHtHitGetTime}`);

  if (global.gc) {
    global.gc();
  }
  start = performance.now();
  for (let i = 0; i < size; i++) {
    myChHt.get(missSearchList[i]);
  }
  end = performance.now();
  const myChHtMissGetTime = (end - start).toFixed(2);
  console.log(`${myChHtMissGetTime}`);

  if (global.gc) {
    global.gc();
  }
  start = performance.now();
  for (let i = 0; i < size; i++) {
    myHt.get(missSearchList[i]);
  }
  end = performance.now();
  const myHtMissGetTime = (end - start).toFixed(2);

  if (global.gc) {
    global.gc();
  }
  start = performance.now();
  for (let i = 0; i < size; i++) {
    myOAHt.get(missSearchList[i]);
  }
  end = performance.now();
  const myOAHtMissGetTime = (end - start).toFixed(2);
  console.log(`${myOAHtMissGetTime}`);
}

runBenchmarks();
