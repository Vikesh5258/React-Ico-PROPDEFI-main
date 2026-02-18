import React, { useEffect, useState } from 'react'

import useWindowSize from '../hooks/useWindowSize';
import Header from './header';
import Sidebar from './sidebar';
import { Outlet } from 'react-router-dom';

const MainLayout = ({ children }) => {
  const { width } = useWindowSize();
  const [sideBar, setSideBar] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Automatically close mobile menu if resized to desktop
  useEffect(() => {
    if (width < 992) {
      setSideBar(false);
    }
  }, [width]);

  const onMenuToggle = () => {
    setSideBar(!sideBar)
  }
  const onMobileMenuToggle = () => {
    setIsMobileOpen(!isMobileOpen)
  }
  return (
    <>
      <Sidebar
        isCollapsed={sideBar}
        isMobileOpen={isMobileOpen}
        onMobileMenuToggle={onMobileMenuToggle}
      />
      <main className={`main-layout ${sideBar ? 'lg:ml-[4.5rem] lg:w-[calc(100%-4.5rem)]' : 'lg:ml-[16.25rem] lg:w-[calc(100%-16.25rem)]'} transition-all bg-[#040203] text-white h-dvh overflow-y-auto`}>
        <Header onMenuToggle={onMenuToggle} onMobileMenuToggle={onMobileMenuToggle} />
        <section className='p-4'>
          <Outlet />
        </section>
      </main>
    </>
  )
}

export default MainLayout;
