import React from 'react';
import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dochoikenbo.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Kenbo 2026 — Đồ chơi gỗ vận động & Nội thất Montessori cho bé',
    template: '%s | Kenbo — Đồ chơi gỗ vận động'
  },
  description:
    'Xà đu đa năng, khung leo Pikler, nôi cũi gỗ tự nhiên chuẩn Warm Scandinavian cho bé 0–10 tuổi. Ướm thử kích thước thật trong VR Studio 3D, chơi Game Kenbo Hero đổi Voucher và tư vấn AI Gấu Ca Cao.',
  keywords: [
    'đồ chơi gỗ vận động',
    'xà đu đa năng kenbo',
    'khung leo tam giác pikler',
    'nôi cũi gỗ montessori',
    'ngựa bập bênh gỗ',
    'xe chòi chân gỗ',
    'đồ chơi gỗ trẻ em'
  ],
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: 'Kenbo — Đồ chơi gỗ vận động & Montessori',
    title: 'Kenbo 2026 — Đồ chơi gỗ vận động & Nội thất Montessori cho bé',
    description:
      'Con vận động khỏe, nhà vẫn gọn xinh. Ướm thử đồ chơi gỗ vào phòng thật với VR Studio 3D 1:1 và nhận ưu đãi từ Game Kenbo Hero.',
    images: [{ url: '/uploads/products/hero-banner.png', width: 1200, height: 630, alt: 'Kenbo Đồ chơi gỗ vận động' }]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kenbo 2026 — Đồ chơi gỗ vận động & Montessori',
    description: 'Xà đu đa năng, khung leo Pikler, nôi gỗ tự nhiên an toàn cho bé 0–10 tuổi.'
  },
  alternates: {
    canonical: '/'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,400;0,600;0,700;0,800;0,900;1,600&family=Baloo+2:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
