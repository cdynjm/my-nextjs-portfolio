import { BottomNavbar, Footer, Navbar, RouteScrollTop } from "@/components";

export default function PortfolioLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <RouteScrollTop />
      <Navbar />
      <main id="top">{children}</main>
      <Footer />
      <BottomNavbar />
    </>
  );
}
