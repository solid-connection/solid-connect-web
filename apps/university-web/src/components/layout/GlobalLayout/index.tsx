import type { ReactNode } from "react";

import AdminViewSwitcherFab from "./ui/AdminViewSwitcherFab/index";
import AppNavigation from "./ui/AppNavigation";
import ClientModal from "./ui/ClientModal";

// import ServerModal from "./ui/ServerModal";

type LayoutProps = {
  children: ReactNode;
};

const GlobalLayout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-white md:bg-k-50 md:pl-[88px]">
      <AppNavigation placement="desktop" />
      <div className="mx-auto mb-14 min-h-screen w-full min-w-app max-w-app bg-white pt-14 md:mx-0 md:mb-0 md:min-w-0 md:max-w-none md:pt-0">
        {children}
        <AppNavigation placement="bottom" />
        <AdminViewSwitcherFab />
        <ClientModal />
        {/* <ServerModal /> */}
      </div>
    </div>
  );
};

export default GlobalLayout;
