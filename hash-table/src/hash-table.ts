interface HashNode<K, V> {
  key: K;
  value: V;
  hash: number;
}

interface ChainingHashNode<K, V> extends HashNode<K, V> {
  next: ChainingHashNode<K, V> | null;
}

const DEFAULT_CAPACITY = 4;
const CH_RESIZE_THRESHOLD = 0.75;
const OA_RESIZE_THRESHOLD = 0.5;

export class AoSHashTable<K, V> {
  private _buckets: Array<HashNode<K, V> | null>;
  private _count: number;
  private _capacity: number;
  private _resizeThreshold: number;

  constructor() {
    this._capacity = DEFAULT_CAPACITY;
    this._buckets = new Array<HashNode<K, V> | null>(this._capacity).fill(null);
    this._count = 0;
    this._resizeThreshold = OA_RESIZE_THRESHOLD;
  }

  private _hash(key: K): number {
    const p = 31;
    const m = 1e9 + 9;
    let hashValue = 0;
    let p_pow = 1;
    const keyString = String(key);

    for (let i = 0; i < keyString.length; i++) {
      hashValue =
        (hashValue +
          (keyString.charCodeAt(i) - "a".charCodeAt(0) + 1) * p_pow) %
        m;
      p_pow = (p_pow * p) % m;
    }

    return Math.abs(hashValue);
  }

  private _index(key: K): number {
    return this._hash(key) & (this._capacity - 1);
  }

  insert(key: K, value: V) {
    if (this._count / this._capacity >= this._resizeThreshold) {
      this._resize();
    }

    const hash = this._hash(key);
    let index = hash & (this._capacity - 1);
    const newNode: HashNode<K, V> = { key, value, hash };
    let bucket = this._buckets[index];

    while (bucket != null) {
      if (bucket.hash == hash) {
        bucket.value = value;
        return;
      }
      index = (index + 1) & (this._capacity - 1);
      bucket = this._buckets[index];
    }

    this._buckets[index] = newNode;
    this._count++;
  }

  get(key: K): V | undefined {
    let index = this._index(key);
    let bucket = this._buckets[index];

    while (bucket != null) {
      if (bucket.key == key) {
        return bucket.value;
      }

      index = (index + 1) & (this._capacity - 1);
      bucket = this._buckets[index];
    }

    return undefined;
  }

  delete(key: K) {
    let index = this._index(key);
    let bucket = this._buckets[index];

    while (bucket != null) {
      if (bucket.key == key) {
        this._buckets[index] = null;
        this._count++;
        return true;
      }

      index = (index + 1) & (this._capacity - 1);
      bucket = this._buckets[index];
    }

    this._count--;
    return false;
  }

  private _resize() {
    this._capacity *= 2;
    const newBuckets = new Array<HashNode<K, V> | null>(this._capacity).fill(
      null,
    );
    for (const node of this._buckets) {
      if (node == null) continue;

      let index = node.hash & (this._capacity - 1);
      let bucket = newBuckets[index];

      while (bucket != null) {
        index = (index + 1) & (this._capacity - 1);
        bucket = newBuckets[index];
      }
      newBuckets[index] = node;
    }
    this._buckets = newBuckets;
  }
}

export class SoAHashTable<K, V> {
  private _buckets: Array<HashNode<K, V> | null>;
  private _keyBuckets: Array<K | null>;
  private _valueBuckets: Array<V | null>;
  private _hashBuckets: Array<number | null>;
  private _count: number;
  private _capacity: number;
  private _resizeThreshold: number;

  constructor() {
    this._capacity = DEFAULT_CAPACITY;
    this._keyBuckets = new Array<K | null>(this._capacity).fill(null);
    this._valueBuckets = new Array<V | null>(this._capacity).fill(null);
    this._hashBuckets = new Array<number | null>(this._capacity).fill(null);
    this._buckets = new Array<HashNode<K, V> | null>(this._capacity).fill(null);
    this._count = 0;
    this._resizeThreshold = OA_RESIZE_THRESHOLD;
  }

  private _hash(key: K): number {
    const p = 31;
    const m = 1e9 + 9;
    let hashValue = 0;
    let p_pow = 1;
    const keyString = String(key);

    for (let i = 0; i < keyString.length; i++) {
      hashValue =
        (hashValue +
          (keyString.charCodeAt(i) - "a".charCodeAt(0) + 1) * p_pow) %
        m;
      p_pow = (p_pow * p) % m;
    }

    return Math.abs(hashValue);
  }

  private _index(key: K): number {
    return this._hash(key) & (this._capacity - 1);
  }

  insert(key: K, value: V) {
    if (this._count / this._capacity >= this._resizeThreshold) {
      this._resize();
    }

    const hash = this._hash(key);
    let index = hash & (this._capacity - 1);
    let currentKey = this._keyBuckets[index];
    let currentHash = this._hashBuckets[index];

    while (currentKey != null) {
      if (currentHash == hash) {
        this._valueBuckets[index] = value;
        return;
      }
      index = (index + 1) & (this._capacity - 1);
      currentKey = this._keyBuckets[index];
    }

    this._keyBuckets[index] = key;
    this._valueBuckets[index] = value;
    this._hashBuckets[index] = hash;
    this._count++;
  }

  get(key: K): V | null {
    let index = this._index(key);
    let currentKey = this._keyBuckets[index];

    while (currentKey != null) {
      if (currentKey == key) {
        return this._valueBuckets[index];
      }

      index = (index + 1) & (this._capacity - 1);
      currentKey = this._keyBuckets[index];
    }

    return null;
  }

  delete(key: K) {
    let index = this._index(key);
    let bucket = this._buckets[index];

    while (bucket != null) {
      if (bucket.key == key) {
        this._buckets[index] = null;
        this._count++;
        return true;
      }

      index = (index + 1) & (this._capacity - 1);
      bucket = this._buckets[index];
    }

    this._count--;
    return false;
  }

  private _resize() {
    const newCapacity = this._capacity * 2;
    const newKeyBuckets = new Array<K | null>(newCapacity).fill(null);
    const newValueBuckets = new Array<V | null>(newCapacity).fill(null);
    const newHashBuckets = new Array<number | null>(newCapacity).fill(null);
    for (let i = 0; i < this._capacity; i++) {
      let key = this._keyBuckets[i];
      if (key == null) continue;
      let value = this._valueBuckets[i] as V;
      let hash = this._hashBuckets[i] as number;

      let index = hash & (newCapacity - 1);
      while (key != null) {
        index = (index + 1) & (newCapacity - 1);
        key = newKeyBuckets[index];
      }
      newKeyBuckets[index] = key;
      newValueBuckets[index] = value;
      newHashBuckets[index] = hash;
    }
    this._keyBuckets = newKeyBuckets;
    this._valueBuckets = newValueBuckets;
    this._hashBuckets = newHashBuckets;
    this._capacity = newCapacity;
  }
}

export class ChainingHashTable<K, V> {
  private _buckets: Array<ChainingHashNode<K, V> | null>;
  private _count: number;
  private _capacity: number;
  private _resizeThreshold: number;

  constructor() {
    this._capacity = DEFAULT_CAPACITY;
    this._buckets = new Array<ChainingHashNode<K, V> | null>(
      this._capacity,
    ).fill(null);
    this._count = 0;
    this._resizeThreshold = CH_RESIZE_THRESHOLD;
  }

  private _hash(key: K): number {
    const p = 31;
    const m = 1e9 + 9;
    let hashValue = 0;
    let p_pow = 1;
    const keyString = String(key);

    for (let i = 0; i < keyString.length; i++) {
      hashValue =
        (hashValue +
          (keyString.charCodeAt(i) - "a".charCodeAt(0) + 1) * p_pow) %
        m;
      p_pow = (p_pow * p) % m;
    }

    return Math.abs(hashValue);
  }

  private _index(key: K): number {
    return this._hash(key) % this._capacity;
  }

  insert(key: K, value: V) {
    if (this._count / this._capacity >= this._resizeThreshold) {
      this._resize();
    }

    const hash = this._hash(key);
    const newNode: ChainingHashNode<K, V> = { key, value, hash, next: null };

    const index = newNode.hash % this._capacity;

    let currentNode = this._buckets[index];

    if (currentNode) {
      while (currentNode.next) {
        if (currentNode.key === key) {
          currentNode.value = value;
          return;
        }
        currentNode = currentNode.next;
      }
      if (currentNode.key === key) {
        currentNode.value = value;
        return;
      }
      currentNode.next = newNode;
    } else {
      this._buckets[index] = newNode;
    }

    this._count++;
  }

  get(key: K): V | undefined {
    const index = this._index(key);
    let currentNode = this._buckets[index];

    while (currentNode) {
      if (currentNode.key === key) {
        return currentNode.value;
      }
      currentNode = currentNode.next;
    }
    return undefined;
  }

  delete(key: K): V | boolean {
    const index = this._index(key);
    let currentNode = this._buckets[index];
    let prevNode: ChainingHashNode<K, V> | undefined;

    while (currentNode) {
      if (key === currentNode.key) {
        if (prevNode) {
          prevNode.next = currentNode.next;
        } else {
          this._buckets[index] = currentNode.next;
        }
        this._count--;
        return true;
      }
      prevNode = currentNode;
      currentNode = currentNode.next;
    }
    return false;
  }

  private _resize() {
    this._capacity *= 2;
    const newBuckets = new Array<ChainingHashNode<K, V> | null>(
      this._capacity,
    ).fill(null);
    for (const bucket of this._buckets) {
      let currentNode = bucket;

      while (currentNode) {
        const nextNode = currentNode.next;
        const index = currentNode.hash % this._capacity;

        currentNode.next = newBuckets[index];
        newBuckets[index] = currentNode;

        currentNode = nextNode;
      }
    }
    this._buckets = newBuckets;
  }

  getCollisionStats() {
    let emptyBuckets = 0;
    let singleNodeBuckets = 0;
    let collisionBuckets = 0;
    let maxChainLength = 0;
    let totalNodes = 0;

    for (const bucket of this._buckets) {
      if (!bucket) {
        emptyBuckets++;
        continue;
      }

      let count = 0;
      let node: ChainingHashNode<K, V> | null = bucket;
      while (node) {
        count++;
        node = node.next;
      }

      totalNodes += count;

      if (count === 1) {
        singleNodeBuckets++;
      } else {
        collisionBuckets++;
      }

      if (count > maxChainLength) {
        maxChainLength = count;
      }
    }

    const totalBuckets = this._capacity;

    console.log(
      `=== Hash Table Stats (Size: ${totalNodes}, Capacity: ${totalBuckets}) ===`,
    );
    console.log(
      `Load Factor: ${(totalNodes / totalBuckets).toFixed(4)} (Threshold: ${this._resizeThreshold})`,
    );
    console.log(
      `Empty Buckets: ${emptyBuckets} (${((emptyBuckets / totalBuckets) * 100).toFixed(2)}%)`,
    );
    console.log(
      `Single Node Buckets: ${singleNodeBuckets} (${((singleNodeBuckets / totalBuckets) * 100).toFixed(2)}%)`,
    );
    console.log(
      `Collision Buckets: ${collisionBuckets} (${((collisionBuckets / totalBuckets) * 100).toFixed(2)}%)`,
    );
    console.log(`Max Chain Length: ${maxChainLength}`);
    console.log(`=========================================================`);

    return {
      capacity: totalBuckets,
      count: totalNodes,
      collisionRate: (collisionBuckets / totalBuckets) * 100,
    };
  }

  get buckets() {
    return this._buckets;
  }

  get size(): number {
    return this._count;
  }

  get capacity(): number {
    return this._capacity;
  }

  get resizeThreshold() {
    return this._resizeThreshold;
  }

  set resizeThreshold(resizeThreshold: number) {
    this._resizeThreshold = resizeThreshold;
  }
}
