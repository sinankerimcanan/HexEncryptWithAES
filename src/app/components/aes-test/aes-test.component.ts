import { Component } from '@angular/core';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-aes-test',
  templateUrl: './aes-test.component.html',
  styleUrls: ['./aes-test.component.css']
})
export class AesTestComponent {
  hexString: string = '';
  projectId: string = 'proj42';
  datetime: string = new Date().toISOString().replace(/[-T:.Z]/g, '').slice(0,14); // yyyyMMddHHmmss
  static1: string = '';
  static2: string = '';

  cipher: string = '';
  plain: string = '';

  // Key türetme (SHA256)
  private deriveKey(): CryptoJS.lib.WordArray {
    const keySource = `${this.static1}${this.datetime}${this.projectId}${this.static2}`;
    console.log('Key Source:', CryptoJS.SHA256(keySource)); // Debug: Key kaynağını kontrol et
    return CryptoJS.SHA256(keySource);
  }

  encrypt() {
    if (this.hexString.length < 32) {
      // this.showAlert("Hex string en az 32 karakter olmalı", "error");
      return;
    }
    
    try {
      const last32 = this.hexString;
      const key = this.deriveKey();
      const iv = CryptoJS.lib.WordArray.random(16);

      const encrypted = CryptoJS.AES.encrypt(
        CryptoJS.enc.Utf8.parse(last32),
        key,
        {
          iv: iv,
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7
        }
      );

      // IV + Cipher birleşimi (Base64)
      const output = iv.concat(encrypted.ciphertext);
      this.cipher = CryptoJS.enc.Base64.stringify(output);
      // this.showAlert("Şifreleme başarılı!", "success");
    } catch (error) {
      // this.showAlert("Şifreleme sırasında hata oluştu", "error");
      console.error('Encryption error:', error);
    }
  }

  decrypt() {
    if (!this.cipher) {
      // this.showAlert("Çözülecek şifreli veri bulunamadı", "error");
      return;
    }

    try {
      const raw = CryptoJS.enc.Base64.parse(this.cipher);
      const iv = CryptoJS.lib.WordArray.create(raw.words.slice(0, 4), 16); // ilk 16 byte
      const ct = CryptoJS.lib.WordArray.create(raw.words.slice(4), raw.sigBytes - 16); // geri kalan

      const key = this.deriveKey();

      const decrypted = CryptoJS.AES.decrypt(
        CryptoJS.lib.CipherParams.create({ ciphertext: ct }),
        key,
        {
          iv: iv,
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7
        }
      );

      this.plain = decrypted.toString(CryptoJS.enc.Utf8);
      
      if (this.plain) {
        // this.showAlert("Çözümleme başarılı!", "success");
      } else {
        // this.showAlert("Çözümleme başarısız - geçersiz veri", "error");
      }
    } catch (error) {
      // this.showAlert("Çözümleme hatası: Geçersiz şifreli veri", "error");
      console.error('Decryption error:', error);
    }
  }

  copyToClipboard(text: string) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => {
        // this.showAlert("Panoya kopyalandı!", "success");
      }).catch(() => {
        this.fallbackCopyToClipboard(text);
      });
    } else {
      this.fallbackCopyToClipboard(text);
    }
  }

  private fallbackCopyToClipboard(text: string) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      document.execCommand('copy');
      // this.showAlert("Panoya kopyalandı!", "success");
    } catch (error) {
      // this.showAlert("Kopyalama başarısız", "error");
    }
    
    document.body.removeChild(textArea);
  }

  private showAlert(message: string, type: 'success' | 'error' = 'success') {
    // Modern browser notification veya custom alert
    if (type === 'error') {
      alert(`❌ ${message}`);
    } else {
      alert(`✅ ${message}`);
    }
  }

  // Utility method to reset form
  resetForm() {
    this.hexString = '';
    this.cipher = '';
    this.plain = '';
    this.datetime = new Date().toISOString().replace(/[-T:.Z]/g, '').slice(0,14);
    // this.showAlert("Form sıfırlandı", "success");
  }

  // Method to generate random hex string for testing
  generateRealisticHex() {
    const chars = '0123456789ABCDEF';
    let result = '';
    
    // Sabit formatlar için örnekler
    const sampleFormats = [
        { prefix: ':10', minLength: 24, maxLength: 32 },  // 16 byte veri
        { prefix: ':08', minLength: 16, maxLength: 20 },  // 8 byte veri  
        { prefix: ':20', minLength: 40, maxLength: 48 },  // 32 byte veri
        { prefix: ':04', minLength: 8, maxLength: 12 }    // 4 byte veri
    ];
    
    const lineCount = Math.floor(Math.random() * 10) + 6;
    
    for (let line = 0; line < lineCount; line++) {
        // Rastgele format seç
        const format = sampleFormats[Math.floor(Math.random() * sampleFormats.length)];
        
        result += format.prefix;
        
        // Address kısmı (4 hex karakter)
        for (let i = 0; i < 4; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        
        result += '00'; // Record type
        
        // Data kısmı
        const dataLength = Math.floor(Math.random() * (format.maxLength - format.minLength + 1)) + format.minLength;
        for (let i = 0; i < dataLength; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        
        // Checksum (2 hex karakter)
        for (let i = 0; i < 2; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        
        // Satır sonuna \n ekle (son satır hariç)
        if (line < lineCount - 1) {
            result += '\n';
        }
    }
    
    this.hexString = result;
    console.log("Generated realistic hex:");
    console.log(this.hexString);
    // this.showAlert("Gerçekçi hex string oluşturuldu", "success");
}
// Hex format validation
  isValidHexFormat(hexString: string): boolean {
    if (!hexString || hexString.length === 0) return false;
    
    const lines = hexString.split('\n').filter(line => line.trim().length > 0);
    if (lines.length === 0) return false;
    
    for (const line of lines) {
      // Her satır ':' ile başlamalı
      if (!line.startsWith(':')) return false;
      
      // ':' den sonraki kısım hex karakterler olmalı
      const hexPart = line.substring(1);
      if (!/^[0-9A-Fa-f]+$/.test(hexPart)) return false;
    }
    
    return true;
  }

  // Get line count
  getLineCount(hexString: string): number {
    if (!hexString || hexString.length === 0) return 0;
    return hexString.split('\n').filter(line => line.trim().length > 0).length;
  }
}