import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../../components/LandingPageComponent/Header';
import Footer from '../../components/LandingPageComponent/Footer';

// Bengali web font, loaded only for the landing pages that use this layout
const hindSiliguri = `
  @font-face {
    font-family: 'Hind Siliguri';
    font-style: normal;
    font-weight: 400;
    font-display: swap;
    src: url(https://fonts.gstatic.com/s/hindsiliguri/v14/ijwTs5juQtsyLLR5jN4cxBEoTI7ax9k0.woff2) format('woff2');
    unicode-range: U+0951-0952, U+0964-0965, U+0980-09FE, U+1CD0, U+1CD2, U+1CD5-1CD6, U+1CD8, U+1CE1, U+1CEA, U+1CED, U+1CF2, U+1CF5-1CF7, U+200C-200D, U+20B9, U+25CC, U+A8F1, U+11DF0-11DF1;
  }
`;

const MainLayout = () => {
  return (
    <>
      <style>{hindSiliguri}</style>

      <div
        className="font-solaiman"
        style={{ fontFamily: "'Hind Siliguri', 'SolaimanLipi', sans-serif" }}
      >
        <Header />
        <Outlet />
        <Footer />
      </div>
    </>
  );
};

export default MainLayout;
