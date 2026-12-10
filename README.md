# Proje Loncası

Kod, tasarım ve dokümantasyon görevlerini bir kale savunması oyununa dönüştüren oyunlaştırılmış takım platformu.  
**DOT407 Oyunlaştırma Uygulamaları** ve **DOT403 Web Programlama** derslerinin ortak final projesidir.

> Ekip içi geliştirme notları için [HANDOFF.md](HANDOFF.md) dosyasına bakabilirsiniz.

## Projenin amacı ve hedef kullanıcısı

### Projenin amacı

Proje Loncası, yazılım ve tasarım geliştirme süreçlerindeki klasik görev takibini (Kanban panosu), akran incelemesini (peer review) ve odak oturumlarını (Pomodoro) bir **lonca ve kale savunması** kurgusu içinde birleştirir.

Takım üyeleri görev kartlarını kendi başlarına kapatamaz; bir kartın tamamlanabilmesi için teslimat bağlantısı eklenmesi ve kart sahibi dışındaki bir takım arkadaşının onayı gerekir. Tamamlanan her görev, inceleme ve odak oturumu üyeye **XP**, **seviye**, **seri (streak)** ve **rozet** kazandırırken aynı zamanda loncanın kalesine kaynak (taş, odun, harç) ekler. Bu yapı, tek taraflı puan kasmayı önleyerek ekip içi iş birliğini, kod/tasarım inceleme kültürünü ve düzenli çalışma alışkanlığını teşvik etmeyi amaçlar.

### Hedef kullanıcı

- **Öğrenci proje ekipleri ve kulüpler:** Dönem projelerini birlikte yürüten yazılım ve tasarım öğrencileri.
- **Çok disiplinli küçük geliştirme takımları:** Tasarım (*Mimar*), backend (*Demirci*), frontend (*Muhafız*) ve test/dokümantasyon (*Gözcü*) rollerinde çalışan bağımsız ekipler.
- **Takım yöneticileri (`ADMIN`):** Süreli görevler (meydan okumalar) ve rozet koşulları tanımlayarak takımın motivasyonunu yönlendirmek isteyen liderler.

## Kurulum ve yerelde çalıştırma

### Gereksinimler

- [Node.js](https://nodejs.org/) (v20 veya üzeri) ve `npm`
- [Git](https://git-scm.com/)

### Adım adım kurulum

1. **Depoyu klonlayın ve proje klasörüne girin:**

   ```bash
   git clone https://github.com/kadirzbk/proje-loncasi.git
   cd proje-loncasi
   ```

2. **Bağımlılıkları kurun** (`postinstall` betiği Prisma istemcisini de otomatik olarak üretir):

   ```bash
   npm install
   ```

3. **Yerel PostgreSQL veritabanını başlatın** (ayrı bir terminalde çalıştırın ve açık bırakın):

   ```bash
   npx prisma dev --name lonca
   ```

4. **Ortam değişkenlerini ayarlayın:**  
   Proje kök klasöründe `.env` dosyasını oluşturun ve `DATABASE_URL` bağlantı adresini ekleyin.

   ```env
   DATABASE_URL="postgres://..."
   ```

5. **Veritabanı şemasını uygulayın ve örnek verileri yükleyin:**

   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

6. **Geliştirme sunucusunu başlatın:**

   ```bash
   npm run dev
   ```

   Uygulama varsayılan olarak [http://localhost:3000](http://localhost:3000) adresinde çalışır.

### Demo hesaplar

`npx prisma db seed` komutu aşağıdaki örnek hesapları oluşturur (tümü için şifre: **`lonca1234`**):

| Rol | E-posta |
| --- | --- |
| Oyuncu (Mimar) | `ada@lonca.dev` |
| Oyuncu (Demirci) | `baran@lonca.dev` |
| Oyuncu (Muhafız) | `cem@lonca.dev` |
| Oyuncu (Gözcü) | `deniz@lonca.dev` |
| Oyuncu (Muhafız) | `ece@lonca.dev` |
| Yönetici | `yonetici@lonca.dev` |

### Yararlı komutlar

```bash
npm run db:studio   # Veritabanı tablolarını tarayıcıda görüntüle (Prisma Studio)
npm run lint        # ESLint kontrolü
npm run build       # Üretim derlemesi
```

## ER diyagramı

> Bu bölüm doldurulacaktır. Güncel veritabanı şeması `prisma/schema.prisma` dosyasında, ER diyagramı taslağı ise [docs/ER.md](docs/ER.md) içinde yer almaktadır.

## Oyunlaştırma kuralları

> Bu bölüm doldurulacaktır. Puan (XP), seviye, seri (streak), kale kaynakları ve rozet kurallarının tanımları `src/lib/rules.ts` dosyasındadır.

## Ekran görüntüleri

> Uygulama ekran görüntüleri 15. haftada buraya eklenecektir.
