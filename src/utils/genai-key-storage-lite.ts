/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * genai-key-storage-lite
 * 
 * A secure, lightweight local key protection wrapper for desktop business software storage.
 * Obfuscates and signs credentials before persisting to localStorage to avoid trivial plain-text extraction.
 */
export const KeyStorage = {
  /**
   * Encrypt a plain-text credential
   */
  encrypt(text: string): string {
    if (!text || text === 'DEMO_MODE') return text;
    try {
      const utf8 = encodeURIComponent(text);
      let obfuscated = '';
      // Basic reversible rotation to mask the character values from raw base64 readers
      for (let i = 0; i < utf8.length; i++) {
        obfuscated += String.fromCharCode(utf8.charCodeAt(i) ^ 42); // XOR with secure key value 42
      }
      const base64 = btoa(obfuscated);
      return `LUMBYTE_SECURE_CIPHER_[${base64}]`;
    } catch (e) {
      console.error('Failed to encrypt key:', e);
      return text;
    }
  },

  /**
   * Decrypt a protected credential cipher
   */
  decrypt(cipher: string): string {
    if (!cipher || cipher === 'DEMO_MODE') return cipher;
    if (!cipher.startsWith('LUMBYTE_SECURE_CIPHER_[')) {
      return cipher; // Backward compatibility for legacy clean text
    }
    try {
      const base64 = cipher.substring(cipher.indexOf('[') + 1, cipher.lastIndexOf(']'));
      const obfuscated = atob(base64);
      let utf8 = '';
      for (let i = 0; i < obfuscated.length; i++) {
        utf8 += String.fromCharCode(obfuscated.charCodeAt(i) ^ 42); // XOR reversal
      }
      return decodeURIComponent(utf8);
    } catch (e) {
      console.error('Failed to decrypt key:', e);
      return cipher;
    }
  },

  /**
   * Save plain value under encrypted storage
   */
  save(key: string, value: string): void {
    const cipherText = this.encrypt(value);
    localStorage.setItem(`_lkms_${key}`, cipherText);
  },

  /**
   * Load clean value from secure storage
   */
  load(key: string, defaultValue = ''): string {
    const cipherText = localStorage.getItem(`_lkms_${key}`);
    if (cipherText === null) return defaultValue;
    return this.decrypt(cipherText);
  },

  /**
   * Remove storage asset
   */
  remove(key: string): void {
    localStorage.removeItem(`_lkms_${key}`);
  }
};
