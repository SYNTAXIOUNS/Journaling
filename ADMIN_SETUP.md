# Admin Dashboard Setup Guide

## 📋 Overview
Admin Dashboard memungkinkan admin untuk mengelola users, melihat statistik, dan melakukan disable/enable akun.

## ⚠️ **IMPORTANT: Billing Requirement**

**Cloud Functions memerlukan Firebase Blaze Plan (Pay-as-you-go)**

Sebelum deploy functions, kamu harus upgrade project ke Blaze Plan:

1. **Go to Firebase Console**: https://console.firebase.google.com/project/glowly-23c47/usage/details
2. **Click "Upgrade"** atau "Modify Plan"
3. **Select "Blaze Plan"**
4. **Add billing information** (credit card required)

**Biaya:**
- ✅ **Free tier**: 2M function invocations/month (cukup untuk development)
- ✅ **Free tier**: 400,000 GB-seconds/month
- 💰 Setelah free tier: ~$0.40 per million invocations
- 💡 Untuk small app, biaya biasanya **$0-5/bulan**

**Alternatif tanpa Blaze Plan:**
- Gunakan Firestore Security Rules untuk basic access control (tidak bisa manage users)
- Atau deploy functions ke platform lain (Vercel, Netlify Functions, dll)

---

## 🚀 Deployment Steps

### **1. Deploy Cloud Functions**

```bash
npx firebase deploy --only functions
```

Functions yang akan di-deploy:
- `getAllUsers` - Get list semua users dengan stats
- `getUserStats` - Get detailed stats per user
- `disableUser` - Disable user account
- `enableUser` - Enable user account
- `getAppStats` - Get app-wide statistics

### **2. Set Admin Custom Claims**

Setelah functions deployed, kamu perlu set admin claims untuk user tertentu.

**Option A: Menggunakan Script (Recommended)**

1. **Download Service Account Key** dari Firebase Console:
   - Go to: Firebase Console → Project Settings → Service Accounts
   - Click "Generate new private key"
   - Save file as `serviceAccountKey.json` di folder `functions/`

2. **Run script setAdmin.js**:
   ```bash
   cd functions
   node setAdmin.js YOUR_USER_ID
   ```

   **Cara dapat USER_ID:**
   - Login ke app dengan akun yang mau dijadikan admin
   - Buka Firebase Console → Authentication → Users
   - Copy UID dari user tersebut

**Option B: Menggunakan Firebase Console (Manual)**

Sayangnya Firebase Console tidak support set custom claims via UI. Harus pakai script atau Firebase CLI.

**Option C: Menggunakan Firebase CLI**

```bash
# Install firebase-tools globally jika belum
npm install -g firebase-tools

# Login
firebase login

# Set custom claims
firebase auth:set-custom-user-claims YOUR_USER_ID --claims '{"admin":true}'
```

---

## 🧪 Testing Admin Dashboard

### **1. Login sebagai Admin**
1. Buka http://localhost:5173
2. Login dengan akun yang sudah di-set admin claims
3. Logout dan login ulang (agar claims ter-refresh)

### **2. Akses Admin Dashboard**
- Navigate ke: http://localhost:5173/admin
- Atau tambahkan link di sidebar/menu

### **3. Fitur yang Tersedia**
- ✅ View all users dengan stats (journal count, mood count, last activity)
- ✅ View detailed user stats
- ✅ Disable/Enable user accounts
- ✅ App-wide statistics (total users, active users, total journals/moods)

---

## 🔒 Security

- Admin route dilindungi oleh `AdminRoute` component
- Hanya user dengan `admin: true` custom claim yang bisa akses
- Semua Cloud Functions verify admin claims sebelum execute
- Non-admin akan di-redirect ke login page

---

## 📁 Files

- [`functions/index.js`](file:///c:/Users/firma/.gemini/antigravity/scratch/glowly-app/functions/index.js) - Cloud Functions
- [`functions/setAdmin.js`](file:///c:/Users/firma/.gemini/antigravity/scratch/glowly-app/functions/setAdmin.js) - Script untuk set admin
- [`src/components/Auth/AdminRoute.jsx`](file:///c:/Users/firma/.gemini/antigravity/scratch/glowly-app/src/components/Auth/AdminRoute.jsx) - Protected route
- [`src/pages/Admin.jsx`](file:///c:/Users/firma/.gemini/antigravity/scratch/glowly-app/src/pages/Admin.jsx) - Admin dashboard UI

---

## ⚠️ Important Notes

1. **Service Account Key** sangat sensitif, jangan commit ke Git!
   - Sudah ada di `.gitignore`: `functions/serviceAccountKey.json`

2. **Admin Claims** tidak otomatis refresh
   - User harus logout dan login ulang setelah di-set admin

3. **Cloud Functions** berjalan di Firebase server
   - Tidak perlu dev server running untuk functions
   - Tapi perlu deploy setiap kali ada perubahan

4. **Billing Required** untuk Cloud Functions
   - Firebase Blaze Plan (pay-as-you-go)
   - Free tier: 2M invocations/month
   - Cukup untuk development dan small apps

---

## 🎯 Quick Start

```bash
# 1. Deploy functions
npx firebase deploy --only functions

# 2. Get your User ID
# Login ke app → Firebase Console → Authentication → Copy UID

# 3. Download service account key
# Firebase Console → Project Settings → Service Accounts → Generate Key

# 4. Set admin claims
cd functions
node setAdmin.js YOUR_USER_ID

# 5. Test
# Logout → Login ulang → Navigate to /admin
```

---

## 🐛 Troubleshooting

**"Unauthorized" error di admin page:**
- Pastikan user sudah di-set admin claims
- Logout dan login ulang
- Check console untuk error messages

**Functions deploy gagal:**
- Pastikan Firebase Blaze Plan aktif
- Check `firebase.json` ada config functions
- Check `functions/package.json` dependencies installed

**setAdmin.js error:**
- Pastikan `serviceAccountKey.json` ada di folder `functions/`
- Pastikan USER_ID benar (copy dari Firebase Console)
- Check file permissions

---

## 📞 Support

Jika ada masalah, check:
1. Firebase Console → Functions → Logs
2. Browser Console untuk frontend errors
3. Network tab untuk API call errors
