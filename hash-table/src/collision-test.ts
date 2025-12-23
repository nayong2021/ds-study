import { ChainingHashTable } from "./hash-table";

function runBenchmarks() {
  
  const sizes = [8388608, 8388608, 12582912, 8388608, 8388608];
  const thresholds = [0.25, 0.5, 0.75, 1, 2];

  for (let i = 0; i < sizes.length; i++) {
    const size = sizes[i]
    const threshold = thresholds[i]

    const keys: string[] = [];
    for (let i = 0; i < size; i++) {
      const index = Math.floor(Math.random() * size * 10000)
      keys.push(`bench_key_${index}`);
    }
    
    const myHt = new ChainingHashTable<string, number>();
    myHt.resizeThreshold = threshold;

    for (let i = 0; i < size; i++) {
      myHt.insert(keys[i], i);
    }

    myHt.getCollisionStats()
  }
  
}

runBenchmarks();

