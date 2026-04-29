# API Testing Sandbox

Web tool berbasis React + TypeScript untuk cek response API dan masalah CORS langsung dari browser, tanpa perlu buka Postman.

## Fitur

- Support method `GET`, `POST`, `PUT`, dan `DELETE`.
- Field body otomatis muncul hanya untuk `POST` dan `PUT`.
- Body request bisa ditulis bebas dalam format JSON.
- Custom header bisa ditambahkan per baris.
- Preview request menampilkan headers dan body yang akan dikirim.
- Response API langsung ditampilkan dengan status code dan body yang sudah dirapikan kalau berbentuk JSON.

## Cara Pakai

Install dependency:

```bash
npm install
```

Jalankan development server:

```bash
npm run dev
```

Build untuk production:

```bash
npm run build
```

Preview hasil build:

```bash
npm run preview
```

## Format Custom Header

Isi header dengan format `Nama-Header: value`, satu header per baris.

Contoh:

```txt
Authorization: Bearer your-token
X-Requested-With: api-login-sandbox
X-Custom-Header: demo
```

## Format Body JSON

Untuk method `POST` dan `PUT`, body bisa disesuaikan sesuai kebutuhan endpoint.

Contoh login:

```json
{
  "username": "demo@example.com",
  "password": "password123"
}
```

Contoh update data:

```json
{
  "name": "Budi",
  "role": "admin",
  "active": true
}
```

## Catatan

- `GET` dan `DELETE` tidak mengirim body.
- `POST` dan `PUT` otomatis menambahkan `Content-Type: application/json`.
- Jika request ke backend lokal gagal karena CORS, atur CORS di backend agar origin dari Vite dev server diizinkan.

## Tech Stack

- React
- TypeScript
- Vite
- CSS custom
