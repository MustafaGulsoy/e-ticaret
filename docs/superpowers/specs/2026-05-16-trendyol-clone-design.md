# Trendyol Klonu — Erkek Giyim AI Asistanı Tasarım Dokümanı

**Tarih:** 2026-05-16  
**Proje:** E-Ticaret Demo — Müşteri Arayüzü + AI Alışveriş Asistanı  
**Amaç:** Trendyol benzeri bir erkek giyim demo platformu. Kullanıcılar ölçülerini profillerine girer, AI asistan chat üzerinden bütçe ve renk tonu tercihiyle kişiselleştirilmiş kombin önerileri sunar.

---

## 1. Genel Mimari

### Teknoloji Yığını
- **Backend:** .NET 8 Web API, Clean Architecture
- **Veritabanı:** SQLite + Entity Framework Core (demo, sıfır kurulum)
- **Frontend:** Angular 20, Standalone Components, Signals, TailwindCSS
- **AI:** Google Gemini API (model ve token kullanıcı tarafından UI'dan girilir)
- **Haberleşme:** REST API + SSE (Server-Sent Events, chat stream için)

### Proje Dizin Yapısı
```
e-ticaret/
├── backend/
│   ├── Domain/           # Entity'ler, Enum'lar
│   ├── Application/      # Interface'ler, DTO'lar, Service'ler
│   ├── Persistence/      # EF Core, DbContext, Seed Data, Migrations
│   └── WebApi/           # Controller'lar, Program.cs
└── frontend/
    ├── core/             # Auth service, HTTP interceptor, Guards
    ├── features/
    │   ├── auth/         # Login ekranı
    │   ├── home/         # Ana sayfa, ürün listesi
    │   ├── product/      # Ürün detay
    │   ├── profile/      # Ölçüler + AI ayarları
    │   ├── chat/         # AI asistan ekranı
    │   ├── cart/         # Sepet
    │   └── checkout/     # Mock sipariş akışı
    └── shared/           # Paylaşılan UI bileşenleri
```

### Auth Yaklaşımı
Şifresiz, sadece kullanıcı adı. Login isteğinde username yoksa otomatik oluşturulur. Session GUID olarak localStorage'da tutulur, her API isteğine `X-Session-Id` header'ı ile eklenir.

---

## 2. Veri Modelleri

### User
| Alan | Tip |
|------|-----|
| Id | Guid |
| Username | string |
| CreatedAt | DateTime |

### UserMeasurement (User ile 1-1)
| Alan | Tip | Açıklama |
|------|-----|----------|
| UserId | Guid | FK |
| Height | int | cm |
| Weight | int | kg |
| BodyType | enum | Slim / Regular / Athletic / Oversize |
| ChestCircumference | int | cm |
| WaistCircumference | int | cm |
| HipCircumference | int | cm |
| ShoulderWidth | int | cm |
| ArmLength | int | cm |
| LegLength | int | cm |
| InseamLength | int | cm |
| NeckCircumference | int | cm |

### UserSettings (User ile 1-1)
| Alan | Tip |
|------|-----|
| UserId | Guid |
| GeminiApiKey | string |
| GeminiModel | string (ör: gemini-2.0-flash) |

### Product
| Alan | Tip |
|------|-----|
| Id | int |
| Name | string |
| Brand | string |
| Category | enum: Tshirt / Shirt / Pants / Jeans / Jacket / Coat / Sweater / Shorts / Suit / Shoes |
| Color | string |
| ColorTone | enum: Light / Dark / Neutral / Warm / Cool |
| Price | decimal |
| OriginalPrice | decimal (indirim hesabı için) |
| StockQuantity | int |
| Size | enum: XS / S / M / L / XL / XXL |
| Description | string |
| ImageUrl | string |
| Material | string |
| Season | enum: Spring / Summer / Autumn / Winter / AllSeason |

### CartItem
| Alan | Tip |
|------|-----|
| Id | Guid |
| UserId | Guid |
| ProductId | int |
| Quantity | int |
| AddedAt | DateTime |

### Order
| Alan | Tip |
|------|-----|
| Id | Guid |
| UserId | Guid |
| TotalAmount | decimal |
| Status | enum: Pending / Confirmed |
| ShippingAddress | string |
| CreatedAt | DateTime |

### OrderItem
| Alan | Tip |
|------|-----|
| Id | Guid |
| OrderId | Guid |
| ProductId | int |
| Quantity | int |
| UnitPrice | decimal |

### ChatMessage
| Alan | Tip |
|------|-----|
| Id | Guid |
| UserId | Guid |
| Role | enum: User / Assistant |
| Content | string |
| CreatedAt | DateTime |

---

## 3. API Endpoint'leri

### Auth
```
POST   /api/auth/login          # Body: { username } → { sessionId, userId }
POST   /api/auth/logout
```

### Profile
```
GET    /api/profile              # Ölçüler + Gemini ayarları
PUT    /api/profile/measurements # Ölçüleri güncelle
PUT    /api/profile/settings     # Gemini API key + model güncelle
```

### Products
```
GET    /api/products             # Query: category, colorTone, minPrice, maxPrice, size, page, pageSize
GET    /api/products/{id}
GET    /api/products?ids=1,4,7   # ids query param gelince ID listesiyle filtrele (chat sonrası ürün kartları için)
```

### Chat
```
POST   /api/chat                 # SSE stream, Body: { message, budget, colorTone }
GET    /api/chat/history
DELETE /api/chat/history
```

### Cart
```
GET    /api/cart
POST   /api/cart/items           # Body: { productId, quantity }
PUT    /api/cart/items/{id}      # Body: { quantity }
DELETE /api/cart/items/{id}
DELETE /api/cart
```

### Orders
```
POST   /api/orders               # Body: { shippingAddress, cardNumber (mock) }
GET    /api/orders
GET    /api/orders/{id}
```

---

## 4. AI Agent Akışı

### Chat İsteği İşleme (Backend)
1. `X-Session-Id` header'ından kullanıcıyı bul
2. Kullanıcının ölçülerini ve Gemini ayarlarını DB'den çek
3. Son 10 chat mesajını çek (konuşma geçmişi)
4. `budget` ve `colorTone` parametrelerine göre Product tablosunu filtrele (maks. 30 ürün)
5. System prompt'u oluştur (ölçüler + filtrelenmiş ürün kataloğu)
6. Gemini API'ye SSE stream isteği gönder
7. Gelen chunk'ları doğrudan client'a SSE olarak ilet

### System Prompt Yapısı
```
Sen bir erkek giyim stilisti ve kişisel alışveriş asistanısın.

Kullanıcı Ölçüleri:
- Boy: {height}cm, Kilo: {weight}kg, Vücut Tipi: {bodyType}
- Göğüs: {chest}cm, Bel: {waist}cm, Kalça: {hip}cm
- Omuz: {shoulder}cm, Kol Boyu: {armLength}cm
- Bacak Boyu: {legLength}cm, İç Paça: {inseam}cm, Boyun: {neck}cm

Mevcut Ürün Kataloğu (bütçe ve renk filtresi uygulanmış):
{filteredProductsJson}

Görevin:
- Kullanıcının ölçülerine ve vücut tipine en uygun 5 ürünü öner
- Her ürün için neden uygun olduğunu açıkla (beden, vücut tipi uyumu)
- Önerdiğin ürünleri birbirleriyle nasıl kombinleyebileceğini somut örneklerle anlat
- Yanıtının en sonuna şu JSON'u ekle (başka hiçbir şey ekleme):
{"recommendedProductIds": [id1, id2, id3, id4, id5]}
```

### Frontend SSE İşleme
1. SSE event'lerini dinle, gelen metni chat balonuna kelime kelime ekle
2. Stream tamamlanınca tüm yanıtı parse et → `recommendedProductIds` çıkar
3. `/api/products/by-ids?ids=...` ile ürün detaylarını çek
4. Chat balonunun altında ürün kartlarını "Sepete Ekle" butonuyla render et

---

## 5. Frontend Ekranları

### `/login` — Giriş
- Username input + "Giriş Yap" butonu
- Trendyol turuncu (#F27A1A) renk paleti

### `/` — Ana Sayfa
- Navbar: logo, arama (mock, sadece UI), profil ikonu, sepet ikonu (badge)
- Kategori filtre bar (yatay scroll)
- Filtreler: renk tonu, beden, fiyat aralığı
- Ürün grid'i (4 sütun masaüstü, 2 sütun mobil)
- Her ürün kartı: görsel, isim, marka, fiyat, indirim yüzdesi rozeti
- Sayfalama (önceki / sonraki)

### `/products/:id` — Ürün Detay
- Büyük görsel, isim, marka, fiyat / orijinal fiyat
- Beden seçimi, "Sepete Ekle" butonu
- Açıklama, malzeme, sezon bilgisi

### `/profile` — Profil
- İki sekme: **Ölçülerim** | **AI Ayarları**
- Ölçülerim: tüm measurement alanları (form)
- AI Ayarları: Gemini API Key (password input), Model dropdown (gemini-2.0-flash / gemini-1.5-pro / gemini-1.5-flash)

### `/chat` — AI Asistan
- Üst bar: bütçe input (₺), renk tonu dropdown
- Chat alanı: kullanıcı mesajları sağda, asistan solda
- Asistan yanıtı SSE stream ile yazılır (typing efekti)
- Her asistan yanıtının altında: önerilen ürün kartları + "Sepete Ekle" butonları
- Alt bar: mesaj input + gönder butonu
- Sağ üst: "Sohbeti Sıfırla" butonu

### `/cart` — Sepet
- Ürün listesi: görsel, isim, beden, adet artır/azalt, çıkar
- Sağda özet paneli: ara toplam, "Siparişi Tamamla" butonu

### `/checkout` — Sipariş
- Mock form: ad soyad, e-posta, adres, şehir, posta kodu
- Mock kart formu: kart numarası, ad soyad, son kullanma, CVV
- "Sipariş Ver" → `/order-success`

### `/order-success` — Sipariş Başarı
- Başarı mesajı, sipariş numarası, "Alışverişe Devam Et" butonu

---

## 6. Seed Data

400 adet erkek giyim ürünü:
- **Kategoriler:** Tshirt (80), Gömlek (60), Pantolon (60), Jeans (50), Ceket (40), Mont (30), Kazak (40), Şort (20), Takım Elbise (10), Ayakkabı (10)
- **Markalar:** Mavi, LC Waikiki, DeFacto, Koton, Zara, H&M, Pull&Bear, Bershka, Colin's, US Polo
- **Renk tonları:** Light / Dark / Neutral / Warm / Cool dağılımlı
- **Bedenler:** XS-XXL arası dağılımlı
- **Fiyat aralığı:** 99₺ - 2499₺
- **Görsel:** Unsplash/picsum.photos placeholder URL'leri

---

## 7. Kapsam Dışı (Bu Demo İçin)

- Gerçek ödeme sistemi
- Satıcı / admin paneli
- Ürün arama (navbar arama çubuğu sadece UI)
- Favori / wishlist
- Ürün yorumları ve puanlama
- Bildirimler
- Gerçek görsel yükleme
- E-posta doğrulama
