/** টেস্ট সাইট কি না: .env.test ও .env.development-এ VITE_SITE=test। না লেখা থাকলে মেইন ধরা হয়, তাই ভুলে টেস্টের কিছু মেইনে যায় না। */
export const isTestSite = import.meta.env.VITE_SITE === 'test';
