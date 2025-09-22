/**
 * A simplified version of a Collection.
 */
class Collection {
  constructor() {
    this.items = new Map();
  }

  /**
   * Set a key-value pair in the collection.
   * @param {any} key - The key for the value.
   * @param {any} value - The value to be stored.
   */
  set(key, value) {
    this.items.set(key, value);
  }

  /**
   * Retrieve the value associated with a key.
   * @param {any} key - The key to retrieve the value for.
   * @returns {any} The value associated with the key, or undefined if the key does not exist.
   */
  get(key) {
    return this.items.get(key);
  }

  /**
   * Check if a key exists in the collection.
   * @param {any} key - The key to check for existence.
   * @returns {boolean} True if the key exists, false otherwise.
   */
  has(key) {
    return this.items.has(key);
  }

  /**
   * Delete a key-value pair from the collection.
   * @param {any} key - The key to delete.
   * @returns {boolean} True if the key was deleted, false if the key was not found.
   */
  delete(key) {
    return this.items.delete(key);
  }

  /**
   * Remove all key-value pairs from the collection.
   */
  clear() {
    this.items.clear();
  }

  /**
   * Get an iterator for the keys of the collection.
   * @returns {Iterator} An iterator for the keys of the collection.
   */
  keys() {
    return this.items.keys();
  }

  /**
   * Get an iterator for the values of the collection.
   * @returns {Iterator} An iterator for the values of the collection.
   */
  values() {
    return this.items.values();
  }

  /**
   * Get an iterator for the key-value pairs of the collection.
   * @returns {Iterator} An iterator for the key-value pairs of the collection.
   */
  entries() {
    return this.items.entries();
  }

  /**
   * Execute a provided function once for each key-value pair in the collection.
   * @param {Function} callback - Function to execute for each key-value pair.
   */
  forEach(callback) {
    this.items.forEach(callback);
  }

  /**
   * Get the number of key-value pairs in the collection.
   * @returns {number} The number of key-value pairs in the collection.
   */
  size() {
    return this.items.size;
  }

  /**
   * Filter the collection based on a predicate function and return a new collection containing only the key-value pairs that satisfy the predicate.
   * @param {Function} predicate - A function that accepts a value, key, and collection, and returns true or false to indicate whether the item should be included in the filtered collection.
   * @returns {Collection} A new collection containing only the key-value pairs that satisfy the predicate.
   */
  filter(predicate) {
    const filteredCollection = new Collection();
    this.forEach((value, key) => {
      if (predicate(value, key, this)) {
        filteredCollection.set(key, value);
      }
    });
    return filteredCollection;
  }

  /**
   * Convert the collection to an array of key-value pairs.
   * @returns {Array<Array<any>>} An array containing key-value pairs.
   */
  toArray() {
    return Array.from(this.items.entries());
  }

  /**
   * Convert the collection to a JSON representation.
   * @returns {string} A JSON string representing the collection.
   */
  toJSON() {
    const entries = [];
    this.forEach((value, key) => {
      entries.push([key, value]);
    });
    return JSON.stringify(Object.fromEntries(entries));
  }
}

module.exports = Collection;
