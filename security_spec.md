# Spesifikasi Keselamatan Firestore — Simpanan Kahwin 12K

## 1. Data Invariants
1. Setiap dokumen tetapan (`/users/{userId}/settings/plan`) dan rekod (`/users/{userId}/entries/{entryId}`) hanya boleh dibaca, dicipta, disunting, dan dipadam oleh pemilik sah (`request.auth.uid == userId && resource/incoming.ownerId == request.auth.uid`).
2. Akaun pengguna wajib disahkan (`request.auth.token.email_verified == true`).
3. Tiada medan tersembunyi (shadow field) dibenarkan pada `create` (`hasAll` + `hasOnly`) mahupun `update` (`affectedKeys().hasOnly(...)`).
4. Medan `ownerId` dan `createdAt` tidak boleh diubah selepas dicipta.
5. `createdAt` mesti sama dengan `request.time` semasa ciptaan; `updatedAt` mesti sama dengan `request.time` semasa ciptaan dan kemas kini.
6. Nilai wang (`amount`, `targetAmount`, dll.) wajib nombor terhingga dalam julat munasabah (`> 0` untuk transaksi dan sasaran utama, `>= 0` untuk komponen sasaran bulanan/bonus).
7. Medan `type` terhad kepada `['simpanan', 'pengeluaran']`, `source` terhad kepada `['Gaji', 'Bonus', 'Affiliate', 'Lain-lain']`.
8. Semua ID laluan (`userId`, `settingId`, `entryId`) disahkan dengan `isValidId()` (`^[a-zA-Z0-9_\\-]+$`, panjang <= 128).
9. Semua pertanyaan `list` menguatkuasakan `resource.data.ownerId == request.auth.uid` dan `isOwner(userId)` terus dalam peraturan (tiada delegasi kepada klien).

## 2. The "Dirty Dozen" Attack Payloads
1. **Cross-User Read**: User B cuba `get('/users/userA/settings/plan')` -> `PERMISSION_DENIED`.
2. **Cross-User List**: User B cuba `list('/users/userA/entries')` -> `PERMISSION_DENIED`.
3. **Identity Spoofing on Create**: User A mencipta rekod dengan `ownerId: 'userB'` -> `PERMISSION_DENIED`.
4. **Unverified Email Write**: Token `email_verified: false` cuba menulis rekod -> `PERMISSION_DENIED`.
5. **Shadow Field Injection**: Create/Update menyertakan medan `isAdmin: true` atau `ghost: 'x'` -> `PERMISSION_DENIED`.
6. **Negative / Zero Transaction Amount**: Rekod dengan `amount: -500` atau `amount: 0` -> `PERMISSION_DENIED`.
7. **Invalid Enum Type**: Rekod dengan `type: 'hutang'` -> `PERMISSION_DENIED`.
8. **Invalid Enum Source**: Rekod dengan `source: 'Trading'` -> `PERMISSION_DENIED`.
9. **Oversized Note (DoW)**: Rekod dengan `note` sepanjang 5,000 aksara (> 240) -> `PERMISSION_DENIED`.
10. **Path ID Poisoning**: Cipta rekod dengan `entryId` sepanjang 200 aksara atau mengandungi aksara khas -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Cipta/kemas kini dengan `createdAt` atau `updatedAt` tarikh palsu klien -> `PERMISSION_DENIED`.
12. **Immutable Field Mutation**: Kemas kini cuba menukar `ownerId` atau `createdAt` -> `PERMISSION_DENIED`.
