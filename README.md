# Buldabul — Fenomenlerin Pazaryeri

## Kurulum
Node.js 20.9+ gerekir. `npm install`, ardından `npm run dev`.

## Kontroller
`npm run lint` ve `npm run build`.

## Vercel
GitHub deposu Vercel projesine bağlıdır. Zorunlu env yoktur. Mock içerik indekslenmeden önce `NEXT_PUBLIC_ALLOW_INDEXING=true` ayarlayın.

## Mimari
Faz 1 mock repository ve Zustand sepet/favori kullanır. Faz 2'de Supabase adaptörleri eklenecek. Ödeme ve gerçek kimlik doğrulama kapsam dışıdır.