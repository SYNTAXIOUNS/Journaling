# Quick Guide: Setup Admin Account

## 🎯 Cara Termudah (Tanpa Blaze Plan)

### **Method 1: Firebase Console + Browser DevTools**

1. **Buat akun user biasa dulu:**
   - Buka http://localhost:5173/login
   - Daftar dengan email & password (atau Google login)
   - Verifikasi email jika perlu

2. **Get User ID:**
   - Buka Firebase Console: https://console.firebase.google.com/project/glowly-23c47/authentication/users
   - Cari user yang baru dibuat
   - Copy **UID** (contoh: `abc123def456...`)

3. **Set Admin Claims via Firebase CLI:**
   ```bash
   # Install Firebase CLI (jika belum)
   npm install -g firebase-tools
   
   # Login
   firebase login
   
   # Set admin custom claims
   firebase auth:set-custom-user-claims YOUR_USER_ID --claims '{"admin":true}'
   ```
   
   **Ganti `YOUR_USER_ID`** dengan UID yang di-copy tadi.

4. **Logout dan Login Ulang:**
   - Logout dari aplikasi
   - Login kembali (agar claims ter-refresh)
   - Sekarang bisa akses `/admin`

---

## 🔧 Method 2: Menggunakan Script Node.js

**Jika Firebase CLI tidak bisa, gunakan script manual:**

1. **Download Service Account Key:**
   - Firebase Console → Project Settings → Service Accounts
   - Click "Generate new private key"
   - Save as `serviceAccountKey.json` di folder `functions/`

2. **Install dependencies di folder functions:**
   ```bash
   cd functions
   npm install firebase-admin
   ```

3. **Run script setAdmin.js:**
   ```bash
   node setAdmin.js YOUR_USER_ID
   ```

4. **Logout dan Login Ulang**

---

## 📝 Method 3: Cloud Functions (Butuh Blaze Plan)

**Jika sudah upgrade ke Blaze Plan:**

1. **Deploy Cloud Functions:**
   ```bash
   npx firebase deploy --only functions
   ```

2. **Call function setAdminClaim:**
   ```bash
   # Via Firebase CLI
   firebase functions:call setAdminClaim --data '{"uid":"YOUR_USER_ID"}'
   ```

---

## ✅ Verify Admin Access

**Setelah set admin claims:**

1. **Logout** dari aplikasi
2. **Login ulang** (PENTING - agar claims ter-refresh)
3. **Navigate ke** `/admin/login`
4. **Login** dengan email/password admin
5. **Harusnya redirect ke** `/admin` dashboard

**Jika tidak bisa akses:**
- Pastikan sudah logout dan login ulang
- Check Firebase Console → Authentication → Users → Custom Claims
- Harusnya ada `{"admin": true}`

---

## 🚨 Troubleshooting

**"Unauthorized" error:**
- Logout dan login ulang (claims tidak auto-refresh)
- Check custom claims di Firebase Console
- Check browser console untuk error messages

**Firebase CLI error:**
```bash
# Update Firebase CLI
npm install -g firebase-tools@latest

# Re-login
firebase logout
firebase login
```

**Script error:**
- Pastikan `serviceAccountKey.json` ada di folder `functions/`
- Pastikan path file benar
- Check file permissions

---

## 🎯 Quick Command Reference

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Set admin claims
firebase auth:set-custom-user-claims USER_ID --claims '{"admin":true}'

# Verify claims
firebase auth:get-user USER_ID

# Remove admin claims (jika perlu)
firebase auth:set-custom-user-claims USER_ID --claims '{}'
```

---

## 💡 Tips

1. **Multiple Admins:** Ulangi langkah yang sama untuk setiap admin
2. **Security:** Jangan share service account key di Git (sudah di `.gitignore`)
3. **Testing:** Gunakan email test untuk testing admin features
4. **Production:** Gunakan email kerja untuk admin production

---

## ⚡ Fastest Way (Recommended)

```bash
# 1. Get User ID dari Firebase Console
# 2. Run command ini:
firebase auth:set-custom-user-claims YOUR_USER_ID --claims '{"admin":true}'

# 3. Logout dan login ulang
# 4. Done! ✅
```
