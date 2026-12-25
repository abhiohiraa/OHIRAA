import Image from "next/image";
import Link from "next/link";

export function LookBookHeader() {
  return <header className="lookbook-header">
    <div className="lookbook-header-left"><Link href="/contact">CONTACT US</Link><span>USA</span><Link href="/search" aria-label="Search" className="lookbook-search-icon" /></div>
    <Link className="lookbook-logo" href="/" aria-label="OHIRAA home"><Image src="/assets/logo-icons/ohiraa-swan-mark.png" alt="OHIRAA swan logo" width={691} height={818} /></Link>
    <div className="lookbook-header-actions"><Link href="/account" aria-label="Account"><Image src="/assets/logo-icons/svg-account.svg" alt="" width={19} height={19} unoptimized /></Link><Link href="/wishlist" aria-label="Wishlist"><Image src="/assets/logo-icons/wishlist.svg" alt="" width={20} height={19} unoptimized /></Link><Link href="/cart" aria-label="Shopping bag, 0 items"><Image src="/assets/logo-icons/svg-shopping-bag.svg" alt="" width={20} height={20} unoptimized /><small>0</small></Link></div>
  </header>;
}

export function LookBookFooter() {
  return <footer className="lookbook-footer"><Link className="lookbook-footer-logo" href="/" aria-label="OHIRAA home"><Image src="/assets/footer/ohiraa-footer-logo.png" alt="OHIRAA — The eternal elegance" width={707} height={1015} /></Link><p>Discover pieces made to become part of your story.</p><div className="lookbook-socials"><a href="https://www.instagram.com">Instagram</a><a href="https://www.facebook.com">Facebook</a><a href="https://www.pinterest.com">Pinterest</a><a href="https://www.youtube.com">YouTube</a></div><div className="lookbook-legal"><span>© 2025 OHIRAA. All rights reserved.</span><nav><Link href="/policies#privacy-policy">Privacy Policy</Link><Link href="/policies#terms-and-conditions">Terms &amp; Conditions</Link><Link href="/contact">Contact Us</Link></nav><Link href="/">Follow Us　◎　f　◉　▶</Link></div></footer>;
}
